from fastapi import APIRouter, HTTPException, Request, status

from app.core.rate_limit import limiter
from app.schemas import Token, UserRead

router = APIRouter()


@router.post("/register", response_model=UserRead, status_code=status.HTTP_201_CREATED)
@limiter.limit("3/minute")
async def register(request: Request):
    raise HTTPException(status_code=410, detail="Custom registration is disabled. Please use Clerk sign-up.")


@router.get("/check-email")
async def check_email(email: str):
    raise HTTPException(status_code=410, detail="Custom email check is disabled. Please use Clerk.")


@router.post("/login", response_model=Token)
@limiter.limit("10/minute")
async def login(request: Request):
    raise HTTPException(status_code=410, detail="Custom login is disabled. Please use Clerk sign-in.")


@router.post("/refresh", response_model=Token)
async def refresh_token():
    raise HTTPException(status_code=410, detail="Custom refresh is disabled. Clerk handles sessions.")


@router.post("/logout")
async def logout():
    raise HTTPException(status_code=410, detail="Custom logout is disabled. Please use Clerk sign-out.")


@router.post("/google/register-start")
async def google_register_start():
    raise HTTPException(status_code=410, detail="Custom Google Auth is disabled. Please use Clerk.")


@router.get("/google/pending-registration")
async def get_google_pending_registration():
    raise HTTPException(status_code=410, detail="Custom Google Auth is disabled. Please use Clerk.")


@router.post("/google/register-cancel")
async def google_register_cancel():
    raise HTTPException(status_code=410, detail="Custom Google Auth is disabled. Please use Clerk.")


@router.post("/google/register-complete")
async def google_register_complete():
    raise HTTPException(status_code=410, detail="Custom Google Auth is disabled. Please use Clerk.")


@router.post("/google/login")
async def google_login():
    raise HTTPException(status_code=410, detail="Custom Google Auth is disabled. Please use Clerk.")


@router.post("/google/link")
async def google_link():
    raise HTTPException(status_code=410, detail="Custom Google Auth is disabled. Please use Clerk.")


@router.get("/providers")
async def get_providers():
    return {
        "providers": ["local", "google"]
    }


@router.get("/google/debug/latest-error")
async def get_google_latest_error():
    raise HTTPException(status_code=410, detail="Custom Google Auth is disabled. Please use Clerk.")
