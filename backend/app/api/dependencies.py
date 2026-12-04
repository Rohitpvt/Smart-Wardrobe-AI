"""
API dependencies for authentication and authorization.

After Clerk migration (Step 5), get_current_user verifies Clerk-issued
JWTs via JWKS and maps to local User rows.
"""
import logging
from typing import Annotated

import jwt
from fastapi import Depends, HTTPException, status, Request
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.clerk_jwt import verify_clerk_jwt
from app.core.database import get_db
from app.models import User
from app.services.clerk_user_service import provision_clerk_user

logger = logging.getLogger(__name__)


def _extract_bearer_token(request: Request) -> str:
    """Extract Bearer token from Authorization header."""
    auth_header = request.headers.get("Authorization")
    if not auth_header or not auth_header.startswith("Bearer "):
        logger.warning(f"[AUTH_ERROR] Missing or invalid Authorization header: {auth_header}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return auth_header.split(" ", 1)[1]


async def get_current_user(
    request: Request,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> User:
    """
    Authenticate via Clerk JWT and return the local User object.

    Flow:
    1. Extract Bearer token from Authorization header
    2. Verify JWT signature via Clerk JWKS
    3. Find local user by clerk_user_id (fast path)
    4. If not found, try linking by verified email (migration path)
    5. If still not found, auto-create a local metadata user
    6. Return the User SQLAlchemy object
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )

    token = _extract_bearer_token(request)
    try:
        claims = verify_clerk_jwt(token)
    except jwt.ExpiredSignatureError as e:
        logger.error(f"[JWT_ERROR] ExpiredSignatureError: {e}")
        raise credentials_exception
    except jwt.InvalidTokenError as e:
        logger.error(f"[JWT_ERROR] InvalidTokenError: {e}")
        raise credentials_exception
    except Exception as e:
        logger.error(f"[JWT_ERROR] Unexpected error: {e}")
        raise credentials_exception

    clerk_user_id = claims.get("sub")
    if not clerk_user_id:
        raise credentials_exception

    email = (claims.get("email", "") or "").strip().lower()
    first_name = claims.get("first_name", "") or claims.get("given_name", "") or "User"
    last_name = claims.get("last_name", "") or claims.get("family_name", "") or None
    avatar_url = claims.get("image_url", "") or claims.get("picture", "") or None

    user = await provision_clerk_user(
        db=db,
        clerk_user_id=clerk_user_id,
        email=email,
        first_name=first_name,
        last_name=last_name,
        avatar_url=avatar_url,
    )
    if not user or not user.is_active:
        raise credentials_exception

    return user


async def get_admin_user(current_user: User = Depends(get_current_user)) -> User:
    if not current_user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required",
        )
    return current_user
