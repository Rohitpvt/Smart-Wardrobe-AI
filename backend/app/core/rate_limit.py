import jwt
from slowapi import Limiter
from slowapi.util import get_remote_address
from fastapi import Request

from app.core.clerk_jwt import verify_clerk_jwt


def get_user_identity(request: Request) -> str:
    auth_header = request.headers.get("Authorization")
    if auth_header and auth_header.startswith("Bearer "):
        token = auth_header.split(" ", 1)[1]
        try:
            payload = verify_clerk_jwt(token)
            user_id = payload.get("sub")
            if user_id:
                return str(user_id)
        except (jwt.PyJWTError, ValueError):
            pass
    return get_remote_address(request)


limiter = Limiter(key_func=get_user_identity)
