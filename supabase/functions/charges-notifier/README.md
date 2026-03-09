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

## Variables d'environnement

- `RESEND_API_KEY` (optionnel, pour email)
- `REMINDER_FROM_EMAIL` (optionnel, ex `BudgetPro <no-reply@budgetpro.fr>`)
- `PUSH_WEBHOOK_URL` (optionnel, pour push via webhook interne)

## Deploy

```bash
supabase functions deploy charges-notifier
```

Puis configurer dans le backend:

- `SUPABASE_CHARGES_NOTIFIER_URL` (URL publique de la function)
- `SUPABASE_SERVICE_ROLE_KEY` (ou `SUPABASE_ANON_KEY`)
