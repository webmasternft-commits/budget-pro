#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${1:-http://localhost:3000}"
AUTH_TOKEN="${2:-}"

# URL du site public : retire un suffixe /api ou transforme le sous-domaine api. en domaine nu.
# (l'ancienne substitution ${BASE_URL/\/api/} cassait https://api.budgetpro.fr -> https:/.budgetpro.fr)
SITE_BASE="${BASE_URL%/api}"
SITE_BASE="${SITE_BASE/:\/\/api./:\/\/}"

if ! command -v curl >/dev/null 2>&1; then
  echo "curl est requis."
  exit 1
fi

if ! command -v jq >/dev/null 2>&1; then
  echo "jq est requis."
  exit 1
fi

PASS=0
FAIL=0

auth_header=()
if [ -n "$AUTH_TOKEN" ]; then
  auth_header=(-H "Authorization: Bearer $AUTH_TOKEN")
fi

test_endpoint() {
  local name="$1"
  local method="$2"
  local url="$3"
  local expected_status="$4"
  local body="${5:-}"
  local status

  if [ "$method" = "POST" ] && [ -n "$body" ]; then
    status=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$url" \
      -H "Content-Type: application/json" \
      ${auth_header[@]+"${auth_header[@]}"} \
      -d "$body")
  else
    status=$(curl -s -o /dev/null -w "%{http_code}" "$url" ${auth_header[@]+"${auth_header[@]}"})
  fi

  if [ "$status" = "$expected_status" ]; then
    echo "✅ $name (HTTP $status)"
    PASS=$((PASS + 1))
  else
    echo "❌ $name (expected $expected_status, got $status)"
    FAIL=$((FAIL + 1))
  fi
}

echo "=== SMOKE TESTS — BudgetPro Release ==="
echo "Base URL: $BASE_URL"
echo ""

echo "--- Demo Score ---"
test_endpoint "Demo score - valid input" POST "$BASE_URL/api/demo/score" 200 \
  '{"income":2500,"expenses":2000,"savings_balance":3000,"debt_monthly_payment":150,"debt_total":5000}'
test_endpoint "Demo score - negative income" POST "$BASE_URL/api/demo/score" 400 \
  '{"income":-100,"expenses":2000,"savings_balance":0,"debt_monthly_payment":0,"debt_total":0}'
test_endpoint "Demo score - missing income" POST "$BASE_URL/api/demo/score" 400 \
  '{"expenses":2000}'

response=$(curl -s -X POST "$BASE_URL/api/demo/score" \
  -H "Content-Type: application/json" \
  -d '{"income":2500,"expenses":2000,"savings_balance":3000,"debt_monthly_payment":150,"debt_total":5000}')
echo "$response" | jq -e '.score.score_total' >/dev/null && echo "✅ Demo score - has score_total" || { echo "❌ Demo score - missing score_total"; FAIL=$((FAIL + 1)); }
echo "$response" | jq -e '.score.level_name' >/dev/null && echo "✅ Demo score - has level_name" || { echo "❌ Demo score - missing level_name"; FAIL=$((FAIL + 1)); }
echo "$response" | jq -e '.gap.potential_savings_per_month' >/dev/null && echo "✅ Demo score - has gap" || { echo "❌ Demo score - missing gap"; FAIL=$((FAIL + 1)); }

echo "--- Score (Auth) ---"
test_endpoint "Score current" GET "$BASE_URL/api/score/current" 200
test_endpoint "Score recompute" POST "$BASE_URL/api/score/recompute" 200 "{}"
test_endpoint "Score history" GET "$BASE_URL/api/score/history?months=3" 200

response=$(curl -s "$BASE_URL/api/score/current" ${auth_header[@]+"${auth_header[@]}"})
echo "$response" | jq -e '.score.subscores.cashflow' >/dev/null && echo "✅ Score - has subscores" || { echo "❌ Score - missing subscores"; FAIL=$((FAIL + 1)); }
echo "$response" | jq -e '.gap' >/dev/null && echo "✅ Score - has gap" || { echo "❌ Score - missing gap"; FAIL=$((FAIL + 1)); }

echo "--- Badges ---"
test_endpoint "Badges list" GET "$BASE_URL/api/badges" 200
response=$(curl -s "$BASE_URL/api/badges" ${auth_header[@]+"${auth_header[@]}"})
badge_count=$(echo "$response" | jq '.stats.total // 0')
if [ "$badge_count" -ge 15 ]; then
  echo "✅ Badges - count >= 15 ($badge_count)"
  PASS=$((PASS + 1))
else
  echo "❌ Badges - count < 15 ($badge_count)"
  FAIL=$((FAIL + 1))
fi

echo "--- Missions ---"
test_endpoint "Missions current" GET "$BASE_URL/api/missions/current" 200
test_endpoint "Missions generate" POST "$BASE_URL/api/missions/generate" 200 "{}"

