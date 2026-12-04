import time
import uuid
import pytest
from sqlalchemy import insert
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import hash_password
from app.models.clothing_item import ClothingItem
from app.models.user import User
from app.services.recommendations.engine import outfit_engine
from app.services.weather.provider import WeatherContext


@pytest.mark.asyncio
async def test_large_wardrobe_performance(db: AsyncSession):
    user = User(
        email=f"test_{uuid.uuid4()}@example.com",
        password_hash=hash_password("test"),
        first_name="Test",
        last_name="User",
    )
    db.add(user)
    await db.flush()
    user_id = user.id

    # Bulk insert 5000 mock items in a single roundtrip within the uncommitted transaction
    items = []
    for i in range(1000):
        items.append({"user_id": user_id, "image_url": "test", "clothing_type": "t-shirt", "name": f"Top {i}", "category": "TOPWEAR", "color": "black", "season": "ALL_SEASON"})
        items.append({"user_id": user_id, "image_url": "test", "clothing_type": "jeans", "name": f"Bot {i}", "category": "BOTTOMWEAR", "color": "black", "season": "ALL_SEASON"})
        items.append({"user_id": user_id, "image_url": "test", "clothing_type": "sneakers", "name": f"Sho {i}", "category": "FOOTWEAR", "color": "black", "season": "ALL_SEASON"})
        items.append({"user_id": user_id, "image_url": "test", "clothing_type": "watch", "name": f"Acc1 {i}", "category": "ACCESSORY", "color": "gold", "season": "ALL_SEASON"})
        items.append({"user_id": user_id, "image_url": "test", "clothing_type": "hat", "name": f"Acc2 {i}", "category": "HEADWEAR", "color": "black", "season": "ALL_SEASON"})

    await db.execute(insert(ClothingItem), items)
    await db.flush()

    weather = WeatherContext(temperature_celsius=20, condition="Sunny", city="Paris", weather_used=True)

    start = time.perf_counter()
    top, bottom, shoe = await outfit_engine.generate_outfit(db, user_id, "CASUAL", weather)
    end = time.perf_counter()

    assert top is not None
    assert bottom is not None
    assert shoe is not None
    assert (end - start) < 10.0

    await db.rollback()
