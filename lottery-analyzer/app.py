"""
Application Streamlit - Analyse éducative des tirages FDJ.
⚠️ JEU DE HASARD - ANALYSE ÉDUCATIVE - AUCUNE PRÉDICTION
"""
import io
from datetime import datetime

import pandas as pd
import streamlit as st

from src.fdj_scraper import get_zip_for_period
from src.games import GAMES, get_game
from src.zip_loader import load_from_zip
from src.normalizer import normalize
from src.validator import validate
from src.analyzer import analyze
from src.charts import chart_freq

# =============================================================================
# DISCLAIMER - Toujours visible
# =============================================================================
DISCLAIMER = (
    "⚠️ **Jeu de hasard - Analyse éducative - Aucune prédiction.** "
    "Les statistiques présentées ne permettent pas d’augmenter les chances de gain. "
    "Chaque tirage est indépendant."
)

st.set_page_config(
    page_title="Analyse des tirages FDJ",
    page_icon="📊",
    layout="wide",
)

# Sidebar
st.sidebar.header("Paramètres")

game_choice = st.sidebar.selectbox(
    "Jeu",
    options=list(GAMES.keys()),
    format_func=lambda x: GAMES[x].name,
    key="game",
)

# Période par défaut : 2025
default_start = datetime(2025, 1, 1)
default_end = datetime(2025, 12, 31)
col_a, col_b = st.sidebar.columns(2)
start_date = col_a.date_input("Date début", value=default_start, key="start")
end_date = col_b.date_input("Date fin", value=default_end, key="end")

use_local_csv = st.sidebar.toggle("Utiliser un CSV local à la place", value=False)
uploaded_file = None
if use_local_csv:
    uploaded_file = st.sidebar.file_uploader(
        "Fichier CSV",
        type=["csv", "txt"],
        key="csv_upload",
    )


@st.cache_data(ttl=3600)
def fetch_and_process(game_id: str, start: datetime, end: datetime) -> tuple[pd.DataFrame, int, str]:
    """
    Télécharge le ZIP FDJ, charge, normalise, valide.
    Retourne (df_valid, n_invalid, message).
    """
    try:
        zip_bytes = get_zip_for_period(game_id, start, end)
        raw_df = load_from_zip(zip_bytes)
        norm_df = normalize(raw_df, game_id)
        vr = validate(norm_df, game_id)
        # Filtrer par période demandée
        vr.valid_df["date"] = pd.to_datetime(vr.valid_df["date"])
        mask = (vr.valid_df["date"].dt.date >= start.date()) & (
            vr.valid_df["date"].dt.date <= end.date()
        )
        df_filtered = vr.valid_df[mask].copy()
        return df_filtered, vr.invalid_count, ""
    except Exception as e:
        return pd.DataFrame(), 0, str(e)


def process_local_csv(uploaded_file, game_id: str) -> tuple[pd.DataFrame, int, str]:
    """Charge et traite un CSV local."""
    if uploaded_file is None:
        return pd.DataFrame(), 0, "Veuillez sélectionner un fichier CSV."
    try:
        raw_df = pd.read_csv(uploaded_file, sep=None, engine="python", on_bad_lines="skip")
        norm_df = normalize(raw_df, game_id)
        vr = validate(norm_df, game_id)
        start_d = datetime.combine(start_date, datetime.min.time())
        end_d = datetime.combine(end_date, datetime.min.time())
        mask = (vr.valid_df["date"].dt.date >= start_d.date()) & (
            vr.valid_df["date"].dt.date <= end_d.date()
        )
        df_filtered = vr.valid_df[mask].copy()
        return df_filtered, vr.invalid_count, ""
    except Exception as e:
        return pd.DataFrame(), 0, str(e)


# Bouton mise à jour
if st.sidebar.button("Mettre à jour les données"):
    st.cache_data.clear()
    try:
        st.rerun()
    except AttributeError:
        st.experimental_rerun()

# Chargement des données
game = get_game(game_choice)
start_dt = datetime.combine(start_date, datetime.min.time())
end_dt = datetime.combine(end_date, datetime.min.time())

if use_local_csv:
    df_valid, n_invalid, err = process_local_csv(uploaded_file, game_choice)
    if err and "Veuillez" in err:
        df_valid = pd.DataFrame()
else:
    df_valid, n_invalid, err = fetch_and_process(game_choice, start_dt, end_dt)

