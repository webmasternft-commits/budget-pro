"""Tests du module normalizer."""
import pandas as pd
import pytest

from src.normalizer import detect_schema, normalize
from src.games import get_game


def test_detect_schema_loto():
    """Détection schéma LOTO avec colonnes FDJ typiques."""
    df = pd.DataFrame({
        "date_de_tirage": ["01/01/2025"],
        "boule_1": [1], "boule_2": [2], "boule_3": [3], "boule_4": [4], "boule_5": [5],
        "numero_chance": [7],
    })
    game = get_game("loto")
    m = detect_schema(df, game)
    assert "date" in m
    assert m.get("n1") == "boule_1"
    assert m.get("bonus1") == "numero_chance"


def test_detect_schema_alternative_names():
    """Noms alternatifs : num_1, chance."""
    df = pd.DataFrame({
        "date": ["2025-01-01"],
        "num_1": [1], "num_2": [2], "num_3": [3], "num_4": [4], "num_5": [5],
        "chance": [3],
    })
    game = get_game("loto")
    m = detect_schema(df, game)
    assert "date" in m
    assert "n1" in m


def test_normalize_valid():
    """Normalisation complète."""
    df = pd.DataFrame({
        "date_de_tirage": ["01/01/2025", "04/01/2025"],
        "boule_1": [1, 10], "boule_2": [2, 20], "boule_3": [3, 30],
        "boule_4": [4, 40], "boule_5": [5, 49],
        "numero_chance": [1, 5],
    })
    out = normalize(df, "loto")
    assert list(out.columns) == ["date", "n1", "n2", "n3", "n4", "n5", "bonus1"]
    assert len(out) == 2


def test_normalize_missing_cols_raises():
    """Schéma incomplet lève ValueError."""
    df = pd.DataFrame({"date": ["2025-01-01"], "x": [1]})
    with pytest.raises(ValueError, match="Schéma non détectable"):
        normalize(df, "loto")
