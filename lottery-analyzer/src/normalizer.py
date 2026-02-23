"""
Détecteur de schéma et mappage vers le schéma normalisé.
Colonnes cibles : date, n1..n5 (ou n6), bonus1 (bonus2 si EuroMillions).
"""
import re
from datetime import datetime
from typing import Optional

import pandas as pd

from .games import GameSpec, get_game


# Patterns pour détecter les colonnes de date (FDJ utilise différents formats)
DATE_PATTERNS = [
    r"date",
    r"jour",
    r"tirage",
    r"draw",
    r"date_de_tirage",
    r"date_tirage",
]

# Patterns pour numéros principaux
NUM_PATTERNS = [
    (r"numero_(\d)", 1),
    (r"num_(\d)", 1),
    (r"boule_(\d)", 1),
    (r"n(\d)", 1),
    (r"boules?[\s_]*(\d)", 1),
    (r"b(\d)", 1),
]

# Patterns pour bonus (chance, étoiles, dream)
BONUS_PATTERNS = [
    (r"numero_chance", 1),
    (r"chance", 1),
    (r"n_chance", 1),
    (r"numero_chance_(\d)", 1),
    (r"etoile[s]?[\s_]*(\d)", 1),
    (r"star[s]?[\s_]*(\d)", 1),
    (r"dream", 1),
    (r"numero_dream", 1),
    (r"n_dream", 1),
    (r"complementaire", 1),
    (r"bonus", 1),
]


def _normalize_col_name(col: str) -> str:
    """Normalise un nom de colonne pour le matching."""
    s = str(col).lower().strip()
    s = re.sub(r"[\s\-]+", "_", s)
    s = re.sub(r"[éèêë]", "e", s)
    s = re.sub(r"[àâä]", "a", s)
    return s


def _match_date(col: str) -> bool:
    n = _normalize_col_name(col)
    return any(re.search(p, n) for p in DATE_PATTERNS)


def _match_num(col: str) -> Optional[int]:
    n = _normalize_col_name(col)
    for pattern, group in NUM_PATTERNS:
        m = re.search(pattern, n)
        if m:
            try:
                if m.lastindex and m.lastindex >= group:
                    return int(m.group(group))
                return 1
            except (IndexError, ValueError):
                return 1
    return None


def _match_bonus(col: str) -> Optional[int]:
    n = _normalize_col_name(col)
    for pattern, group in BONUS_PATTERNS:
        m = re.search(pattern, n)
        if m:
            try:
                if m.groups() and len(m.groups()) >= group:
                    return int(m.group(group))
                return 1
            except (IndexError, ValueError):
                return 1
    return None


def detect_schema(df: pd.DataFrame, game: GameSpec) -> dict[str, str]:
    """
    Inspecte les en-têtes et retourne un mapping {col_cible: col_source}.
    Ex: {"date": "date_de_tirage", "n1": "boule_1", "bonus1": "numero_chance"}
    """
    mapping = {}
    cols = list(df.columns)

    # Date
    for c in cols:
        if _match_date(c) and "date" not in mapping:
            mapping["date"] = c
            break

    # Numéros principaux (ordonnés)
    found_nums: dict[int, str] = {}
    for c in cols:
        idx = _match_num(c)
        if idx is not None and 1 <= idx <= game.num_count:
            found_nums[idx] = c
    for i in range(1, game.num_count + 1):
        if i in found_nums:
            mapping[f"n{i}"] = found_nums[i]

    # Bonus
    found_bonus: dict[int, str] = {}
    for c in cols:
        idx = _match_bonus(c)
        if idx is not None and 1 <= idx <= game.bonus_count:
            found_bonus[idx] = c
    for i in range(1, game.bonus_count + 1):
        if i in found_bonus:
            mapping[f"bonus{i}"] = found_bonus[i]

    return mapping


def normalize(df: pd.DataFrame, game_id: str) -> pd.DataFrame:
    """
    Applique le mapping et retourne un DataFrame normalisé.
    Colonnes : date, n1..nN, bonus1..bonusM
    Lève ValueError si le schéma ne peut pas être détecté.
    """
    game = get_game(game_id)
    if not game:
        raise ValueError(f"Jeu inconnu: {game_id}")

    mapping = detect_schema(df, game)

    required = ["date"] + game.main_cols + game.bonus_cols
    missing = [r for r in required if r not in mapping]
    if missing:
        raise ValueError(
            f"Schéma non détectable. Colonnes requises manquantes: {missing}. "
            f"Colonnes trouvées: {list(df.columns)}"
        )

    out = pd.DataFrame()
    for target, source in mapping.items():
        out[target] = df[source].copy()

    # Parser les dates
    out["date"] = pd.to_datetime(out["date"], errors="coerce")
    out = out.dropna(subset=["date"])
    out["date"] = out["date"].dt.normalize()

    # Convertir numéros en int
    for col in game.main_cols + game.bonus_cols:
        out[col] = pd.to_numeric(out[col], errors="coerce").astype("Int64")

    return out
