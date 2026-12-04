from typing import Dict, List, Set

from app.services.season_utils import normalize_category


class WardrobeGapRules:
    """
    Configuration layer for Wardrobe Gap Analysis.
    Defines baseline expectations for a healthy wardrobe.
    """
    
    # Required categories for a complete wardrobe baseline (canonical uppercase)
    ESSENTIAL_CATEGORIES = {
        "TOPWEAR",
        "BOTTOMWEAR",
        "FOOTWEAR",
        "OUTERWEAR",
    }

    # Minimum threshold of items per category to be considered "covered"
    CATEGORY_THRESHOLDS: Dict[str, int] = {
        "TOPWEAR": 5,
        "BOTTOMWEAR": 3,
        "FOOTWEAR": 2,
        "OUTERWEAR": 1,
    }

    # Ideal diversity: how many unique clothing_types per category
    DIVERSITY_THRESHOLDS: Dict[str, int] = {
        "TOPWEAR": 3,       # e.g., t-shirt, shirt, sweater
        "BOTTOMWEAR": 2,    # e.g., jeans, trousers
        "FOOTWEAR": 2,      # e.g., sneakers, formal
        "OUTERWEAR": 1,
    }

    # Expected coverage per season
    SEASONAL_EXPECTATIONS = {
        "summer": ["TOPWEAR", "BOTTOMWEAR", "FOOTWEAR"],
        "winter": ["TOPWEAR", "BOTTOMWEAR", "OUTERWEAR", "FOOTWEAR"],
        "spring/fall": ["TOPWEAR", "BOTTOMWEAR", "OUTERWEAR", "FOOTWEAR"],
    }

    @classmethod
    def analyze_gaps(cls, category_counts: Dict[str, int]) -> List[str]:
        normalized_counts: Dict[str, int] = {}
        for k, v in category_counts.items():
            norm_k = normalize_category(k)
            normalized_counts[norm_k] = normalized_counts.get(norm_k, 0) + v

        gaps = []
        for cat in cls.ESSENTIAL_CATEGORIES:
            count = normalized_counts.get(cat, 0)
            if count == 0:
                gaps.append(f"Missing essential category: {cat.title()}")
            elif count < cls.CATEGORY_THRESHOLDS.get(cat, 1):
                gaps.append(f"Low inventory in {cat.title()} ({count}/{cls.CATEGORY_THRESHOLDS.get(cat)})")
        return gaps

    @classmethod
    def analyze_diversity(cls, type_diversity: Dict[str, Set[str]]) -> List[str]:
        normalized_div: Dict[str, Set[str]] = {}
        for k, v in type_diversity.items():
            norm_k = normalize_category(k)
            normalized_div.setdefault(norm_k, set()).update(v)

        weaknesses = []
        for cat, expected in cls.DIVERSITY_THRESHOLDS.items():
            actual = len(normalized_div.get(cat, set()))
            if actual < expected:
                weaknesses.append(f"Low diversity in {cat.title()} types. Try adding different styles.")
        return weaknesses
