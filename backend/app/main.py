"""
Smart Wardrobe AI — Backend Application Entry Point.

FastAPI application with CORS, health check, and structured logging.
"""

import logging
import os
import socket
from logging.handlers import RotatingFileHandler

# --- Environment Fix: Force IPv4 ---
# The local testing environment has a broken IPv6 route (blackholing) that causes asyncpg and pip to time out.
orig_getaddrinfo = socket.getaddrinfo
def getaddrinfo_ipv4_only(host, port, family=0, type=0, proto=0, flags=0):
    if family == 0 or family == socket.AF_UNSPEC:
        family = socket.AF_INET
    return orig_getaddrinfo(host, port, family, type, proto, flags)
socket.getaddrinfo = getaddrinfo_ipv4_only

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from starlette.middleware.base import BaseHTTPMiddleware
from fastapi import Request, Response
import time
import urllib.parse


# --- Logging Setup (TRD §16: Python logging, rotating file handler, JSON) ---

def setup_logging() -> None:
    """Configure application logging per TRD requirements."""
    log_dir = "logs"
    os.makedirs(log_dir, exist_ok=True)

    formatter = logging.Formatter(
        '{"time": "%(asctime)s", "level": "%(levelname)s", '
        '"module": "%(module)s", "message": "%(message)s"}'
    )

    # File handler — rotating, 10 MB, retain 5
    file_handler = RotatingFileHandler(
        os.path.join(log_dir, "app.log"),
        maxBytes=10 * 1024 * 1024,
        backupCount=5,
        encoding="utf-8",
    )
    file_handler.setFormatter(formatter)
    file_handler.setLevel(logging.INFO)

    # Console handler
    console_handler = logging.StreamHandler()
    console_handler.setFormatter(formatter)
    console_handler.setLevel(logging.INFO)

    # Root logger
    root_logger = logging.getLogger()
    root_logger.setLevel(logging.INFO)
    root_logger.addHandler(file_handler)
    root_logger.addHandler(console_handler)


setup_logging()
logger = logging.getLogger(__name__)


# --- FastAPI Application ---

from slowapi.errors import RateLimitExceeded
from app.core.rate_limit import limiter
from fastapi.responses import JSONResponse

async def custom_rate_limit_exceeded_handler(request: Request, exc: RateLimitExceeded):
    return JSONResponse(
        status_code=429,
        content={"detail": "AI request temporarily limited. Please try again shortly."}
    )

app = FastAPI(
    title=settings.PROJECT_NAME,
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, custom_rate_limit_exceeded_handler)

# --- CORS Middleware ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in settings.FRONTEND_URLS.split(",")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Security Headers Middleware ---
class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["X-Frame-Options"] = "DENY"
        # Only add HSTS if in production and running over HTTPS
        if settings.ENVIRONMENT == "production" and request.url.scheme == "https":
            response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains; preload"
        return response

app.add_middleware(SecurityHeadersMiddleware)

# --- Sanitized Logging Middleware ---
class SanitizedLoggingMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        start_time = time.time()
        
        # Redact query string
        parsed_query = urllib.parse.parse_qs(request.url.query)
        if "media_token" in parsed_query:
            parsed_query["media_token"] = ["[REDACTED_TOKEN]"]
        
        sanitized_query = urllib.parse.urlencode(parsed_query, doseq=True)
        sanitized_path = request.url.path
        if sanitized_query:
            sanitized_path = f"{sanitized_path}?{sanitized_query}"
        
        try:
            response = await call_next(request)
            duration_ms = round((time.time() - start_time) * 1000, 2)
            
            # Safe log fields only
            logger.info(
                f"method={request.method} "
                f"sanitized_path={sanitized_path} "
                f"status_code={response.status_code} "
                f"duration_ms={duration_ms}"
            )
            return response
        except Exception as e:
            duration_ms = round((time.time() - start_time) * 1000, 2)
            logger.error(
                f"method={request.method} "
                f"sanitized_path={sanitized_path} "
                f"status_code=500 "
                f"duration_ms={duration_ms} "
                f"error={type(e).__name__}"
            )
            # Re-raise the exception so FastAPI's exception handler can process it
            # (which returns 500 without leaking stack traces in prod)
            raise e

app.add_middleware(SanitizedLoggingMiddleware)


from app import models
from app.api.endpoints import auth, users, wardrobe, uploads, dashboard, recommendations, chat, intelligence, style_memory, daily_stylist, predictive_stylist, shopping_intelligence, wear_tracking, ai_usage, admin_ai_usage, user_ai_keys, webhooks

# --- Routers ---
app.include_router(webhooks.router, prefix=f"{settings.API_PREFIX}", tags=["Webhooks"])
app.include_router(auth.router, prefix=f"{settings.API_PREFIX}/auth", tags=["Auth"])
app.include_router(users.router, prefix=f"{settings.API_PREFIX}/users", tags=["Users"])
app.include_router(wardrobe.router, prefix=f"{settings.API_PREFIX}/wardrobe", tags=["Wardrobe"])
app.include_router(uploads.router, prefix=f"{settings.API_PREFIX}/uploads", tags=["Uploads"])
app.include_router(dashboard.router, prefix=f"{settings.API_PREFIX}/dashboard", tags=["Dashboard"])
app.include_router(recommendations.router, prefix=f"{settings.API_PREFIX}")
app.include_router(chat.router, prefix=f"{settings.API_PREFIX}")
app.include_router(intelligence.router, prefix=f"{settings.API_PREFIX}/intelligence", tags=["Intelligence"])
app.include_router(style_memory.router, prefix=f"{settings.API_PREFIX}", tags=["Style Memory"])
app.include_router(daily_stylist.router, prefix=f"{settings.API_PREFIX}", tags=["Daily Stylist"])
app.include_router(predictive_stylist.router, prefix=f"{settings.API_PREFIX}", tags=["Predictive Stylist"])
app.include_router(shopping_intelligence.router, prefix=f"{settings.API_PREFIX}", tags=["Shopping Intelligence"])
app.include_router(wear_tracking.router, prefix=f"{settings.API_PREFIX}", tags=["Wear Tracking"])
app.include_router(ai_usage.router, prefix=f"{settings.API_PREFIX}")
app.include_router(admin_ai_usage.router, prefix=f"{settings.API_PREFIX}/admin/ai-usage", tags=["Admin AI Usage"])
app.include_router(user_ai_keys.router, prefix=f"{settings.API_PREFIX}")

# --- Health Check ---

@app.get("/health", tags=["Health"])
async def health_check():
    """Health check endpoint to verify the backend is running."""
    return {
        "success": True,
        "data": {
            "status": "healthy",
            "project": settings.PROJECT_NAME,
            "version": "1.0.0",
        },
    }


logger.info("Smart Wardrobe AI backend initialized successfully.")
