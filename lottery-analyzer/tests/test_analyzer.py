"""Tests du module analyzer."""
import pandas as pd
import pytest

from src.analyzer import analyze, compute_frequencies


def test_analyze_empty():
    """Analyse d'un DataFrame vide."""
    df = pd.DataFrame()
    r = analyze(df, "loto")
    assert r.n_draws == 0


def test_analyze_basic():
    """Analyse avec données."""
    df = pd.DataFrame({
        "date": pd.to_datetime(["2025-01-01", "2025-01-04"]),
        "n1": [1, 1], "n2": [2, 2], "n3": [3, 3], "n4": [4, 4], "n5": [5, 5],
        "bonus1": [1, 2],
    })
    r = analyze(df, "loto")
    assert r.n_draws == 2
    assert len(r.main_freq) == 49
    assert len(r.top10_main) == 10
    assert len(r.bottom10_main) == 10


def test_compute_frequencies():
    """Fréquences et ratio vs uniforme."""
    df = pd.DataFrame({
        "n1": [1, 1, 1], "n2": [2, 2, 6], "n3": [3, 7, 8],
        "n4": [4, 9, 10], "n5": [5, 11, 12],
    })
    freq = compute_frequencies(df, ["n1", "n2", "n3", "n4", "n5"], 1, 49)
    row1 = freq[freq["number"] == 1].iloc[0]
    assert row1["count"] == 3
    # expected = n_draws * n_per_draw / plage = 3 * 5 / 49
    assert row1["expected"] == 15 / 49
    assert row1["ratio"] > 1
