# 💰 BudgetPro - Application de Gestion de Budget

Application web complète de gestion de budget personnel avec authentification, synchronisation cloud et abonnements Stripe.

🌐 **Live Demo:** [https://budgetpro.fr](https://budgetpro.fr) (bientôt en ligne)

## 🚀 Fonctionnalités

- ✅ **Authentification sécurisée** - JWT + bcrypt
- ✅ **Gestion multi-mois** - 12 mois de suivi
- ✅ **4 Catégories** - Revenus, Dépenses Fixes, Dépenses Variables, Épargne
- ✅ **Auto-save** - Sauvegarde automatique dans le cloud
- ✅ **Dashboard moderne** - Interface glassmorphism
- ✅ **Export de données** - Export JSON de tous vos budgets
- ✅ **Multi-utilisateurs** - Isolation complète des données

## 🛠️ Technologies

### Backend
- Node.js + Express
- PostgreSQL (Supabase)
- Prisma ORM
- JWT Authentication
- bcrypt pour le hashing des mots de passe

### Frontend
- React 18
- Vite
- React Router v6
- Axios
- CSS moderne (Glassmorphism)

## 📦 Installation

### Prérequis
- Node.js 18+ et npm
- Compte Supabase (gratuit)

### Backend

```bash
cd backend
npm install
cp .env.example .env
# Configurez votre DATABASE_URL dans .env
npx prisma generate
npm run dev
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
# Configurez VITE_API_URL dans .env
npm run dev
```

## 🌐 Configuration

### Variables d'environnement Backend (.env)

```env
DATABASE_URL="postgresql://..."
JWT_SECRET="votre-secret-jwt"
PORT=3000
NODE_ENV=development
CORS_ORIGIN="http://localhost:5173"
SCORE_MODULE_ENABLED=false
AI_COACH_ENABLED=false
SHARE_ENABLED=false
SEO_TOOLS_ENABLED=false
SHARE_TOKEN_SECRET="secret-min-32-chars"
```

### Variables d'environnement Frontend (.env)

```env
VITE_API_URL=http://localhost:3000/api
VITE_SCORE_MODULE_ENABLED=false
VITE_AI_COACH_ENABLED=false
VITE_SHARE_ENABLED=false
VITE_SEO_TOOLS_ENABLED=false
```

## 🧮 Module Score + Gap

Le module est protégé par le feature flag `SCORE_MODULE_ENABLED` (backend) et `VITE_SCORE_MODULE_ENABLED` (frontend).

### Sous-scores (0-25 chacun)
- **Cashflow**: basé sur `cashflow_rate = (income - expenses) / income`.
- **Savings**: basé sur `savings_months = savings_balance / expenses` (ou `Infinity` si `expenses=0` et épargne > 0).
- **Debt**: basé sur `debt_ratio = debt_monthly_payment / income` (barème inversé).
- **Stability**: basé sur la variation (écart-type / moyenne) sur les 3 derniers mois de dépenses; fallback neutre à 15 si historique insuffisant.

### Niveaux
- `0-25`: Survivor
- `26-40`: Spender
- `41-60`: Saver
- `61-75`: Strategist
- `76-90`: Sage
- `91-100`: Master

### Commandes locales
```bash
# Backend
cd backend
npm run prisma:migrate
npm test
```

## 🚀 Démarrage

1. **Démarrer le backend :**
```bash
cd backend
npm run dev
```
Backend sur http://localhost:3000

2. **Démarrer le frontend :**
```bash
cd frontend
npm run dev
```
Frontend sur http://localhost:5173

## 📊 Structure du Projet

```
budget-pro/
├── backend/
│   ├── src/
│   │   ├── controllers/     # Logique métier
│   │   ├── routes/          # Routes API
│   │   ├── middleware/      # Middlewares (auth)
│   │   └── server.js        # Point d'entrée
│   ├── prisma/
│   │   └── schema.prisma    # Schéma de base de données
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── pages/           # Pages React
│   │   ├── services/        # Services API
│   │   ├── context/         # Context React
│   │   └── main.jsx         # Point d'entrée
│   └── package.json
└── README.md
```

## 🔐 Sécurité

- Mots de passe hashés avec bcrypt (10 rounds)
- Tokens JWT avec expiration (7 jours)
- Protection CORS
- Rate limiting (100 req/15min)
- Isolation complète des données utilisateur

## 🚀 Déploiement Production

### Configuration Actuelle
- **Frontend:** Vercel (budgetpro.fr)
- **Backend:** Vercel (api.budgetpro.fr)
- **Database:** Supabase (PostgreSQL)
- **Paiements:** Stripe

### Quick Deploy

**Frontend:**
```bash
cd frontend
vercel --prod --yes
```

**Backend:**
```bash
cd backend
vercel --prod --yes
```

### Runbook release

- Guide release: [`RELEASE.md`](./RELEASE.md)
- Runbook ops: [`docs/runbook.md`](./docs/runbook.md)
- Politique logs: [`docs/logging-policy.md`](./docs/logging-policy.md)

## 📚 Documentation

- [DEPLOY-NOW.md](./DEPLOY-NOW.md) - Guide de déploiement Vercel
- [STRIPE-SETUP.md](./STRIPE-SETUP.md) - Configuration Stripe
- [docs/mascot.md](./docs/mascot.md) - Système mascotte Tigre (niveaux, émotions, assets)
- [docs/gamification.md](./docs/gamification.md) - Badges, missions hebdo et streak
- [docs/streaks.md](./docs/streaks.md) - Streak daily/weekly, timezone, milestones, intégrations
- [docs/coach.md](./docs/coach.md) - Coach IA Tiger (LLM, fallback, cache/rate-limit)
- [docs/landing.md](./docs/landing.md) - Landing conversion, démo, gate signup, partage stateless, SEO hooks
- [docs/runbook.md](./docs/runbook.md) - Désactivation d'urgence, rollback, debug production
- [docs/logging-policy.md](./docs/logging-policy.md) - Politique de logs sans données sensibles
- [RELEASE.md](./RELEASE.md) - Checklist de release progressive production

## 📝 Licence

MIT

## 👨‍💻 Auteur

Créé avec ❤️ pour une gestion budgétaire simplifiée
