# 🚀 DÉPLOYER MAINTENANT - Actions à Faire

## ✅ Ce qui est Prêt

- ✅ Code pushé sur GitHub
- ✅ Configuration Vercel créée
- ✅ Configuration Railway créée
- ✅ Variables d'environnement template créées
- ✅ Documentation complète (DEPLOYMENT.md)

## 🎯 Étapes à Suivre (Dans l'Ordre)

### ÉTAPE 1 : Déployer le Backend (15 min)

#### 1.1 Créer compte Railway
- Allez sur : https://railway.app
- Cliquez "Start a New Project"
- Connectez-vous avec GitHub
- Autorisez Railway

#### 1.2 Déployer depuis GitHub
- Cliquez "New Project" → "Deploy from GitHub repo"
- Sélectionnez `budget-pro`
- Railway déploie automatiquement

#### 1.3 Configurer
- Settings → Root Directory : `backend`
- Settings → Start Command : `npm start`
- Settings → Build Command : `npm install && npx prisma generate`

#### 1.4 Variables d'environnement
Ajoutez dans Railway → Variables :

```env
DATABASE_URL=postgresql://postgres.***SUPPRIME***:***SECRET-SUPPRIME***@aws-1-eu-west-1.pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1

JWT_SECRET=***SECRET-SUPPRIME***

NODE_ENV=production

PORT=3000

CORS_ORIGIN=https://budgetpro.fr

STRIPE_SECRET_KEY=sk_live_VOTRE_CLE
STRIPE_WEBHOOK_SECRET=whsec_A_CONFIGURER_APRES
STRIPE_PRICE_ID_PRO=price_VOTRE_PRICE_ID
STRIPE_PRICE_ID_BUSINESS=price_VOTRE_PRICE_ID
```

#### 1.5 Récupérer l'URL
- Settings → Copiez l'URL (ex: `https://xxx.up.railway.app`)
- **NOTEZ-LA** pour l'étape 2

---

### ÉTAPE 2 : Déployer le Frontend (10 min)

#### 2.1 Créer compte Vercel
- Allez sur : https://vercel.com
- Sign Up avec GitHub
- Autorisez Vercel

#### 2.2 Importer projet
- "Add New..." → "Project"
- Trouvez `budget-pro`
- Cliquez "Import"

#### 2.3 Configurer build
- Framework: **Vite**
- Root Directory: **frontend**
- Build Command: **npm run build**
- Output Directory: **dist**

#### 2.4 Variables d'environnement

```env
VITE_API_URL=https://VOTRE-URL-RAILWAY.up.railway.app/api
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_VOTRE_CLE
```

**⚠️ IMPORTANT :** Remplacez `VOTRE-URL-RAILWAY` par l'URL de l'étape 1.5

#### 2.5 Déployer
- Cliquez "Deploy"
- Attendez 2-3 min
- Testez l'URL Vercel

---

### ÉTAPE 3 : Configurer le Domaine (20 min)

#### 3.1 Dans Vercel
- Settings → Domains → Add
- Entrez : `budgetpro.fr`
- Entrez : `www.budgetpro.fr` (avec redirect)

#### 3.2 Dans Hostinger

Connectez-vous à Hostinger → Domaines → budgetpro.fr → DNS

**Supprimez** les A records existants pour @ et www

**Ajoutez** :

| Type | Nom | Valeur | TTL |
|------|-----|--------|-----|
| A | @ | 76.76.21.21 | 14400 |
| CNAME | www | cname.vercel-dns.com | 14400 |

#### 3.3 Attendez
- **5 min à 2h** (généralement 30 min)
- Vérifiez : https://dnschecker.org

---

### ÉTAPE 4 : Mettre à Jour Backend (5 min)

Dans Railway → Variables → Modifiez :

```env
CORS_ORIGIN=https://budgetpro.fr
```

Redéployez : Deploy → Restart

---

### ÉTAPE 5 : Configurer Stripe Production (15 min)

#### 5.1 Activer mode Live
- Stripe Dashboard → Mode Test/Live (switch en haut)
- Passez en **Live Mode**

#### 5.2 Webhooks Production
- Développeurs → Webhooks → Add endpoint
- URL : `https://VOTRE-URL-RAILWAY.up.railway.app/api/stripe/webhook`
- Événements : Tous les subscription events
- Copiez le webhook secret

#### 5.3 Mettre à jour Railway
```env
STRIPE_WEBHOOK_SECRET=whsec_NOUVEAU_SECRET_LIVE
```

---

### ÉTAPE 6 : Tests Finaux (10 min)

#### Checklist :
- [ ] https://budgetpro.fr s'ouvre
- [ ] SSL actif (cadenas vert)
- [ ] Landing page s'affiche
- [ ] Inscription fonctionne
- [ ] Connexion fonctionne
- [ ] Dashboard s'affiche
- [ ] Budget se charge
- [ ] Budget se sauvegarde
- [ ] Stripe checkout s'ouvre
- [ ] Paiement test fonctionne (carte test)

---

## 🆘 En Cas de Problème

### Frontend ne s'affiche pas
1. Vérifiez DNS : https://dnschecker.org
2. Attendez la propagation (jusqu'à 2h)
3. Vercel → Domains → Click "Refresh"

### Backend API ne répond pas
1. Railway → Logs (vérifiez les erreurs)
2. Vérifiez DATABASE_URL
3. Vérifiez toutes les variables d'env
4. Redéployez

### Erreur Stripe
1. Vérifiez que vous êtes en mode **Live** (pas Test)
2. Vérifiez les clés API (sk_live_, pk_live_)
3. Vérifiez les Price IDs
4. Testez d'abord avec carte de test

---

## 📞 Support

**Documentation :**
- DEPLOYMENT.md (guide ultra-détaillé)
- STRIPE-SETUP.md (config Stripe)

**Services :**
- Vercel : https://vercel.com/docs
- Railway : https://docs.railway.app
- Stripe : https://stripe.com/docs

---

## ⏱️ Temps Total Estimé

- Backend Railway : **15 min**
- Frontend Vercel : **10 min**
- Domaine DNS : **20 min** + propagation (30 min - 2h)
- Stripe Production : **15 min**
- Tests : **10 min**

**TOTAL : ~1h30** (+ temps de propagation DNS)

---

## 🎉 Après le Déploiement

1. **Testez tout** avec la checklist
2. **Partagez** sur réseaux sociaux
3. **Lancez** le marketing
4. **Product Hunt** (optionnel)
5. **Acquérez** vos premiers clients !

---

**Prêt ? Commencez par l'ÉTAPE 1 !** 🚀

Bonne chance ! 💪
