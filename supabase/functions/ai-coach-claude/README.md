# ai-coach-claude

Edge Function Supabase pour appeler Anthropic (Claude Sonnet) sans exposer la cle API au frontend.

## Endpoint

- `POST /functions/v1/ai-coach-claude`

## Auth

Envoyer `Authorization: Bearer <secret>`.
Le secret est verifie contre:
- `COACH_FUNCTION_SECRET` (prioritaire)
- ou `SUPABASE_SERVICE_ROLE_KEY`

## Payload

```json
{
  "mode": "chat",
  "model": "claude-sonnet-4-20250514",
  "systemPrompt": "....",
  "userContext": "{ ... }",
  "userMessage": "Est-ce que mes provisions sont suffisantes ?"
}
```

`mode: "report"` utilise `userContext` comme prompt principal pour le rendu JSON du rapport coach.

## Variables d'environnement

- `ANTHROPIC_API_KEY` (obligatoire)
- `COACH_FUNCTION_SECRET` (recommande)

## Deploy

```bash
supabase functions deploy ai-coach-claude
```
