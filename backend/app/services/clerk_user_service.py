"""
Shared Clerk user provisioning (find, migrate by email, or auto-create).
"""
import logging

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from app.models import User

logger = logging.getLogger(__name__)


async def provision_clerk_user(
    db: AsyncSession,
    clerk_user_id: str,
    email: str,
    first_name: str,
    last_name: str | None,
    avatar_url: str | None,
) -> User | None:
    """Find an existing Clerk user, link an existing user by email, or create a new local user."""
    # Fast path: find by clerk_user_id
    result = await db.execute(
        select(User).where(User.clerk_user_id == clerk_user_id)
    )
    user = result.scalar_one_or_none()
    if user:
        return user

    # Migration path: link existing user by verified email
    clean_email = (email or "").strip().lower()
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

    # Auto-create: new user from Clerk claims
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
