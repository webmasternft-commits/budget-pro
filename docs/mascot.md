# Système Mascotte TIGRE

## Niveaux (score -> niveau)

| level_number | level_name | score | description visuelle |
|---|---|---:|---|
| 1 | survivor | 0-25 | Tigre chétif, tient bon |
| 2 | spender | 26-40 | Tigre joueur, un peu imprudent |
| 3 | saver | 41-60 | Tigre attentif, commence à grandir |
| 4 | strategist | 61-75 | Tigre musclé, regard confiant |
| 5 | sage | 76-90 | Tigre majestueux, posture noble |
| 6 | master | 91-100 | Tigre royal, aura dorée |

## Emotions

| key | contexte | description visuelle |
|---|---|---|
| proud | succès générique | Tigre torse bombé, sourire fier |
| coach | panel coach IA | Tigre avec lunettes/tableau |
| alert | dépassement budget | Tigre inquiet, panneau danger |
| happy | amélioration épargne | Tigre joyeux |
| focused | page analyse | Tigre concentré |
| celebrate | mission/badge | Tigre festif, confettis |
| investor | insight long terme | Tigre pensif + courbe croissance |
| bill_paid | facture payée | Tigre soulagé |
| tax_ouch | taxes détectées | Tigre grimaçant |
| coffee | session freelance | Tigre décontracté, café |
| motivation | streak en danger | Tigre motivateur |
| boss | milestone streak | Tigre dominant, couronne |

## Convention de nommage

- Racine: `frontend/public/mascots/tiger/`
- Fallback global: `default.webp`
- Niveaux: `survivor`, `spender`, `saver`, `strategist`, `sage`, `master`
- Format fichier: `{emotion}.webp`

Exemple:

- `frontend/public/mascots/tiger/sage/proud.webp`
- `frontend/public/mascots/tiger/master/boss.webp`

## Procédure d'ajout d'un asset

1. Déposer `{emotion}.webp` dans `frontend/public/mascots/tiger/{level}/`
2. Format: WebP, 512x512, fond transparent
3. Aucun import JS requis: le registry utilise des chemins statiques

## Vérification fallback

1. Lancer le frontend en dev.
2. Afficher un `TigerMascot` avec `level` et `emotion`.
3. Si l'asset exact manque, fallback attendu:
   - `{level}/proud.webp`
   - puis `default.webp`
   - puis emoji `🐯` en dernier recours.
