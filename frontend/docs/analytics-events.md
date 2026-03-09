# Evenements analytics (minimal)

Ce document liste les evenements frontend ajoutes pour le suivi produit minimal, sans donnees personnelles.

## Principes de confidentialite

- Aucun email, nom, identifiant utilisateur, revenu, montant saisi ou texte libre n'est envoye.
- Les evenements ci-dessous passent par `trackToolEvent`, donc sont emis uniquement si le consentement analytics est actif.
- Les proprietes sont limitees a des valeurs techniques de contexte (placement, etape, source).

## Evenements ajoutes

| Event | Quand | Proprietes |
|---|---|---|
| `landing_cta_clicked` | Clic sur CTA principal/secondaire de la landing | `placement`, `cta_type`, `destination`, `source` |
| `test_started` | Demarrage d'un test financier | `test_type`, `source` |
| `test_completed` | Fin d'un test financier (succes/erreur) | `test_type`, `source`, `completion` |
| `signup_step_completed` | Validation d'une etape d'inscription | `step`, `source`, `flow` |
| `pricing_view` | Affichage de la page pricing (et changement mensuel/annuel) | `source`, `billing_cycle` |
| `checkout_click` | Clic sur CTA de checkout | `plan`, `billing_cycle`, `location` |
| `checkout_success` | Retour reussi depuis Stripe | `plan`, `source` |
| `upgrade_modal_open` | Ouverture d'un modal d'upgrade contextuel | `feature`, `source` |
| `feature_locked_click` | Clic sur une fonctionnalite verrouillee / bouton de deblocage | `feature`, `source`, `location` |

## Mapping implementation

- Landing CTA: desactive temporairement (landing en reconstruction)
- Test start/completion:
  - `src/components/LandingDemoWidget.jsx`
  - `src/components/tools/FinancialHealthQuiz.jsx`
- Signup step completion: `src/pages/Register.jsx`
- Pricing funnel:
  - `src/pages/Pricing.jsx` (`pricing_view`, `checkout_click`)
  - `src/components/PricingCard.jsx` (`checkout_click` sur cartes landing)
  - `src/pages/CheckoutSuccess.jsx` (`checkout_success`)
- Upgrade funnel:
  - `src/pages/Dashboard.jsx` (`upgrade_modal_open`, `feature_locked_click`)
  - `src/components/dashboard/DashboardIntro.jsx` (source/metadata des clics verrouilles)
  - `src/components/FeatureGate.jsx` (`feature_locked_click` sur overlays/CTA verrouilles)
- Fonctions centralisees: `src/lib/analytics.js`
