"""
Spécifications des jeux FDJ supportés.
Aucune prédiction, aucune combinaison à jouer - analyse éducative uniquement.
"""
from dataclasses import dataclass
from typing import List, Tuple


@dataclass
class GameSpec:
    """Spécification d'un jeu de tirage FDJ."""

    id: str
    name: str
    historic_page_url: str
    num_count: int
    num_min: int
    num_max: int
    bonus_count: int
    bonus_min: int
    bonus_max: int
    # Section HTML à cibler pour filtrer les liens (Loto vs Super Loto vs Grand Loto)
    link_section_keyword: str = ""

    @property
    def main_cols(self) -> List[str]:
        """Colonnes des numéros principaux."""
        return [f"n{i}" for i in range(1, self.num_count + 1)]

    @property
    def bonus_cols(self) -> List[str]:
        """Colonnes des numéros bonus."""
        return [f"bonus{i}" for i in range(1, self.bonus_count + 1)]

    @property
    def all_num_cols(self) -> List[str]:
        """Toutes les colonnes de numéros."""
        return self.main_cols + self.bonus_cols


# URLs des pages historiques FDJ (liens ZIP scrapés dynamiquement)
GAMES: dict[str, GameSpec] = {
    "loto": GameSpec(
        id="loto",
        name="LOTO",
        historic_page_url="https://www.fdj.fr/jeux-de-tirage/loto/historique",
        num_count=5,
        num_min=1,
        num_max=49,
        bonus_count=1,
        bonus_min=1,
        bonus_max=10,
        link_section_keyword="Historique Loto",  # Pour filtrer vs Super/Grand Loto
    ),
    "euromillions": GameSpec(
        id="euromillions",
        name="EuroMillions",
        historic_page_url="https://www.fdj.fr/jeux-de-tirage/euromillions-my-million/historique",
        num_count=5,
        num_min=1,
        num_max=50,
        bonus_count=2,
        bonus_min=1,
        bonus_max=12,
        link_section_keyword="",
    ),
    "eurodreams": GameSpec(
        id="eurodreams",
        name="EuroDreams",
        historic_page_url="https://www.fdj.fr/jeux-de-tirage/eurodreams/historique",
        num_count=6,
        num_min=1,
        num_max=40,
        bonus_count=1,
        bonus_min=1,
        bonus_max=5,
        link_section_keyword="",
    ),
}


def get_game(game_id: str) -> GameSpec | None:
    """Retourne la spéculation du jeu ou None."""
    return GAMES.get(game_id.lower())
