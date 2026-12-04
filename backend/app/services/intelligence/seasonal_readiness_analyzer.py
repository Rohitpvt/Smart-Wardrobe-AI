import uuid
from typing import Dict, Any, List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.models.clothing_item import ClothingItem
from app.services.season_utils import get_current_season, normalize_category, normalize_season

class SeasonalReadinessAnalyzer:
    """
    Analyzes wardrobe coverage for current or upcoming seasons.
    """
    
    # Simple configurable rules mapped to canonical uppercase seasons and categories
    SEASON_REQUIREMENTS = {
        "SUMMER": {"TOPWEAR": 5, "BOTTOMWEAR": 3, "FOOTWEAR": 1},
        "WINTER": {"TOPWEAR": 3, "OUTERWEAR": 2, "BOTTOMWEAR": 3},
        "SPRING": {"TOPWEAR": 4, "BOTTOMWEAR": 3, "OUTERWEAR": 1},
        "AUTUMN": {"TOPWEAR": 4, "OUTERWEAR": 1, "BOTTOMWEAR": 3}
    }

    async def analyze(self, session: AsyncSession, user_id: uuid.UUID) -> Dict[str, Any]:
        query = select(ClothingItem).where(ClothingItem.user_id == user_id)
        result = await session.execute(query)
        items = result.scalars().all()

        if not items:
            return self._empty_state()

        current_season = get_current_season()
        season_reqs = self.SEASON_REQUIREMENTS.get(current_season, {})

        # Count items that match the current season (or have no season set / all-season)
        season_items = [
            i for i in items
            if not i.season or normalize_season(i.season) in (current_season, "ALL_SEASON")
        ]
        
        counts = {}
        for item in season_items:
            cat = normalize_category(item.category)
            counts[cat] = counts.get(cat, 0) + 1

        missing = []
        purchases = []
        score_accumulator = 0
        total_reqs = len(season_reqs)
        display_season = current_season.title()

        for cat, required_qty in season_reqs.items():
            actual = counts.get(cat, 0)
            display_cat = cat.title()
            if actual < required_qty:
                missing.append(f"{required_qty - actual} more {display_cat}(s)")
                purchases.append(f"Essential {display_season} {display_cat}")
                score_accumulator += (actual / required_qty)
            else:
                score_accumulator += 1

        readiness_score = int((score_accumulator / total_reqs) * 100) if total_reqs > 0 else 100

        return {
            "season": display_season,
            "readiness_score": min(100, readiness_score),
            "missing_items": missing,
            "recommended_purchases": purchases
        }

    def _empty_state(self) -> Dict[str, Any]:
        return {
            "season": get_current_season().title(),
            "readiness_score": 0,
            "missing_items": ["All essential seasonal items"],
            "recommended_purchases": ["Core basics for the current season"]
        }

seasonal_readiness_analyzer = SeasonalReadinessAnalyzer()
