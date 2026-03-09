# Migration Notes - retrait du plan gratuit/freemium

Date: 2026-03-09

## Fichiers modifies (audit + nettoyage)

- `frontend/src/config/pricing-plans.ts`
- `frontend/src/lib/checkoutIntent.js`
- `frontend/src/pages/Pricing.jsx`
- `frontend/src/pages/Register.jsx`
- `frontend/src/pages/Login.jsx`
- `frontend/src/pages/Welcome.jsx`
- `frontend/src/pages/CheckoutSuccess.jsx`
- `frontend/src/pages/VerifyEmail.jsx`
- `frontend/src/pages/Dashboard.jsx`
- `frontend/src/pages/Statistics.jsx`
- `frontend/src/components/Sidebar.jsx`
- `frontend/src/components/TrialBanner.jsx`
- `frontend/src/components/SubscriptionStatus.jsx`
- `frontend/src/components/FeatureGate.jsx`
- `frontend/src/context/SubscriptionContext.jsx`
- `frontend/src/pages/Support.jsx`
- `frontend/src/pages/Terms.jsx`
- `backend/src/controllers/stripeController.js`
- `backend/src/lib/validation.js`
- `backend/src/config/subscriptionConfig.js`
- `backend/src/middleware/subscription.js`
- `backend/src/middleware/trialCheck.js`
- `backend/src/controllers/cronController.js`
- `backend/src/routes/budgetRoutes.js`

## Nettoyage effectue

- Unification du checkout sur 2 plans fonctionnels: `essential` et `pro`.
- Suppression des verifications directes du type `plan === 'free'` sur le flux paiement/succes.
- Normalisation des retours subscription backend:
  - plus de fallback `plan: 'free'` dans `getSubscription()`.
  - normalisation legacy (`enterprise -> pro`, `free -> null`).
- Validation backend checkout restreinte a `essential | pro`.
- Fallbacks backend sans abonnement passes a un etat neutre (`plan: null` / `inactive`) plutot que `free`.
- Textes UI critiques mis a jour (Support/CGU/essai) pour retirer la promesse de plan gratuit dashboard.

## TODO restants (cas non triviaux, volontairement deferes)

1. `frontend/src/config/subscriptionConfig.js`
   - Fichier legacy encore structure autour de `FREE/PRO/ENTERPRISE`.
   - TODO: migrer completement vers `ESSENTIAL/PRO` et aligner toutes les helpers (`getUpgradePlan`, `comparePlans`, `PRICING_DISPLAY`) sans casser les usages dashboard historiques.

2. `frontend/src/components/EnterpriseFeatures.jsx` + sections `enterprise-features`
   - Le nommage "enterprise" est encore present dans les ids/classes/traductions.
   - TODO: renommer en "pro-advanced" (ou equivalent) de maniere coordonnee avec CSS/i18n pour eviter une regression UI.

3. Contenu marketing non-abonnement (blog, demo, outils)
   - Plusieurs occurrences "gratuit/free" concernent des contenus SEO (outils gratuits, newsletter gratuite, demo gratuite), pas le plan dashboard.
   - TODO: revue editoriale dediee pour distinguer clairement "outils gratuits" vs "dashboard payant".

4. Compatibilite data legacy en base
   - Certains users historiques peuvent encore avoir `subscription.plan = 'enterprise'`.
   - Couvert par normalisation applicative, mais TODO: migration SQL definitive de normalisation des plans existants quand fenetre de release validee.

## Breaking changes / vigilance

- **API checkout**: `plan` attendu en entree est maintenant `essential` ou `pro`.
  - Les anciens appels directs avec `enterprise`/`free` doivent etre considered legacy et normalises avant appel.
- **Middleware subscription**: fallback des utilisateurs sans abonnement passe de `free` a `null/inactive`.
  - Verifier tout consumer backend qui suppose encore la valeur textuelle `free`.
- **Paywall**: logique front basee sur `isActive`/`plan` canonical dans plusieurs composants.
  - Recommandation: test manuel complet des parcours `signup -> pricing -> checkout -> welcome -> dashboard`.

