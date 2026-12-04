import pytest
import pytest_asyncio
from typing import AsyncGenerator
from fastapi import Depends, HTTPException, Request, status
from httpx import AsyncClient, ASGITransport
from sqlalchemy import DefaultClause, select, text
from sqlalchemy.dialects.postgresql import JSONB, UUID as PG_UUID
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.ext.compiler import compiles
from sqlalchemy.pool import StaticPool

from app.main import app
from app.core.database import get_db
from app.core.rate_limit import limiter
from app.api.dependencies import get_current_user
from app.models import User
from app.models.base import Base


@compiles(PG_UUID, "sqlite")
def _compile_pg_uuid_sqlite(type_, compiler, **kw):
    return "CHAR(32)"


@compiles(JSONB, "sqlite")
def _compile_jsonb_sqlite(type_, compiler, **kw):
    return "JSON"


# Adapt Postgres-only server_defaults when creating SQLite schema
for _table in Base.metadata.tables.values():
    for _col in _table.columns:
        if _col.server_default is not None:
            _arg = str(_col.server_default.arg)
            if "gen_random_uuid" in _arg:
                _col.server_default = None
            elif "TIMEZONE" in _arg.upper():
                _col.server_default = DefaultClause(text("CURRENT_TIMESTAMP"))


engine = create_async_engine(
    "sqlite+aiosqlite:///:memory:",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = async_sessionmaker(engine, expire_on_commit=False, class_=AsyncSession)


@pytest_asyncio.fixture(scope="function")
async def db() -> AsyncGenerator[AsyncSession, None]:
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    async with TestingSessionLocal() as session:
        yield session
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)


@pytest_asyncio.fixture(scope="function")
async def client(db: AsyncSession) -> AsyncGenerator[AsyncClient, None]:
    async def override_get_db():
        yield db

    async def override_get_current_user(
        request: Request,
        session: AsyncSession = Depends(override_get_db),
    ) -> User:
        auth_header = request.headers.get("Authorization")
        if not auth_header or not auth_header.startswith("Bearer "):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Could not validate credentials",
                headers={"WWW-Authenticate": "Bearer"},
            )
        token = auth_header.split(" ", 1)[1].strip()
        if not token:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Could not validate credentials",
                headers={"WWW-Authenticate": "Bearer"},
            )

        result = await session.execute(select(User).where(User.clerk_user_id == token))
        user = result.scalar_one_or_none()
        if not user:
            user = User(
                email=f"{token}@example.com",
                clerk_user_id=token,
                auth_provider="clerk",
                first_name="Test",
                last_name="User",
                is_active=True,
            )
            session.add(user)
            await session.commit()
            await session.refresh(user)
        return user

    app.dependency_overrides[get_db] = override_get_db
    app.dependency_overrides[get_current_user] = override_get_current_user
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac
    app.dependency_overrides.clear()


@pytest.fixture(autouse=True)
def reset_rate_limiter():
    """Reset the SlowAPI rate limiter state before each test."""
    limiter.reset()


@pytest.fixture(scope="session", autouse=True)
def dispose_test_engine():
    """Dispose the async SQLite engine on session teardown so aiosqlite threads exit cleanly."""
    yield
    import asyncio
    asyncio.run(engine.dispose())
