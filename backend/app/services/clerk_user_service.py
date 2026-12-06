"""
Shared Clerk user provisioning (find, migrate by email, or auto-create).
"""
import logging
from typing import Any

import httpx
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from app.core.config import settings
from app.models import User

logger = logging.getLogger(__name__)


async def _fetch_clerk_user_profile(clerk_user_id: str) -> dict[str, Any] | None:
    """Fetch user email/name/avatar from Clerk Backend API when JWT claims omit them."""
    if not settings.CLERK_SECRET_KEY or not clerk_user_id:
        return None
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            resp = await client.get(
                f"https://api.clerk.com/v1/users/{clerk_user_id}",
                headers={"Authorization": f"Bearer {settings.CLERK_SECRET_KEY}"},
            )
            if resp.status_code != 200:
                return None
            data = resp.json()
    except Exception as exc:
        logger.warning(f"[CLERK_API] Failed to fetch user {clerk_user_id}: {exc}")
        return None

    primary_id = data.get("primary_email_address_id")
    email = ""
    for addr in data.get("email_addresses") or []:
        if addr.get("id") == primary_id and addr.get("email_address"):
            email = addr["email_address"]
            break
    if not email and data.get("email_addresses"):
        email = (data["email_addresses"][0] or {}).get("email_address", "")

    return {
        "email": (email or "").strip().lower(),
        "first_name": (data.get("first_name") or "").strip(),
        "last_name": (data.get("last_name") or "").strip() or None,
        "avatar_url": (data.get("image_url") or "").strip() or None,
    }


async def provision_clerk_user(
    db: AsyncSession,
    clerk_user_id: str,
    email: str,
    first_name: str,
    last_name: str | None,
    avatar_url: str | None,
) -> User | None:
    """Find an existing Clerk user, link an existing user by email, or create a new local user."""
    clean_email = (email or "").strip().lower()

    # Fast path: find by clerk_user_id
    result = await db.execute(
        select(User).where(User.clerk_user_id == clerk_user_id)
    )
    user = result.scalar_one_or_none()
    if user:
        # Backfill placeholder email / generic name if Clerk JWT omitted them
        if user.email.endswith("@clerk.placeholder") or (user.first_name == "User" and not clean_email):
            profile = await _fetch_clerk_user_profile(clerk_user_id)
            if profile:
                updated = False
                if user.email.endswith("@clerk.placeholder") and profile["email"]:
                    dup = await db.execute(select(User).where(User.email == profile["email"]))
                    if not dup.scalar_one_or_none():
                        user.email = profile["email"]
                        user.email_verified = True
                        updated = True
                if user.first_name == "User" and profile["first_name"]:
                    user.first_name = profile["first_name"]
                    updated = True
                if not user.last_name and profile["last_name"]:
                    user.last_name = profile["last_name"]
                    updated = True
                if not user.avatar_url and profile["avatar_url"]:
                    user.avatar_url = profile["avatar_url"]
                    updated = True
                if updated:
                    db.add(user)
                    await db.commit()
                    await db.refresh(user)
        return user

    # If JWT claims omitted email, hydrate from Clerk Backend API before linking/creating
    if not clean_email:
        profile = await _fetch_clerk_user_profile(clerk_user_id)
        if profile:
            clean_email = profile["email"] or clean_email
            if (not first_name or first_name == "User") and profile["first_name"]:
                first_name = profile["first_name"]
            if not last_name and profile["last_name"]:
                last_name = profile["last_name"]
            if not avatar_url and profile["avatar_url"]:
                avatar_url = profile["avatar_url"]

    # Migration path: link existing user by verified email
    if clean_email:
        result = await db.execute(select(User).where(User.email == clean_email))
        existing_user = result.scalar_one_or_none()
        if existing_user:
            existing_user.clerk_user_id = clerk_user_id
            existing_user.auth_provider = "clerk"
            existing_user.email_verified = True
            db.add(existing_user)
            await db.commit()
            await db.refresh(existing_user)
            logger.info(f"[CLERK_MIGRATION] Linked existing user {existing_user.id} to Clerk ID")
            return existing_user

    # Auto-create: new user from Clerk claims/profile
    new_user = User(
        email=clean_email or f"{clerk_user_id}@clerk.placeholder",
        clerk_user_id=clerk_user_id,
        auth_provider="clerk",
        email_verified=bool(clean_email),
        first_name=first_name or "User",
        last_name=last_name or None,
        avatar_url=avatar_url or None,
        onboarding_completed=False,
        is_active=True,
    )
    db.add(new_user)
    try:
        await db.commit()
        await db.refresh(new_user)
        logger.info(f"[CLERK_MIGRATION] Created new local user {new_user.id} for Clerk ID")
    except Exception:
        await db.rollback()
        return None

    return new_user
