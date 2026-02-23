"""
Analyse statistique éducative des tirages.
Aucune prédiction - analyse des fréquences observées uniquement.
"""
from dataclasses import dataclass
from typing import Optional

import pandas as pd

from .games import GameSpec, get_game


@dataclass
class FreqStats:
    """Statistiques de fréquence pour un type de numéro."""

    number: int
    count: int
    expected_uniform: float
    ecart: float  # count - expected
    ratio: float  # count / expected


@dataclass
class AnalysisResult:
    """Résultat complet de l'analyse."""

    n_draws: int
    date_min: pd.Timestamp
    date_max: pd.Timestamp
    main_freq: pd.DataFrame  # number, count, expected, ecart, ratio
    bonus_freq: pd.DataFrame
    top10_main: pd.DataFrame
    bottom10_main: pd.DataFrame
    top10_bonus: pd.DataFrame
    bottom10_bonus: pd.DataFrame
    chi2_main: Optional[tuple[float, float]]  # (stat, pvalue)
    chi2_bonus: Optional[tuple[float, float]]


def compute_frequencies(
    df: pd.DataFrame,
    cols: list[str],
    num_min: int,
    num_max: int,
) -> pd.DataFrame:
    """Calcule les fréquences par numéro (principal ou bonus)."""
    all_vals = df[cols].values.flatten()
    all_vals = all_vals[pd.notna(all_vals)]
    all_vals = all_vals.astype(int)

    n_draws = len(df)
    n_per_draw = len(cols)
    total_obs = n_draws * n_per_draw
    num_range = num_max - num_min + 1
    expected = total_obs / num_range

    from collections import Counter
    counts = Counter(all_vals)

    rows = []
    for num in range(num_min, num_max + 1):
        c = counts.get(num, 0)
        ecart = c - expected
        ratio = c / expected if expected > 0 else 0
        rows.append({
            "number": num,
            "count": c,
            "expected": expected,
            "ecart": ecart,
            "ratio": ratio,
        })
    return pd.DataFrame(rows)


def chi2_test(
    df: pd.DataFrame,
    cols: list[str],
    num_min: int,
    num_max: int,
) -> Optional[tuple[float, float]]:
    """
    Test du chi² pour l'uniformité.
    Retourne (statistique, p-value) ou None en cas d'erreur.
    """
    try:
        from scipy.stats import chisquare
    except ImportError:
        return None

    freq_df = compute_frequencies(df, cols, num_min, num_max)
    observed = freq_df["count"].values
    expected = freq_df["expected"].values

    if observed.sum() == 0 or (expected == 0).any():
        return None

    stat, p = chisquare(observed, expected)
    return (float(stat), float(p))


def analyze(df: pd.DataFrame, game_id: str) -> AnalysisResult:
    """
    Analyse complète des tirages pour un jeu.
    Retourne un AnalysisResult avec toutes les statistiques éducatives.
    """
    game = get_game(game_id)
    if not game:
        raise ValueError(f"Jeu inconnu: {game_id}")

    if df.empty:
        return AnalysisResult(
            n_draws=0,
            date_min=pd.NaT,
            date_max=pd.NaT,
            main_freq=pd.DataFrame(),
            bonus_freq=pd.DataFrame(),
            top10_main=pd.DataFrame(),
            bottom10_main=pd.DataFrame(),
            top10_bonus=pd.DataFrame(),
            bottom10_bonus=pd.DataFrame(),
            chi2_main=None,
            chi2_bonus=None,
        )

    main_freq = compute_frequencies(
        df, game.main_cols, game.num_min, game.num_max
    )
    bonus_freq = compute_frequencies(
        df, game.bonus_cols, game.bonus_min, game.bonus_max
    )

    top10_main = main_freq.nlargest(10, "count")
    bottom10_main = main_freq.nsmallest(10, "count")
    top10_bonus = bonus_freq.nlargest(10, "count")
    bottom10_bonus = bonus_freq.nsmallest(10, "count")

    chi2_main = chi2_test(df, game.main_cols, game.num_min, game.num_max)
    chi2_bonus = chi2_test(df, game.bonus_cols, game.bonus_min, game.bonus_max)

    return AnalysisResult(
        n_draws=len(df),
        date_min=df["date"].min(),
        date_max=df["date"].max(),
        main_freq=main_freq,
        bonus_freq=bonus_freq,
        top10_main=top10_main,
        bottom10_main=bottom10_main,
        top10_bonus=top10_bonus,
        bottom10_bonus=bottom10_bonus,
        chi2_main=chi2_main,
        chi2_bonus=chi2_bonus,
    )
