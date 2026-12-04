"""
Clerk JWT verification using JWKS.
"""
from jwt import PyJWKClient
import jwt

from app.core.config import settings

# Cache the JWKS client to avoid re-fetching on every request
_jwks_client: PyJWKClient | None = None


def _get_jwks_client() -> PyJWKClient:
    """Lazily create and cache the PyJWKClient for Clerk JWKS verification."""
    global _jwks_client
    if _jwks_client is None:
        jwks_url = settings.CLERK_JWKS_URL
        if not jwks_url:
            raise ValueError("CLERK_JWKS_URL not configured")
        _jwks_client = PyJWKClient(jwks_url, cache_keys=True)
    return _jwks_client


def verify_clerk_jwt(token: str) -> dict:
    """Verify a Clerk-issued JWT using the JWKS endpoint.

    Raises jwt.InvalidTokenError or ValueError on failure.
    """
    client = _get_jwks_client()
    signing_key = client.get_signing_key_from_jwt(token)
    return jwt.decode(
        token,
        signing_key.key,
        algorithms=["RS256"],
        issuer=settings.CLERK_ISSUER or None,
        options={"verify_aud": False},
        leeway=10,  # Allow 10s clock skew to prevent 'not yet valid (iat)' errors
    )
