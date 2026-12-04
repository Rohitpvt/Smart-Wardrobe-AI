import pytest
from httpx import AsyncClient

from app.core.config import settings
from tests.api.test_wardrobe import _register_and_login


@pytest.mark.asyncio
async def test_legacy_auth_endpoints_disabled(client: AsyncClient):
    """Legacy custom auth endpoints should return 410 Gone after Clerk migration."""
    reg_resp = await client.post(
        f"{settings.API_PREFIX}/auth/register",
        json={"email": "a@example.com", "password": "securepassword123", "first_name": "A", "last_name": "B"},
    )
    assert reg_resp.status_code == 410

    login_resp = await client.post(
        f"{settings.API_PREFIX}/auth/login",
        json={"email": "a@example.com", "password": "securepassword123"},
    )
    assert login_resp.status_code == 410

    refresh_resp = await client.post(f"{settings.API_PREFIX}/auth/refresh")
    assert refresh_resp.status_code == 410

    logout_resp = await client.post(f"{settings.API_PREFIX}/auth/logout")
    assert logout_resp.status_code == 410


@pytest.mark.asyncio
async def test_update_profile(client: AsyncClient):
    token = await _register_and_login(client)

    update_response = await client.put(
        f"{settings.API_PREFIX}/users/profile",
        headers={"Authorization": f"Bearer {token}"},
        json={"first_name": "New", "city": "NewCity"},
    )
    assert update_response.status_code == 200
    data = update_response.json()
    assert data["first_name"] == "New"
    assert data["last_name"] == "User"  # unchanged
    assert data["city"] == "NewCity"
