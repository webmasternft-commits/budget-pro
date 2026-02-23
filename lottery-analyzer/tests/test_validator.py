"""Tests du module validator."""
import pandas as pd
import pytest

from src.validator import validate


def test_validate_loto_ok():
    """Tirages LOTO valides."""
    df = pd.DataFrame({
        "date": ["2025-01-01", "2025-01-04"],
        "n1": [1, 10], "n2": [2, 20], "n3": [3, 30], "n4": [4, 40], "n5": [5, 49],
        "bonus1": [1, 5],
    })
    df["date"] = pd.to_datetime(df["date"])
    r = validate(df, "loto")
    assert r.invalid_count == 0
    assert len(r.valid_df) == 2


def test_validate_loto_duplicate_main():
    """Doublon dans les numéros principaux."""
    df = pd.DataFrame({
        "date": ["2025-01-01"],
        "n1": [1], "n2": [1], "n3": [3], "n4": [4], "n5": [5],  # n1=n2
        "bonus1": [1],
    })
    df["date"] = pd.to_datetime(df["date"])
    r = validate(df, "loto")
    assert r.invalid_count == 1


def test_validate_loto_out_of_bounds():
    """Numéro hors bornes."""
    df = pd.DataFrame({
        "date": ["2025-01-01"],
        "n1": [50], "n2": [2], "n3": [3], "n4": [4], "n5": [5],  # n1=50 > 49
        "bonus1": [1],
    })
    df["date"] = pd.to_datetime(df["date"])
    r = validate(df, "loto")
    assert r.invalid_count == 1


def test_validate_euromillions_two_bonus_unique():
    """EuroMillions : les 2 étoiles doivent être différentes."""
    df = pd.DataFrame({
        "date": ["2025-01-01"],
        "n1": [1], "n2": [2], "n3": [3], "n4": [4], "n5": [5],
        "bonus1": [5], "bonus2": [5],  # doublon
    })
    df["date"] = pd.to_datetime(df["date"])
    r = validate(df, "euromillions")
    assert r.invalid_count == 1
