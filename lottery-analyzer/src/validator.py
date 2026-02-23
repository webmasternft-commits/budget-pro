"""
Validation des tirages : dates, bornes, unicité.
Compte et signale les lignes invalides.
"""
from dataclasses import dataclass
from typing import Optional

import pandas as pd

from .games import GameSpec, get_game


@dataclass
class ValidationResult:
    """Résultat de la validation."""

    valid_df: pd.DataFrame
    invalid_count: int
    invalid_rows: pd.DataFrame
    total_checked: int


def validate(df: pd.DataFrame, game_id: str) -> ValidationResult:
    """
    Valide les tirages et retourne un ValidationResult.
    - dates parsables (déjà fait en normalisation)
    - numéros entiers dans les bornes
    - unicité des numéros principaux par tirage (et bonus si applicable)
    """
    game = get_game(game_id)
    if not game:
        raise ValueError(f"Jeu inconnu: {game_id}")

    invalid_mask = pd.Series(False, index=df.index)

    # 1. Dates valides
    invalid_mask |= df["date"].isna()

    # 2. Numéros principaux dans les bornes
    for col in game.main_cols:
        if col in df.columns:
            invalid_mask |= (df[col].isna()) | (df[col] < game.num_min) | (df[col] > game.num_max)

    # 3. Bonus dans les bornes
    for col in game.bonus_cols:
        if col in df.columns:
            invalid_mask |= (df[col].isna()) | (df[col] < game.bonus_min) | (df[col] > game.bonus_max)

    # 4. Unicité des numéros principaux par ligne
    def check_unique(row):
        vals = [row[c] for c in game.main_cols if c in row.index]
        return len(vals) == len(set(v for v in vals if pd.notna(v)))

    for idx, row in df.iterrows():
        if not check_unique(row):
            invalid_mask[idx] = True

    # 5. Unicité des bonus (étoiles EuroMillions) si 2 bonus
    if game.bonus_count >= 2:
        for idx, row in df.iterrows():
            b1 = row.get("bonus1")
            b2 = row.get("bonus2")
            if pd.notna(b1) and pd.notna(b2) and b1 == b2:
                invalid_mask[idx] = True

    valid_df = df[~invalid_mask].copy()
    invalid_rows = df[invalid_mask]
    invalid_count = invalid_mask.sum()

    return ValidationResult(
        valid_df=valid_df,
        invalid_count=int(invalid_count),
        invalid_rows=invalid_rows,
        total_checked=len(df),
    )
