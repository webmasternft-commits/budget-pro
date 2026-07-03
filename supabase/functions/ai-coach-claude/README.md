# ai-coach-claude

Edge Function Supabase pour appeler Anthropic (Claude Sonnet) sans exposer la cle API au frontend.

## Endpoint

- `POST /functions/v1/ai-coach-claude`

## Auth

Envoyer `Authorization: Bearer <secret>`.
Le secret est verifie contre `COACH_FUNCTION_SECRET` (obligatoire — la fonction refuse
tout appel si la variable n'est pas configurée). Ne jamais utiliser la clé service-role
comme secret applicatif.

## Payload

```json
{
  "mode": "chat",
  "model": "claude-sonnet-5",
  "systemPrompt": "....",
  "userContext": "{ ... }",
  "userMessage": "Est-ce que mes provisions sont suffisantes ?"
}
```

`mode: "report"` utilise `userContext` comme prompt principal pour le rendu JSON du rapport coach.
`model` est limité à une allowlist (`claude-sonnet-5`, `claude-haiku-4-5`) ; toute autre valeur retombe sur le modèle par défaut.

## Variables d'environnement

- `ANTHROPIC_API_KEY` (obligatoire)
- `COACH_FUNCTION_SECRET` (obligatoire)

## Deploy

```bash
supabase functions deploy ai-coach-claude
```
