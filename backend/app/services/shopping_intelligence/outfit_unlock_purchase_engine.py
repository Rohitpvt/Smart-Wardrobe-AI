from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
import uuid
from typing import Dict, Any

from app.models.clothing_item import ClothingItem
from app.services.season_utils import normalize_category

class OutfitUnlockPurchaseEngine:
    """
    Calculates +X outfits using deterministic outfit combinatorics.
    """
    
    async def get_outfit_unlocks(self, session: AsyncSession, user_id: uuid.UUID, potential_item: Dict[str, Any]) -> int:
        query = select(ClothingItem.category, func.count(ClothingItem.id)).where(
            ClothingItem.user_id == user_id
        ).group_by(ClothingItem.category)
        
        result = await session.execute(query)
        counts: Dict[str, int] = {}
        for row in result.all():
            cat = normalize_category(row[0])
            counts[cat] = counts.get(cat, 0) + row[1]

        tops = counts.get("TOPWEAR", 0)
        bottoms = counts.get("BOTTOMWEAR", 0)
        shoes = counts.get("FOOTWEAR", 0)
        outerwear = counts.get("OUTERWEAR", 0)

        category = normalize_category(potential_item.get("category", ""))

        # Calculate how many combinations are added by adding 1 item to this category
        if category == "TOPWEAR":
            return max(1, bottoms) * max(1, shoes) * max(1, outerwear)
        elif category == "BOTTOMWEAR":
            return max(1, tops) * max(1, shoes) * max(1, outerwear)
        elif category == "FOOTWEAR":
            return max(1, tops) * max(1, bottoms) * max(1, outerwear)
        elif category == "OUTERWEAR":
            return max(1, tops) * max(1, bottoms) * max(1, shoes)
            
        return 0

outfit_unlock_purchase_engine = OutfitUnlockPurchaseEngine()
