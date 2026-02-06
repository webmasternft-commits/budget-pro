# 🚀 DÉPLOIEMENT - BudgetPro sur Vercel

## Architecture

- **Frontend** : https://budgetpro.fr (Vercel)
- **Backend/API** : https://api.budgetpro.fr (Vercel)
- **Base de données** : Supabase (PostgreSQL)

## Déploiement

### Déployer le Backend

```bash
cd backend
vercel --prod --yes
```

### Déployer le Frontend

```bash
cd frontend
vercel --prod --yes
```

## Variables d'environnement

### Backend (api.budgetpro.fr)

```env
DATABASE_URL=postgresql://...
JWT_SECRET=your-secret
NODE_ENV=production
CORS_ORIGIN=https://budgetpro.fr
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
OPENAI_API_KEY=sk-...
CRON_SECRET=your-cron-secret
```

### Frontend (budgetpro.fr)

```env
VITE_API_URL=https://api.budgetpro.fr/api
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_...
```

## CRON Jobs

Le blog génère automatiquement un article par jour à 10h via Vercel Crons :
- Endpoint : `/api/blog/cron/generate`
- Schedule : `0 10 * * *`

## Commandes utiles

```bash
# Générer un article manuellement
curl "https://api.budgetpro.fr/api/blog/cron/generate?secret=YOUR_SECRET"

# Ajouter des images aux articles existants
curl "https://api.budgetpro.fr/api/blog/cron/add-images?secret=YOUR_SECRET"
```