# =============================================================================
# Main - Disclaimers et contenu
# =============================================================================
st.markdown("## 📊 Analyse des tirages FDJ")
st.warning(DISCLAIMER)

if err and not use_local_csv:
    st.error(f"Erreur lors du téléchargement : {err}")
elif use_local_csv and err and "Veuillez" not in err:
    # Erreur réelle de traitement du CSV local (format invalide, normalisation...)
    st.error(f"Erreur : {err}")
elif use_local_csv and not uploaded_file:
    st.info("Activez « Utiliser un CSV local » et uploadez un fichier pour analyser vos données.")
else:
    if df_valid.empty:
        st.info("Aucun tirage dans la période sélectionnée ou échec du chargement.")
    else:
        analysis = analyze(df_valid, game_choice)

        # KPIs
        st.subheader("Indicateurs")
        k1, k2, k3, k4 = st.columns(4)
        k1.metric("Tirages", analysis.n_draws)
        k2.metric("Date min", analysis.date_min.strftime("%d/%m/%Y") if pd.notna(analysis.date_min) else "-")
        k3.metric("Date max", analysis.date_max.strftime("%d/%m/%Y") if pd.notna(analysis.date_max) else "-")
        k4.metric("Lignes invalides exclues", n_invalid)

        # Tables triables
        st.subheader("Les plus observés (numéros principaux)")
        top_display = analysis.top10_main[["number", "count", "expected", "ecart", "ratio"]].copy()
        top_display.columns = ["Numéro", "Fréquence", "Attendu (uniforme)", "Écart", "Ratio"]
        st.dataframe(top_display, use_container_width=True)

        st.subheader("Les moins observés (numéros principaux)")
        bot_display = analysis.bottom10_main[["number", "count", "expected", "ecart", "ratio"]].copy()
        bot_display.columns = ["Numéro", "Fréquence", "Attendu (uniforme)", "Écart", "Ratio"]
        st.dataframe(bot_display, use_container_width=True)

        with st.expander("Voir tous les tirages"):
            st.dataframe(df_valid, use_container_width=True)

        # Graphiques
        st.subheader("Fréquences des numéros principaux")
        fig_main = chart_freq(
            analysis.main_freq,
            f"Fréquences - {game.name} (numéros 1-{game.num_max})",
        )
        if hasattr(fig_main, "properties"):
            st.altair_chart(fig_main, use_container_width=True)
        else:
            st.pyplot(fig_main)
            import matplotlib.pyplot as plt
            plt.close(fig_main)

        st.subheader("Fréquences des bonus")
        fig_bonus = chart_freq(
            analysis.bonus_freq,
            f"Fréquences - {game.name} (bonus)",
        )
        if hasattr(fig_bonus, "properties"):
            st.altair_chart(fig_bonus, use_container_width=True)
        else:
            st.pyplot(fig_bonus)
            import matplotlib.pyplot as plt
            plt.close(fig_bonus)

        # Chi²
        if analysis.chi2_main:
            st.subheader("Test du chi² (uniformité)")
            stat, pval = analysis.chi2_main
            st.write(
                f"Numéros principaux : χ² = {stat:.2f}, p-value = {pval:.4f}. "
                "Une p-value élevée suggère que les écarts peuvent survenir par hasard."
            )
        if analysis.chi2_bonus:
            stat, pval = analysis.chi2_bonus
            st.write(f"Bonus : χ² = {stat:.2f}, p-value = {pval:.4f}.")

        # Export CSV
        st.subheader("Exporter les statistiques")
        export_main = analysis.main_freq.copy()
        export_main.columns = ["Numéro", "Fréquence", "Attendu", "Écart", "Ratio"]
        export_bonus = analysis.bonus_freq.copy()
        export_bonus.columns = ["Numéro", "Fréquence", "Attendu", "Écart", "Ratio"]
        buf = io.StringIO()
        export_main.to_csv(buf, index=False)
        csv_data = buf.getvalue()
        st.download_button(
            "Télécharger statistiques CSV (numéros principaux)",
            csv_data,
            file_name=f"stats_{game_choice}_{start_date}_{end_date}.csv",
            mime="text/csv",
        )

        # Bloc "À retenir"
        st.markdown("---")
        st.markdown("### À retenir")
        st.info(
            "**Les tirages sont des jeux de hasard.** Les fréquences observées sont "
            "purement informatiques. Elles ne permettent aucune prédiction. "
            "Chaque tirage est indépendant et équiprobable."
        )
