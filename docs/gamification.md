# Gamification BudgetPro

## Badges (15)

1. premier-mois-positif - cashflow > 0 pour la premiere fois
2. cashflow-fort - cashflow_rate >= 0.20
3. epargne-1000 - savings_balance >= 1000
4. epargne-3-mois - savings_months >= 3
5. epargne-6-mois - savings_months >= 6
6. dette-saine - debt_ratio < 0.15 avec dette > 0
7. zero-dette - dette a 0 alors qu'elle etait > 0 avant
8. budget-stable - stabilite depenses elevee sur la duree
9. progression-5 - +5 points de score vs mois precedent
10. progression-15 - +15 points de score vs mois precedent
11. gap-reduit - potentiel de savings mensuel en baisse vs mois precedent
12. premiere-mission - au moins 1 mission completee
13. streak-4-missions - 4 semaines consecutives avec >= 1 mission completee
14. niveau-strategist - level_number >= 4
15. niveau-master - level_number === 6

## Missions hebdomadaires (8 types)

- reduce-category
- no-spend-day
- review-subscriptions
- save-fixed-amount
- check-score
- set-budget-goal
- reduce-debt-payment
- track-3-days

Le generateur cree 3 missions / semaine: toujours 1 mission d'engagement + 1-2 missions financieres selon score/gap/dette.

## Calcul streak

- Source: missions `status = completed`, groupees par `week`
- `current_weeks`: nombre de semaines consecutives depuis la plus recente
- `longest_weeks`: meilleur record
- `is_at_risk`: streak > 0, semaine courante non completee, et jour >= jeudi
- Paliers: 4, 8, 12, 26, 52

## Ajouter un badge

1. Ajouter definition dans `backend/src/lib/gamification/badgeCatalog.js`
2. Ajouter regle dans `backend/src/lib/gamification/badgeEngine.js`
3. Lancer le seed idempotent: `npm run seed:badges`

## Ajouter un type de mission

1. Ajouter template dans `backend/src/lib/gamification/missionGenerator.js`
2. Ajouter logique de progression dans `backend/src/lib/gamification/gamificationService.js`
3. Si besoin, brancher l'action UI dans `frontend/src/components/GamificationPanel.jsx`
