"""
Ouvre un fichier ZIP, détecte le fichier de données et le charge en DataFrame.
"""
import io
import zipfile
from pathlib import Path

import pandas as pd


def _infer_separator(first_lines: str) -> str:
    """Déduit le séparateur (; ou , ou tab) depuis les premières lignes."""
    for sep in [";", ",", "\t"]:
        if first_lines.count(sep) >= 2:
            return sep
    return ";"


def load_from_zip(zip_bytes: bytes) -> pd.DataFrame:
    """
    Extrait le premier fichier exploitable du ZIP et le charge en DataFrame.
    Supporte CSV, CSV avec séparateur variable.
    Retourne le DataFrame brut (colonnes telles quelles).
    """
    with zipfile.ZipFile(io.BytesIO(zip_bytes), "r") as zf:
        names = zf.namelist()
        if not names:
            raise ValueError("ZIP vide")

        # Ignorer __MACOSX et dossiers invisibles
        file_names = [
            n for n in names
            if not n.startswith("__") and not n.startswith(".")
        ]
        # Prendre le nom de fichier réel (peut être dans un sous-dossier)
        def leaf_name(n):
            return n.split("/")[-1] if "/" in n else n
        # Priorité : csv, txt, puis xlsx
        best_file = None
        best_ext = None
        for name in sorted(file_names):
            leaf = leaf_name(name)
            ext = Path(leaf).suffix.lower()
            if ext in (".csv", ".txt"):
                best_file = name
                best_ext = ext
                break
            if ext in (".xlsx", ".xls") and best_ext not in (".csv", ".txt"):
                best_file = name
                best_ext = ext

        if not best_file:
            best_file = file_names[0] if file_names else names[0]
            best_ext = Path(leaf_name(best_file)).suffix.lower()

        with zf.open(best_file) as f:
            content = f.read()

        if isinstance(content, bytes):
            content = content.decode("utf-8", errors="replace")

        if best_ext in (".csv", ".txt"):
            first_lines = content[:2000]
            sep = _infer_separator(first_lines)
            return pd.read_csv(io.StringIO(content), sep=sep, encoding="utf-8", on_bad_lines="skip")

        if best_ext in (".xlsx", ".xls"):
            with zf.open(best_file) as xf:
                return pd.read_excel(io.BytesIO(xf.read()), sheet_name=0)

        # Dernier recours: CSV
        first_lines = content[:2000]
        sep = _infer_separator(first_lines)
        return pd.read_csv(io.StringIO(content), sep=sep, encoding="utf-8", on_bad_lines="skip")
