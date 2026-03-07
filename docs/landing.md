# Landing Conversion + Demo + Share

## Parcours produit

1. Hero conversion (test gratuit sans inscription).
2. Widget demo (`#demo-widget`) -> score + gap + mini-mission.
3. Gate progressive vers `/signup?from=demo&action=...`.
4. Post-signup best-effort onboarding (`runDemoOnboarding`).
5. Share stateless via token signe HMAC (expiration 7 jours).

## Demo

- Endpoint score: `POST /api/demo/score`
- Endpoint coach: `POST /api/demo/coach`
- Endpoint share: `POST /api/demo/share`
- Etat uniquement en memoire React (pas de persistance locale).

## Gate inscription

Actions supportees:

- `save`, `history`, `coach`, `missions`, `badges`, `streak`

Format:

- `/signup?from=demo&action=coach`

## Partage stateless

- Generation auth: `POST /api/share/generate`
- Generation demo: `POST /api/demo/share` (alias backend `/api/share/demo`)
- Resolution publique: `GET /api/share/resolve/:token`
- OG image: `GET /api/share/og`

Token:

- format `{payload_base64url}.{signature_base64url}`
- signature: `HMAC-SHA256`
- expiration: 7 jours
- aucune PII dans le payload

## SEO hooks

- `SEOHead` supporte `canonicalPath` pour canonicaliser les pages share vers `/`.
- Landing injecte `WebApplication` + `FAQPage` en JSON-LD.
- `robots.txt` bloque deja `/api/*`.
- `sitemap.xml` inclut la landing en priorite `1.0` et n'inclut pas les pages share.

## Variables d'environnement

- `SHARE_TOKEN_SECRET` (min 32 caracteres)
