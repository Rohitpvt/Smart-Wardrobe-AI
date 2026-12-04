import pytest
from httpx import AsyncClient

from app.core.config import settings


@pytest.mark.asyncio
async def test_register_rate_limit(client: AsyncClient):
    # Register limit is 3/minute (returns 410 Gone while under limit)
    for _ in range(3):
        resp = await client.post(
            f"{settings.API_PREFIX}/auth/register",
            json={
                "email": "rate_reg@example.com",
                "password": "securepassword123",
                "first_name": "Test",
                "last_name": "User",
            },
        )
        assert resp.status_code == 410

    # 4th should be 429
    resp = await client.post(
        f"{settings.API_PREFIX}/auth/register",
        json={
            "email": "rate_reg_4@example.com",
            "password": "securepassword123",
            "first_name": "Test",
            "last_name": "User",
        },
    )
    assert resp.status_code == 429


@pytest.mark.asyncio
async def test_login_rate_limit(client: AsyncClient):
    # Login limit is 10/minute (returns 410 Gone while under limit)
    for _ in range(10):
        resp = await client.post(
            f"{settings.API_PREFIX}/auth/login",
            json={"email": "rate_login@example.com", "password": "securepassword123"},
        )
        assert resp.status_code == 410

    # 11th should be 429
    resp = await client.post(
        f"{settings.API_PREFIX}/auth/login",
        json={"email": "rate_login@example.com", "password": "securepassword123"},
    )
    assert resp.status_code == 429
