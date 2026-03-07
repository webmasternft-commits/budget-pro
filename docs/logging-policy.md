## Politique de logging BudgetPro

Objectif: aucune fuite de donnees financieres brutes ou PII dans les logs applicatifs.

### Autorise

- Identifiants techniques: `user_id`, `request_id`, `period`, `week`
- Metriques agregees: `score_total`, `level_name`, `duration_ms`, `status_code`
- Evenements produit: `badge_slug`, `mission_slug`, `feature_flag`, `source`
- Erreurs techniques: `error_code`, `message` (sans payload metier)

### Interdit

- Montants bruts: revenus, depenses, epargne, dette, categories de depenses
- Donnees personnelles: email, nom, prenom, token JWT, secret
- Payload complet LLM (prompt/reponse brute)
- Payload decode des tokens de partage

### Exemples conformes

```js
console.info('[SCORE_MODULE]', JSON.stringify({
  user_id: userId,
  period: '2026-03',
  score_total: 72,
  level_name: 'Strategist'
}));
```

```js
console.warn('[COACH]', JSON.stringify({
  user_id: userId,
  reason: 'fallback',
  error: 'timeout'
}));
```

### Exemples non conformes

```js
console.log('score input', { income: 3200, expenses: 2700, savings_balance: 1000 });
```

```js
console.log('user', { email: 'max@example.com', firstName: 'Max' });
```

### Commandes d'audit

```bash
rg -n "console\.(log|info|warn|error)" backend/src
rg -n "logger\.(info|warn|error|debug)" backend/src
rg -n "income|expenses|savings|debt|salary|balance|amount|montant|revenu|depense|epargne|email|llm_input" backend/src
```

### Etat actuel (modules release)

- `scoreController`: conforme (log uniquement score agrege + niveau)
- `coachService`: conforme (fallback log sans donnees financieres brutes)
- `shareController`: aucun log de payload partage
- `streak/gamification`: pas de log de montants

### Actions correctives recommandees hors scope release modules

- `backend/src/lib/emailService.js` loggue des emails en clair (masquer ou supprimer).
- Generaliser un helper `safeLog()` pour filtrer automatiquement les champs sensibles.
