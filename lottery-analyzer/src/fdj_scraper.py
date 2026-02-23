"""
Récupère les liens ZIP des archives FDJ depuis les pages historiques.
Rate-limit et timeouts pour éviter la surcharge du serveur.
"""
import re
import time
from datetime import datetime
from typing import Optional
from urllib.parse import urljoin

import requests
from bs4 import BeautifulSoup

from .games import GameSpec, get_game

USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
)
REQUEST_TIMEOUT = 30
RATE_LIMIT_SLEEP = 1.0  # secondes entre requêtes


def _parse_period(text: str) -> Optional[tuple[datetime, datetime]]:
    """
    Parse une chaîne de période FDJ du type :
    "De novembre 2019 à février 2026", "De février 2020 à février 2026", etc.
    Retourne (date_debut, date_fin) ou None si parsing impossible.
    """
    mois_fr = {
        "janvier": 1, "février": 2, "fevrier": 2, "mars": 3, "avril": 4,
        "mai": 5, "juin": 6, "juillet": 7, "août": 8, "aout": 8,
        "septembre": 9, "octobre": 10, "novembre": 11, "décembre": 12,
        "decembre": 12,
    }
    # Pattern: De X mois YYYY à Z mois YYYY
    pattern = r"de\s+(\w+)\s+(\d{4})\s+à\s+(\w+)\s+(\d{4})"
    match = re.search(pattern, text, re.IGNORECASE)
    if not match:
        return None
    m1, y1, m2, y2 = match.groups()
    m1 = m1.lower().strip()
    m2 = m2.lower().strip()
    try:
        month1 = mois_fr.get(m1)
        month2 = mois_fr.get(m2)
        if month1 is None or month2 is None:
            return None
        d1 = datetime(int(y1), month1, 1)
        d2 = datetime(int(y2), month2, 28)  # approximatif pour la fin du mois
        return (d1, d2)
    except (ValueError, KeyError):
        return None


def _period_covers(period: tuple[datetime, datetime], start: datetime, end: datetime) -> bool:
    """Vérifie si la période du ZIP couvre [start, end] demandée."""
    zip_start, zip_end = period
    return zip_start <= start and zip_end >= end


def _period_overlap(period: tuple[datetime, datetime], start: datetime, end: datetime) -> bool:
    """Vérifie s'il y a un chevauchement entre la période ZIP et [start, end]."""
    zip_start, zip_end = period
    return zip_start <= end and zip_end >= start


def fetch_historic_page(url: str) -> str:
    """GET la page HTML avec User-Agent et timeout."""
    time.sleep(RATE_LIMIT_SLEEP)
    resp = requests.get(
        url,
        headers={"User-Agent": USER_AGENT},
        timeout=REQUEST_TIMEOUT,
    )
    resp.raise_for_status()
    return resp.text


def parse_zip_links(html: str, base_url: str = "https://www.fdj.fr") -> list[tuple[str, str]]:
    """
    Parse le HTML et extrait les liens ZIP (sto.api.fdj.fr) avec le texte de période.
    Retourne [(url_zip, texte_periode), ...]
    """
    soup = BeautifulSoup(html, "html.parser")
    results = []
    for a in soup.find_all("a", href=True):
        href = a.get("href", "")
        if "sto.api.fdj.fr" in href and (".zip" in href.lower() or "documentations" in href):
            # Certains liens ne finissent pas par .zip mais téléchargent un ZIP
            full_url = href if href.startswith("http") else urljoin(base_url, href)
            text = a.get_text(strip=True)
            # Le texte contient souvent "De X à Y Télécharger - zip"
            period_text = text
            results.append((full_url, period_text))
    return results


def select_best_zip(
    links: list[tuple[str, str]],
    start: datetime,
    end: datetime,
    section_keyword: str = "",
) -> Optional[str]:
    """
    Sélectionne le meilleur lien ZIP couvrant la période [start, end].
    Préfère un ZIP qui couvre entièrement la période.
    Pour Loto, exclut Super/Grand Loto via section_keyword.
    """
    full_cover: list[tuple[str, int]] = []  # (url, zip_span)
    overlaps: list[tuple[str, int]] = []  # (url, overlap_days)

    for url, text in links:
        if section_keyword:
            if "super" in text.lower() or "grand" in text.lower():
                continue
        period = _parse_period(text)
        if not period:
            continue
        if _period_covers(period, start, end):
            zip_span = (period[1] - period[0]).days
            full_cover.append((url, zip_span))
        elif _period_overlap(period, start, end):
            overlap_start = max(period[0], start)
            overlap_end = min(period[1], end)
            overlap_days = (overlap_end - overlap_start).days
            overlaps.append((url, overlap_days))

    if full_cover:
        best = max(full_cover, key=lambda x: x[1])
        return best[0]
    if overlaps:
        best = max(overlaps, key=lambda x: x[1])
        return best[0]
    return None


def download_zip(url: str) -> bytes:
    """Télécharge le fichier ZIP et retourne les octets."""
    time.sleep(RATE_LIMIT_SLEEP)
    resp = requests.get(
        url,
        headers={"User-Agent": USER_AGENT},
        timeout=REQUEST_TIMEOUT,
        stream=True,
    )
    resp.raise_for_status()
    return resp.content


def get_zip_for_period(
    game_id: str,
    start: datetime,
    end: datetime,
) -> bytes:
    """
    Pipeline complet : fetch page -> parse links -> select best -> download.
    Retourne le contenu binaire du ZIP.
    """
    game = get_game(game_id)
    if not game:
        raise ValueError(f"Jeu inconnu: {game_id}")

    html = fetch_historic_page(game.historic_page_url)
    links = parse_zip_links(html)

    if not links:
        raise ValueError(f"Aucun lien ZIP trouvé sur la page {game.historic_page_url}")

    best_url = select_best_zip(links, start, end, game.link_section_keyword)
    if not best_url:
        raise ValueError(
            f"Aucun fichier ZIP ne couvre la période {start.date()} à {end.date()}"
        )

    return download_zip(best_url)
