"""
Shared season and category normalization utilities.
Canonical DB values:
- Categories: "TOPWEAR", "BOTTOMWEAR", "FOOTWEAR", "OUTERWEAR", "ACCESSORY"
- Seasons: "SPRING", "SUMMER", "AUTUMN", "WINTER", "ALL_SEASON"
"""

from datetime import datetime, timezone
from typing import Any, List, Optional, Sequence, Set


_MONTH_TO_SEASON = {
    12: "WINTER", 1: "WINTER", 2: "WINTER",
    3: "SPRING", 4: "SPRING", 5: "SPRING",
    6: "SUMMER", 7: "SUMMER", 8: "SUMMER",
    9: "AUTUMN", 10: "AUTUMN", 11: "AUTUMN",
}

_CATEGORY_ALIASES = {
    "top": "TOPWEAR",
    "tops": "TOPWEAR",
    "topwear": "TOPWEAR",
    "shirt": "TOPWEAR",
    "shirts": "TOPWEAR",
    "t-shirt": "TOPWEAR",
    "t-shirts": "TOPWEAR",
    "tshirt": "TOPWEAR",
    "tshirts": "TOPWEAR",
    "blouse": "TOPWEAR",
    "sweater": "TOPWEAR",
    "hoodie": "TOPWEAR",
    "bottom": "BOTTOMWEAR",
    "bottoms": "BOTTOMWEAR",
    "bottomwear": "BOTTOMWEAR",
    "pant": "BOTTOMWEAR",
    "pants": "BOTTOMWEAR",
    "trouser": "BOTTOMWEAR",
    "trousers": "BOTTOMWEAR",
    "jean": "BOTTOMWEAR",
    "jeans": "BOTTOMWEAR",
    "shorts": "BOTTOMWEAR",
    "skirt": "BOTTOMWEAR",
    "footwear": "FOOTWEAR",
    "shoe": "FOOTWEAR",
    "shoes": "FOOTWEAR",
    "sneaker": "FOOTWEAR",
    "sneakers": "FOOTWEAR",
    "boot": "FOOTWEAR",
    "boots": "FOOTWEAR",
    "sandal": "FOOTWEAR",
    "sandals": "FOOTWEAR",
    "outerwear": "OUTERWEAR",
    "jacket": "OUTERWEAR",
    "jackets": "OUTERWEAR",
    "coat": "OUTERWEAR",
    "coats": "OUTERWEAR",
    "blazer": "OUTERWEAR",
    "blazers": "OUTERWEAR",
    "accessory": "ACCESSORY",
    "accessories": "ACCESSORY",
    "bag": "ACCESSORY",
    "hat": "ACCESSORY",
    "belt": "ACCESSORY",
}

_SEASON_ALIASES = {
    "spring": "SPRING",
    "summer": "SUMMER",
    "autumn": "AUTUMN",
    "fall": "AUTUMN",
    "winter": "WINTER",
    "all": "ALL_SEASON",
    "all season": "ALL_SEASON",
    "all_season": "ALL_SEASON",
    "all-season": "ALL_SEASON",
    "all seasons": "ALL_SEASON",
}


def get_current_season(dt: Optional[datetime] = None) -> str:
    """Return canonical uppercase season for the given datetime (or current UTC time)."""
    target = dt or datetime.now(timezone.utc)
    return _MONTH_TO_SEASON[target.month]


def normalize_category(cat: Optional[str]) -> str:
    """Normalize a category string to canonical DB uppercase value."""
    if not cat:
        return ""
    cleaned = cat.strip().lower()
    if cleaned in _CATEGORY_ALIASES:
        return _CATEGORY_ALIASES[cleaned]
    return cat.strip().upper()


def normalize_season(season: Optional[str]) -> str:
    """Normalize a season string to canonical DB uppercase value."""
    if not season:
        return ""
    cleaned = season.strip().lower()
    if cleaned in _SEASON_ALIASES:
        return _SEASON_ALIASES[cleaned]
    return season.strip().upper()


def weather_to_target_seasons(weather: Any) -> Set[str]:
    """Derive target canonical season set from a WeatherContext-like object."""
    target_seasons: Set[str] = {"ALL_SEASON"}
    if (
        weather is not None
        and getattr(weather, "weather_used", False)
        and getattr(weather, "temperature_celsius", None) is not None
    ):
        temp = weather.temperature_celsius
        if temp > 25.0:
            target_seasons.add("SUMMER")
        elif temp < 15.0:
            target_seasons.update({"WINTER", "AUTUMN"})
        else:
            target_seasons.update({"SPRING", "AUTUMN"})
    else:
        target_seasons.update({"SUMMER", "WINTER", "SPRING", "AUTUMN"})
    return target_seasons


def filter_season(items: Sequence[Any], target_seasons: Set[str]) -> List[Any]:
    """Filter items whose season is unset or normalizes into target_seasons."""
    return [
        i for i in items
        if not getattr(i, "season", None) or normalize_season(i.season) in target_seasons
    ]
