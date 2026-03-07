# QA Report — BudgetPro
## Date : 2026-03-05
## Commit : ea91692

---

## 1. Santé du projet
- Build :
  - Frontend : ✅ (`npm run build`)
  - Backend : ❌ (`npm run build` échoue de façon intermittente avec `EPERM` sur `node_modules/.prisma/client/query_engine-windows.dll.node`)
- Lint :
  - Frontend : ❌ script absent (`npm run lint` -> Missing script)
  - Backend : ❌ script absent (`npm run lint` -> Missing script)
- Tests :
  - Frontend : ✅ 23 pass / 0 fail / 0 skip
  - Backend : ✅ 97 pass / 0 fail / 0 skip
- TypeScript :
  - Frontend : ❌ `typescript` non installé (`npx tsc --noEmit` impossible)
  - Backend : ❌ `typescript` non installé (`npx tsc --noEmit` impossible)

---

## 2. Fichiers par module

### Score + Gap
- [✅] `computeFinancialScore` — `backend/src/lib/score/scoreEngine.js`
- [✅] `computeFinancialGap` — `backend/src/lib/score/gapEngine.js`
- [✅] Service metrics budget — `backend/src/lib/score/metricsService.js`
- [✅] Migration `financial_scores` — `backend/prisma/migrations/202603051200_score_module/migration.sql`
- [✅] Routes `/api/score/current`, `/recompute`, `/history` — `backend/src/routes/scoreRoutes.js`
- [✅] Route `/api/demo/score` — `backend/src/routes/demoRoutes.js`
- [✅] Tests score (12) — `backend/tests/scoreEngine.test.js`
- [✅] Tests gap (8) — `backend/tests/gapEngine.test.js`

### Mascotte Tigre
- [✅] Registry `getMascotAsset` — `frontend/src/lib/mascot/registry.js`
- [✅] Resolver `resolveTigerEmotion` — `frontend/src/lib/mascot/emotionResolver.js`
- [✅] Composant `<TigerMascot />` — `frontend/src/components/TigerMascot.jsx`
- [✅] Assets `public/mascots/tiger/*` référencés
- [✅] Fallback global (png + emoji) — `frontend/src/components/TigerMascot.jsx`
- [✅] Tests registry/resolver — `frontend/tests/mascotRegistry.test.js`, `frontend/tests/emotionResolver.test.js`

### Gamification
- [✅] `evaluateBadges` — `backend/src/lib/gamification/badgeEngine.js`
- [✅] `generateWeeklyMissions` — `backend/src/lib/gamification/missionGenerator.js`
- [✅] Migration badges/user_badges/user_missions — `backend/prisma/migrations/202603051400_gamification_module/migration.sql`
- [✅] Seed badges (>=15) — SQL seed dans migration (22 badges après streak)
- [✅] Routes `/api/badges`, `/api/missions/*` — `backend/src/routes/badgeRoutes.js`, `backend/src/routes/missionRoutes.js`
- [✅] Tests badge engine (10) — `backend/tests/badgeEngine.test.js`
- [✅] Tests mission generator (6) — `backend/tests/missionGenerator.test.js`

### Streak
- [✅] `markDaily`, `markWeekly`, `getStreakState` — `backend/src/lib/gamification/streakService.js`
- [✅] Migration `user_streaks` — `backend/prisma/migrations/202603051700_streaks_module/migration.sql`
- [✅] Badges streak seedés — `backend/prisma/migrations/202603051800_streak_badges/migration.sql`
- [✅] Routes `/api/streaks/*` — `backend/src/routes/streakRoutes.js`
- [✅] Intégration gamification/émotion — `backend/src/lib/gamification/gamificationService.js`, `frontend/src/lib/mascot/emotionResolver.js`
- [✅] Tests streak (>=10) — `backend/tests/streakService.test.js` + `backend/tests/streakRoutes.test.js`

### Coach IA
- [✅] Prompt + `FORBIDDEN_PATTERNS` — `backend/src/lib/coach/policy.js`
- [✅] `buildCoachInput` — `backend/src/lib/coach/sanitizer.js`
- [✅] `parseAndValidateCoachOutput` — `backend/src/lib/coach/parser.js`
- [✅] `generateFallbackReport` — `backend/src/lib/coach/fallback.js`
- [✅] Orchestration `CoachService` — `backend/src/lib/coach/coachService.js`
- [✅] Migration `coach_reports` — `backend/prisma/migrations/202603051900_coach_module/migration.sql`
- [✅] Routes `/api/coach/generate`, `/latest` — `backend/src/routes/coachRoutes.js`
- [✅] Route démo `/api/demo/coach` — `backend/src/routes/demoRoutes.js`
- [✅] Tests parsing/fallback/rate-limit — `backend/tests/coachParser.test.js`, `backend/tests/coachFallback.test.js`, `backend/tests/coachService.test.js`

