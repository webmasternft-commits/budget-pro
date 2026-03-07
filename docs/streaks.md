# Systeme de Streaks (Retention)

## Vue d'ensemble

BudgetPro gere desormais deux streaks complementaires :

- Daily streak : maintenu quand l'utilisateur enregistre une activite budget du jour.
- Weekly streak : maintenu quand au moins une mission est completee dans la semaine.

Les deux etats sont persistes dans `user_streaks` pour eviter les recalculs couteux, avec un fallback de validation weekly depuis `user_missions`.

## Strategie timezone

Ordre de resolution :

1. timezone deja stocke dans `user_streaks.timezone`
2. timezone transmise par le front (`X-Timezone` ou body des endpoints streaks)
3. fallback `Europe/Paris`

Toutes les comparaisons de jour/semaine sont calculees dans le fuseau utilisateur.

## Milestones

- Daily : 3, 7, 14, 30, 60, 90, 180, 365 jours
- Weekly : 4, 8, 12, 26, 52 semaines

Un milestone est signale uniquement quand le compteur franchit exactement un palier.

## Badges streak

Ajoutes au catalogue :

- `streak-3-jours`, `streak-7-jours`, `streak-14-jours`, `streak-30-jours`, `streak-90-jours`, `streak-365-jours`
- `weekly-streak-4`, `weekly-streak-12`

Le badge legacy `streak-4-missions` est consolide vers `weekly-streak-4`.

## Integrations

- Sauvegarde budget (`POST /api/budgets/:month/:year`) -> side-effect `markDaily`.
- Completion mission (`POST /api/missions/progress`) -> side-effect `markWeekly`.
- Mascotte Tigre : priorite aux signaux de streak (`*_milestone`, `*_at_risk`) avec alias legacy conserves.

## Sequence simplifiee

`Budget modifie` -> `markDaily` -> `evaluateBadges` -> `EmotionResolver` (Tigre)

`Mission completee` -> `markWeekly` -> `evaluateBadges` -> `EmotionResolver` (Tigre)