echo "--- Streak ---"
test_endpoint "Streak current" GET "$BASE_URL/api/streaks/current" 200
test_endpoint "Streak mark daily" POST "$BASE_URL/api/streaks/mark-daily" 200 "{}"
test_endpoint "Streak mark daily idempotent" POST "$BASE_URL/api/streaks/mark-daily" 200 "{}"

r1=$(curl -s "$BASE_URL/api/streaks/current" ${auth_header[@]+"${auth_header[@]}"} | jq '.streak.daily.current // .streak.dailyCurrent // 0')
echo "ℹ️  Daily streak current: $r1 (attendu: stable après second appel)"

echo "--- Coach (fallback mode) ---"
test_endpoint "Coach generate (fallback)" POST "$BASE_URL/api/coach/generate" 200 "{}"
response=$(curl -s -X POST "$BASE_URL/api/coach/generate" ${auth_header[@]+"${auth_header[@]}"})
source=$(echo "$response" | jq -r '.meta.source // empty')
[ "$source" = "fallback" ] && echo "✅ Coach - source is fallback" || { echo "❌ Coach - source is '$source' (expected fallback)"; FAIL=$((FAIL + 1)); }
echo "$response" | jq -e '.report.summary' >/dev/null && echo "✅ Coach - has summary" || { echo "❌ Coach - missing summary"; FAIL=$((FAIL + 1)); }
echo "$response" | jq -e '.report.plan_14_days | length == 14' >/dev/null && echo "✅ Coach - plan has 14 days" || { echo "❌ Coach - plan != 14 days"; FAIL=$((FAIL + 1)); }
echo "$response" | jq -e '.report.tiger_line' >/dev/null && echo "✅ Coach - has tiger_line" || { echo "❌ Coach - missing tiger_line"; FAIL=$((FAIL + 1)); }
test_endpoint "Coach latest" GET "$BASE_URL/api/coach/latest" 200

echo "--- Share ---"
share_response=$(curl -s -X POST "$BASE_URL/api/share/generate" ${auth_header[@]+"${auth_header[@]}"})
token=$(echo "$share_response" | jq -r '.token // empty')
if [ -n "$token" ] && [ "$token" != "null" ]; then
  echo "✅ Share - token generated"
  PASS=$((PASS + 1))
  test_endpoint "Share page" GET "$SITE_BASE/share/$token" 200
  share_html=$(curl -s "$SITE_BASE/share/$token")
  echo "$share_html" | grep -q "og:title" && echo "✅ Share - has og:title" || { echo "❌ Share - missing og:title"; FAIL=$((FAIL + 1)); }
  echo "$share_html" | grep -q "og:image" && echo "✅ Share - has og:image" || { echo "❌ Share - missing og:image"; FAIL=$((FAIL + 1)); }
  test_endpoint "Share invalid token" GET "$SITE_BASE/share/invalid-token-xyz" 200
else
  echo "❌ Share - token generation failed"
  FAIL=$((FAIL + 1))
fi

echo "--- SEO Tools ---"
test_endpoint "Hub /outils" GET "$SITE_BASE/outils" 200
test_endpoint "Simulateur budget" GET "$SITE_BASE/outils/simulateur-budget" 200
test_endpoint "Simulateur épargne" GET "$SITE_BASE/outils/simulateur-epargne" 200
test_endpoint "Simulateur reste à vivre" GET "$SITE_BASE/outils/simulateur-reste-a-vivre" 200
test_endpoint "Test santé financière" GET "$SITE_BASE/outils/test-sante-financiere" 200

for slug in "" "/simulateur-budget" "/simulateur-epargne" "/simulateur-reste-a-vivre" "/test-sante-financiere"; do
  html=$(curl -s "$SITE_BASE/outils$slug")
  page_name="outils$slug"
  [ -z "$slug" ] && page_name="outils (hub)"
  echo "$html" | grep -q "<title>" && echo "✅ $page_name - has <title>" || { echo "❌ $page_name - missing <title>"; FAIL=$((FAIL + 1)); }
  echo "$html" | grep -q "canonical" && echo "✅ $page_name - has canonical" || { echo "❌ $page_name - missing canonical"; FAIL=$((FAIL + 1)); }
done

test_endpoint "Sitemap" GET "$SITE_BASE/sitemap.xml" 200
sitemap=$(curl -s "$SITE_BASE/sitemap.xml")
echo "$sitemap" | grep -q "/outils" && echo "✅ Sitemap - contains /outils" || { echo "❌ Sitemap - missing /outils"; FAIL=$((FAIL + 1)); }

echo ""
echo "=== RÉSULTATS ==="
echo "✅ Pass: $PASS"
echo "❌ Fail: $FAIL"
echo ""

if [ "$FAIL" -gt 0 ]; then
  echo "⚠️  Des tests ont échoué. NE PAS déployer en production."
  exit 1
fi

echo "✅ Tous les tests passent. Prêt pour le déploiement."
exit 0