### Landing
- [✅] `LandingPage` — `frontend/src/pages/LandingPage.jsx`
- [✅] Widget démo branché API — `frontend/src/components/LandingDemoWidget.jsx` + `frontend/src/services/demoService.js`
- [✅] Mascotte intégrée — `frontend/src/components/TigerMascot.jsx`
- [✅] SEO metadata — `frontend/index.html` + `frontend/src/components/SEOHead.jsx`
- [⚠️] Responsive mobile : non vérifié en browser automation sur ce run

### Share
- [✅] `generateShareToken` + `verifyShareToken` — `backend/src/lib/share/shareToken.js`
- [✅] Route `/share/:token` — `frontend/src/App.jsx`
- [✅] Route `/api/share/generate` — `backend/src/routes/shareRoutes.js`
- [✅] OG dynamiques — `frontend/src/pages/SharePage.jsx`
- [✅] Génération OG image — `backend/src/controllers/shareController.js` (`/api/share/og`)

### SEO Cluster
- [✅] `/outils` — `frontend/src/pages/OutilsHub.jsx`
- [✅] `/outils/simulateur-budget` — `frontend/src/pages/OutilSimulateurBudget.jsx`
- [✅] `/outils/simulateur-epargne` — `frontend/src/pages/OutilSimulateurEpargne.jsx`
- [✅] `/outils/simulateur-reste-a-vivre` — `frontend/src/pages/OutilSimulateurResteAVivre.jsx`
- [✅] `/outils/test-sante-financiere` — `frontend/src/pages/OutilTestSanteFinanciere.jsx`
- [✅] JSON-LD FAQPage sur pages outils — `frontend/src/components/tools/ToolPage.jsx`
- [✅] Sitemap mis à jour — `frontend/public/sitemap.xml`

### Config
- [✅] Feature flags front/back — `frontend/src/config/featureFlags.js`, `backend/src/middleware/featureFlags.js`
- [⚠️] Variables d’env documentées : partiellement (fix appliqué, voir section 5)

---

## 3. Routes API

| Route | Méthode | Status | Réponse OK | Flag gardé |
|---|---|---:|---|---|
| `/api/health` | GET | ✅ 200 | ✅ | n/a |
| `/api/demo/score` (valide) | POST | ✅ 200 | ✅ score+gap | ✅ (`SCORE_MODULE_ENABLED`) |
| `/api/demo/score` (invalide) | POST | ✅ 400 | ✅ | ✅ |
| `/api/score/current` (sans token) | GET | ✅ 401 | ✅ | ✅ |
| `/api/coach/generate` (sans token) | POST | ✅ 401 | ✅ | ✅ |
| `/api/demo/share` | POST | ✅ 200 | ✅ token/share_url | ✅ (`SCORE`+`SHARE`) |
| `/api/share/resolve/:token` valide | GET | ✅ 200 | ✅ payload | ⚠️ pas de guard (intentionnel public) |
| `/api/share/resolve/:token` invalide | GET | ✅ 400 | ✅ | ⚠️ public |
| `/api/share/og` | GET | ✅ 200 | ✅ SVG | ⚠️ public |
| `/api/badges` (sans token) | GET | ✅ 401 | ✅ | ✅ |
| `/api/share/generate` (sans token) | POST | ✅ 401 | ✅ | ✅ |
| `/api/auth/register` | POST | ❌ 500 | ❌ | n/a |
| `/api/demo/coach` (valide) | POST | ❌ 500 | ❌ | ✅ après fix |

---

## 4. Bugs trouvés

### ❌ Bug #1 — Base de données hors migration (bloquant)
- Sévérité : **P0**
- Fichier : `backend/prisma/migrations/*` + runtime Prisma
- Description : Les migrations modules ne sont pas appliquées; erreurs runtime (`users.savingsBalance` absent), auth/register et seed cassés.
- Fix appliqué : ⏳ (non résolu automatiquement, voir blockers)

### ❌ Bug #2 — Guard coach incomplet
- Sévérité : **P1**
- Fichier : `backend/src/routes/coachRoutes.js:8`
- Description : route coach gardée par `SCORE_MODULE_ENABLED` uniquement, pas `AI_COACH_ENABLED`.
- Fix appliqué : ✅

### ❌ Bug #3 — Guard `/api/demo/coach` incomplet
- Sévérité : **P1**
- Fichier : `backend/src/routes/demoRoutes.js:20-28`
- Description : endpoint demo coach sans guard AI dédié.
- Fix appliqué : ✅

### ❌ Bug #4 — Émotion mascotte statique dans widget démo
- Sévérité : **P2**
- Fichier : `frontend/src/components/LandingDemoWidget.jsx:198`
- Description : mascotte toujours `proud`, ne varie pas selon le score.
- Fix appliqué : ✅

