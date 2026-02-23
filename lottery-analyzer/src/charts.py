"""
Graphiques pour l'interface Streamlit.
Bar charts des fréquences - matplotlib ou altair.
"""
import pandas as pd

# Préférer Altair si disponible (plus joli dans Streamlit)
try:
    import altair as alt
    HAS_ALTAIR = True
except ImportError:
    HAS_ALTAIR = False

import matplotlib.pyplot as plt
import matplotlib
matplotlib.use("Agg")


def _ensure_french_locale():
    """Configure matplotlib pour le français si besoin."""
    try:
        plt.rcParams["font.family"] = "sans-serif"
    except Exception:
        pass


def chart_freq_matplotlib(freq_df: pd.DataFrame, title: str) -> object:
    """Bar chart avec matplotlib."""
    _ensure_french_locale()
    fig, ax = plt.subplots(figsize=(10, 5))
    ax.bar(freq_df["number"].astype(str), freq_df["count"], color="steelblue", alpha=0.8)
    ax.axhline(y=freq_df["expected"].iloc[0], color="red", linestyle="--", label="Attendu (uniforme)")
    ax.set_xlabel("Numéro")
    ax.set_ylabel("Fréquence observée")
    ax.set_title(title)
    ax.legend()
    plt.xticks(rotation=45)
    plt.tight_layout()
    return fig


def chart_freq_altair(freq_df: pd.DataFrame, title: str) -> object:
    """Bar chart avec Altair."""
    if not HAS_ALTAIR or freq_df.empty:
        return chart_freq_matplotlib(freq_df, title)

    expected_val = freq_df["expected"].iloc[0] if len(freq_df) > 0 else 0
    freq_df = freq_df.copy()
    freq_df["number_str"] = freq_df["number"].astype(str)

    base = alt.Chart(freq_df).mark_bar(color="steelblue", opacity=0.8).encode(
        x=alt.X("number_str:N", title="Numéro", sort=alt.EncodingSortField("number")),
        y=alt.Y("count:Q", title="Fréquence observée"),
    )

    rule = alt.Chart(pd.DataFrame({"y": [expected_val]})).mark_rule(
        color="red", strokeDash=[5, 5]
    ).encode(y="y:Q")

    chart = (base + rule).properties(
        title=title,
        width=600,
        height=300,
    )
    return chart


def chart_freq(freq_df: pd.DataFrame, title: str) -> object:
    """Retourne un graphique (Altair ou matplotlib)."""
    if freq_df.empty:
        fig, ax = plt.subplots(figsize=(6, 3))
        ax.text(0.5, 0.5, "Aucune donnée", ha="center", va="center", fontsize=14)
        return fig
    if HAS_ALTAIR:
        return chart_freq_altair(freq_df, title)
    return chart_freq_matplotlib(freq_df, title)
