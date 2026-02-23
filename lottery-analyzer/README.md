# Analyse des tirages FDJ

⚠️ **Jeu de hasard - Analyse éducative - Aucune prédiction.**

Application Python d’analyse des tirages FDJ (LOTO, EuroMillions, EuroDreams). Elle récupère les archives officielles, les normalise et affiche des statistiques descriptives.

**Cette application ne génère aucune combinaison à jouer, ne recommande pas de numéros et ne prétend pas augmenter les chances de gain.** Les tirages sont des jeux de hasard et chaque tirage est indépendant.

## Fonctionnalités

- **3 jeux supportés** : LOTO, EuroMillions, EuroDreams
- **Téléchargement automatique** des archives ZIP depuis les pages historiques FDJ
- **Filtrage par période** (par défaut : année 2025)
- **Interface Streamlit** avec statistiques, graphiques et export CSV

## Installation

```bash
cd lottery-analyzer
pip install -r requirements.txt
```

## Lancement

```bash
streamlit run app.py
```

## Structure du projet

```
lottery-analyzer/
├── app.py                 # Application Streamlit
├── requirements.txt
├── src/
│   ├── games.py           # Spécifications des jeux (GameSpec, URLs FDJ)
│   ├── fdj_scraper.py     # Récupération page + parsing liens ZIP
│   ├── zip_loader.py      # Extraction ZIP + chargement données
│   ├── normalizer.py      # Détection schéma + mapping colonnes
│   ├── validator.py       # Validation des tirages
│   ├── analyzer.py        # Analyses statistiques
│   └── charts.py          # Graphiques
├── data/                  # Répertoire (vide par défaut)
└── tests/
    ├── test_validator.py
    ├── test_normalizer.py
    └── test_analyzer.py
```

## Spécifications des jeux

| Jeu        | Numéros principaux | Bonus          |
|------------|--------------------|----------------|
| LOTO       | 5 numéros (1-49)   | Chance (1-10)  |
| EuroMillions | 5 numéros (1-50) | 2 étoiles (1-12) |
| EuroDreams  | 6 numéros (1-40)  | Dream (1-5)    |

## Utilisation

1. **Sidebar** : choisir le jeu, la période (début/fin), puis cliquer sur « Mettre à jour les données ».
2. **CSV local** : activer « Utiliser un CSV local » pour charger vos propres fichiers (format compatible FDJ).
3. **Statistiques** : fréquences, top/bottom 10, comparaison à l’uniforme, test du chi².
4. **Export** : télécharger les statistiques en CSV.

## Tests

```bash
pytest tests/ -v
```

## Avertissement

**Les loteries sont des jeux de hasard.** Les fréquences observées ne permettent aucune prédiction. Cette application a une finalité éducative et statistique uniquement.
