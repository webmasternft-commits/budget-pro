# Tiger Coach IA

## Architecture

Flux principal:

1. Lecture des donnees score/gap/streak/missions.
2. Sanitisation en `CoachLLMInput` (ratios, pourcentages, categories, montants arrondis).
3. Hash de l'input pour cache 24h.
4. Cache hit -> retour immediat.
5. Sinon, tentative LLM (si `AI_COACH_ENABLED=true`) avec validation JSON stricte.
6. En cas d'erreur/violation -> fallback rules-based.
7. Persistance dans `coach_reports`.

## Perimetre autorise / interdit

- Autorise: budget quotidien, reduction depenses, epargne de precaution, remboursement dettes, habitudes de consommation.
- Interdit: investissement, trading, crypto, placements, recommandations de produits financiers.

Un scan post-generation bloque les sorties interdites et force le fallback.

## Fallback rules-based

Le fallback produit toujours:

- `summary`, `why_this_score`, `financial_gap`, `next_level`, `streak_nudge`
- `top_actions` (3 actions)
- `plan_14_days` (exactement 14 jours)
- `mission_boost`
- `tiger_line`

Le fallback est utilise si:

- LLM desactive (`AI_COACH_ENABLED=false`)
- timeout/API LLM en erreur
- JSON invalide ou hors-schema
- violation des regles de securite contenu

## Provider LLM

Configurable via:

- `COACH_LLM_API_KEY`
- `COACH_LLM_MODEL`
- `COACH_LLM_PROVIDER` (`openai` ou `anthropic`)

## Prompt system

Defini dans `backend/src/lib/coach/policy.js` avec regles absolues.

## Sequence simplifiee

`POST /api/coach/generate` -> `CoachService.generateReport()` -> (`cache` | `llm` | `fallback`) -> `coach_reports` -> response.

`POST /api/demo/coach` -> `CoachService.generateDemoReport()` -> meme logique avec limite par IP.
