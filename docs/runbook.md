## Runbook Production BudgetPro

### 1) Desactivation d'urgence (< 1 minute)

Plateforme detectee: Vercel (frontend + backend).

#### Option A (recommandee Vercel)

1. Ouvrir les variables d'environnement du projet concerne.
2. Basculer le flag.
3. Redeployer le dernier commit (ou "Redeploy").

Flags:

```env
SCORE_MODULE_ENABLED=false
AI_COACH_ENABLED=false
SHARE_ENABLED=false
SEO_TOOLS_ENABLED=false
VITE_SCORE_MODULE_ENABLED=false
VITE_AI_COACH_ENABLED=false
VITE_SHARE_ENABLED=false
VITE_SEO_TOOLS_ENABLED=false
```

#### Option CLI

```bash
# Backend
cd backend
vercel env pull .env.vercel
vercel --prod --yes

# Frontend
cd ../frontend
vercel env pull .env.vercel
vercel --prod --yes
```

### 2) Verifications post-coupure

```bash
curl -s https://api.budgetpro.fr/api/health | jq '.flags'
curl -s -o /dev/null -w "%{http_code}\n" https://api.budgetpro.fr/api/score/current
curl -s -o /dev/null -w "%{http_code}\n" https://budgetpro.fr/outils
```

### 3) Matrice de dependance des flags

- `SCORE_MODULE_ENABLED=false`
  - `/api/score/*`, `/api/demo/*`, `/api/badges`, `/api/missions/*`, `/api/streaks/*`, `/api/coach/*` -> `404`
  - widgets score/coach masques frontend
- `AI_COACH_ENABLED=false`
  - `/api/coach/generate` reste `200` via fallback
- `SHARE_ENABLED=false`
  - `/api/share/*` et `/api/demo/share` -> `404`
  - `/share/:token` -> `404` frontend
- `SEO_TOOLS_ENABLED=false`
  - `/outils*` -> `404` frontend

### 4) Rollback complet

1. Couper tous les flags (ci-dessus).
2. Redeployer le commit precedent.
3. Si necessaire, rollback DB destructif (apres backup).

Backup:

```bash
pg_dump "$DATABASE_URL" -Fc -f backup-pre-rollback.dump
```

Rollback SQL (destructif):

```sql
DROP TABLE IF EXISTS coach_reports;
DROP TABLE IF EXISTS user_streaks;
DROP TABLE IF EXISTS user_missions;
DROP TABLE IF EXISTS user_badges;
DROP TABLE IF EXISTS badges;
DROP TABLE IF EXISTS financial_scores;
```

### 5) Debug production (admin)

Headers requis:

```http
x-admin-secret: <ADMIN_SECRET>
```

Endpoints:

- `GET /api/admin/debug/flags`
- `GET /api/admin/debug/score?user_id=<id>`
- `GET /api/health`

### 6) Logs et monitoring

- Logs Vercel backend:

```bash
cd backend
vercel logs https://api.budgetpro.fr --since=1h
```

- Rechercher erreurs critiques:

```bash
vercel logs https://api.budgetpro.fr --since=1h | rg -i "error|exception|fatal|timeout|500"
```
