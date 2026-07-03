# charges-notifier

Edge Function Supabase pour envoyer les rappels d'echeances fiscales `J-15` et `J-3`.

## Payload attendu

```json
{
  "reminders": [
    {
      "scheduleId": "uuid",
      "userId": "uuid",
      "email": "user@example.com",
      "firstName": "Alex",
      "type": "urssaf",
      "label": "URSSAF 2026-04",
      "amountEstimated": 540.0,
      "dueDate": "2026-04-30T09:00:00.000Z",
      "daysRemaining": 15
    }
  ]
}
```

## Auth

Envoyer `Authorization: Bearer <secret>`.
Le secret est verifie contre `NOTIFIER_FUNCTION_SECRET` (obligatoire — la fonction refuse
tout appel si la variable n'est pas configurée).

## Variables d'environnement

- `NOTIFIER_FUNCTION_SECRET` (obligatoire, secret partagé avec le backend)
- `RESEND_API_KEY` (optionnel, pour email)
- `REMINDER_FROM_EMAIL` (optionnel, ex `BudgetPro <no-reply@budgetpro.fr>`)
- `PUSH_WEBHOOK_URL` (optionnel, pour push via webhook interne)

## Deploy

```bash
supabase functions deploy charges-notifier
```

Puis configurer dans le backend:

- `SUPABASE_CHARGES_NOTIFIER_URL` (URL publique de la function)
- `NOTIFIER_FUNCTION_SECRET` (le même secret que la function)