### ❌ Bug #5 — `/share/:token` sans boutons LinkedIn/X/WhatsApp
- Sévérité : **P2**
- Fichier : `frontend/src/pages/SharePage.jsx:81-84`
- Description : seulement bouton copier, manque partage multi-plateformes.
- Fix appliqué : ✅

### ❌ Bug #6 — `.env.example` incomplet
- Sévérité : **P3**
- Fichier : `backend/.env.example`
- Description : variables utilisées mais non documentées (`COACH_LLM_PROVIDER`, `METRICOOL_*`).
- Fix appliqué : ✅

### ❌ Bug #7 — Outillage QA manquant (lint/tsc)
- Sévérité : **P3**
- Fichier : `frontend/package.json`, `backend/package.json`
- Description : pas de script lint; TypeScript CLI non installé.
- Fix appliqué : ⏳ (non modifié volontairement durant ce run)

---

## 5. Fixes appliqués

### Fix #1 — Guard coach aligné feature flags
- **Problème** : endpoints coach accessibles sans vérifier `AI_COACH_ENABLED`.
- **Fichier** : `backend/src/routes/coachRoutes.js:3,8`
- **Cause** : guard incomplet (`SCORE_MODULE_ENABLED` seul).
- **Fix** : `requireAllFeatureFlags('SCORE_MODULE_ENABLED', 'AI_COACH_ENABLED')`.
- **Vérification** : tests backend verts, scénario flag off couvert.

### Fix #2 — Guard demo coach aligné
- **Problème** : `/api/demo/coach` non protégé par flag AI.
- **Fichier** : `backend/src/routes/demoRoutes.js:20-28`
- **Cause** : réutilisation du guard score global sans guard dédié.
- **Fix** : ajout `coachFlag` + `router.post('/coach', coachFlag, coach)`.
- **Vérification** : tests adaptés et passants.

### Fix #3 — Tests coach mis à jour
- **Problème** : tests attendaient ancien comportement du guard.
- **Fichier** : `backend/tests/coachRoutes.test.js`
- **Cause** : changement contractuel sur feature flag.
- **Fix** : test flag off basé sur `AI_COACH_ENABLED`; bypass explicite `coachFlag` en tests démo.
- **Vérification** : `npm test` backend = 97 pass / 0 fail.

### Fix #4 — Documentation env manquante
- **Problème** : variables utilisées non présentes dans l’exemple.
- **Fichier** : `backend/.env.example`
- **Cause** : évolution modules sans mise à jour doc env.
- **Fix** : ajout `COACH_LLM_PROVIDER`, `METRICOOL_USER_TOKEN`, `METRICOOL_USER_ID`, `METRICOOL_BLOG_ID`.
- **Vérification** : comparaison usages `process.env.*` vs `.env.example`.

### Fix #5 — Mascotte démo dynamique
- **Problème** : émotion figée.
- **Fichier** : `frontend/src/components/LandingDemoWidget.jsx`
- **Cause** : prop `emotion="proud"` codée en dur.
- **Fix** : fonction `emotionFromScore(score_total)` + mapping par tranche.
- **Vérification** : build frontend OK, tests frontend OK.

### Fix #6 — Boutons partage sur page share
- **Problème** : manque LinkedIn/X/WhatsApp.
- **Fichier** : `frontend/src/pages/SharePage.jsx`
- **Cause** : UI partage incomplète.
- **Fix** : ajout URLs de partage + boutons correspondants.
- **Vérification** : build frontend OK.

---

## 6. Vérifications sécurité / qualité (résumé)
- Imports circulaires : ✅ aucun (`npx madge --circular src` front+back)
- Secrets hardcodés dans `src` : ✅ aucun pattern critique détecté
- Divisions à risque : ✅ majoritairement protégées (guards `>0` présents aux points critiques score/gap)
- XSS :
  - `dangerouslySetInnerHTML` présent dans `BlogArticle` avec DOMPurify en amont (à maintenir)
  - `innerHTML` présent dans `App.jsx` pour modal raccourcis (contenu statique local)
- DRY mapping score->niveau : ⚠️ dupliqué (`backend scoreEngine`, `frontend quizLogic`, `backend gapEngine`/`coach sanitizer` variantes)

---

## 7. Résumé
- Bugs trouvés : **7**
- Fixes appliqués : **6**
- Bugs restants : **2**
  - **P0** : schéma DB non aligné migrations Prisma (blocker runtime auth/coach/register)
  - **P3** : absence scripts lint + check tsc exploitable
- Build final :
  - Frontend : ✅
  - Backend : ❌ (intermittent `prisma generate` lock `EPERM`)
- Tests final :
  - Frontend : ✅ 23/23
  - Backend : ✅ 97/97
- Prêt pour review : ❌

## Blockers restants : 
1. Baseline/migration de la base existante à traiter avant validation prod.
2. Stabiliser le `build` backend (`prisma generate` lock Windows) et formaliser lint/tsc dans les scripts.
