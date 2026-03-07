## Release Production Safe - BudgetPro

### Contexte

- Frontend: Vercel (`budgetpro.fr`)
- Backend: Vercel (`api.budgetpro.fr`)
- DB: PostgreSQL (Supabase) via Prisma
- Strategie: deploiement code avec flags OFF, activation progressive par module.

## 1) Migrations (ordre d'execution)

| # | Nom migration | Module | Tables creees/modifiees | Reversible (down) |
|---|---|---|---|---|
| 1 | `202603051200_score_module` | Score + Gap | `financial_scores` (CREATE), `users` (ADD 3 cols) | Manuel SQL uniquement |
| 2 | `202603051400_gamification_module` | Gamification | `badges`, `user_badges`, `user_missions` (CREATE + seed SQL) | Manuel SQL uniquement |
| 3 | `202603051700_streaks_module` | Streak | `user_streaks` (CREATE) | Manuel SQL uniquement |
| 4 | `202603051800_streak_badges` | Gamification/Streak | `badges` (UPSERT/UPDATE data) | Manuel SQL uniquement |
| 5 | `202603051900_coach_module` | Coach | `coach_reports` (CREATE) | Manuel SQL uniquement |

### Verification integrite migrations

- Prisma SQL migration ne fournit pas de `down` natif: rollback via SQL manuel.
- Pas de `DROP COLUMN` destructif dans ces migrations modules.
- FK vers `users`:
  - `financial_scores`, `user_badges`, `user_missions`, `user_streaks`: `ON DELETE CASCADE`
  - `coach_reports`: `ON DELETE SET NULL`
- Index/contraintes nommes explicitement et droppables.

## 1.2) Dry run staging (commandes exactes)

```bash
# 1. Backup DB staging
pg_dump "$DATABASE_URL" -Fc -f backup-staging-pre-release.dump

# 2. Migrate up
cd backend
npx prisma migrate deploy

# 3. Verifier tables creees
psql "$DATABASE_URL" -c "SELECT tablename FROM pg_tables WHERE schemaname='public' AND tablename IN ('financial_scores','badges','user_badges','user_missions','user_streaks','coach_reports') ORDER BY tablename;"

# 4. Seed badges
npm run seed:badges

# 5. Verifier seed
psql "$DATABASE_URL" -c "SELECT COUNT(*) FROM badges;"

# 6. Rollback complet (manuel destructif)
psql "$DATABASE_URL" -c "DROP TABLE IF EXISTS coach_reports, user_streaks, user_missions, user_badges, badges, financial_scores;"

# 7. Verifier suppression
psql "$DATABASE_URL" -c "SELECT tablename FROM pg_tables WHERE schemaname='public' AND tablename IN ('financial_scores','badges','user_badges','user_missions','user_streaks','coach_reports');"

# 8. Re-migrate + reseed
npx prisma migrate deploy
npm run seed:badges
```

## 1.4) Rollback granulaire

| Module | Tables a rollback | Commande | Impact utilisateur |
|---|---|---|---|
| Score + Gap | `financial_scores` | `psql "$DATABASE_URL" -c "DROP TABLE IF EXISTS financial_scores;"` | Scores perdus (recalculables) |
| Gamification | `user_badges`,`user_missions`,`badges` | `psql "$DATABASE_URL" -c "DROP TABLE IF EXISTS user_badges,user_missions,badges;"` | Badges/missions perdus |
| Streak | `user_streaks` | `psql "$DATABASE_URL" -c "DROP TABLE IF EXISTS user_streaks;"` | Streaks perdus (recalculables) |
| Coach | `coach_reports` | `psql "$DATABASE_URL" -c "DROP TABLE IF EXISTS coach_reports;"` | Historique coaching perdu |

> Note: rollback DB destructif. Toujours faire un backup avant execution.

## 2) Smoke tests

Script: `scripts/smoke-test.sh`

Usage:

```bash
./scripts/smoke-test.sh https://api.budgetpro.fr "$AUTH_TOKEN"
```

Le script couvre:
- demo score
- score auth
- badges/missions/streak
- coach fallback
- share
- pages SEO outils
- sitemap

## 3) Monitoring et logs safe

- Monitoring existant detecte: Sentry frontend (`frontend/src/lib/sentry.js`).
- Endpoint de health enrichi: `GET /api/health` (version, flags, db, uptime).
- Endpoints debug admin ajoutes:
  - `GET /api/admin/debug/flags`
  - `GET /api/admin/debug/score?user_id=<id>`

Policy logging: `docs/logging-policy.md`

## 4) Deploiement progressif

### Jour J-1 (staging)

1. `npx prisma migrate deploy`
2. `npm run seed:badges`
3. Flags ON en staging
4. `./scripts/smoke-test.sh <staging-url> <staging-token>`
5. Tests manuels parcours complet

### Jour J (production)

1. Backup DB production:

```bash
pg_dump "$DATABASE_URL" -Fc -f backup-prod-pre-release.dump
```

2. Migrations: `cd backend && npx prisma migrate deploy`
3. Seed badges: `npm run seed:badges`
4. Deploy code backend + frontend avec flags OFF.
5. Smoke test flags OFF
6. Activation progressive:
   - `SCORE_MODULE_ENABLED=true` (+ `VITE_SCORE_MODULE_ENABLED=true`)
   - `SHARE_ENABLED=true` (+ `VITE_SHARE_ENABLED=true`)
   - `SEO_TOOLS_ENABLED=true` (+ `VITE_SEO_TOOLS_ENABLED=true`)
   - `AI_COACH_ENABLED=true` (+ `VITE_AI_COACH_ENABLED=true`) optionnel J+1
7. Observer 2h logs + health.

### Commande automatisee (backend)

```bash
cd backend
npm run release:prod
```

## 5) Go / No-Go

| Critere | Go | No-go |
|---|---|---|
| Migrations staging | OK + verification tables | Echec migrate |
| Seed badges | >= 15 badges | < 15 ou erreur |
| Smoke tests | 0 fail | >= 1 fail |
| Health endpoint | `status=ok`, `db=connected` | `db=disconnected` |
| Erreurs API | pas de 5xx repetes routes nouvelles | 5xx repetes |
| Coach fallback | payload complet, `meta.source=fallback` | timeout/crash |

## 6) Variables d'environnement (prod)

```env
# Backend
CORS_ORIGIN=https://budgetpro.fr,https://www.budgetpro.fr
SCORE_MODULE_ENABLED=false
AI_COACH_ENABLED=false
SHARE_ENABLED=false
SEO_TOOLS_ENABLED=false
SHARE_TOKEN_SECRET=<min_32_chars>
COACH_LLM_API_KEY=<provider_key>
COACH_LLM_MODEL=claude-sonnet-4-20250514
COACH_RATE_LIMIT_USER=5
COACH_RATE_LIMIT_DEMO=1

# Frontend
VITE_API_URL=/api
VITE_SCORE_MODULE_ENABLED=false
VITE_AI_COACH_ENABLED=false
VITE_SHARE_ENABLED=false
VITE_SEO_TOOLS_ENABLED=false
```
