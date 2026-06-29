# Phase 14: Controlled Production Deployment Runbook and Dry Run Report

**Date:** 2026-06-29
**Status:** `BLOCKED`

## Overview
This runbook establishes the strict security and configuration gates for the initial production deployment of Smart Wardrobe AI. While the codebase is fully hardened and tested, the deployment is currently blocked pending final target infrastructure provisioning and environment variable configuration.

---

## Deployment Target Summary
**Status: Missing/Pending**
The following infrastructure targets must be explicitly confirmed before proceeding:
- **Frontend Hosting Platform:** [Pending]
- **Backend Hosting Platform:** [Pending]
- **Production PostgreSQL Provider:** [Pending]
- **Redis/Upstash Provider:** [Pending] (If rate-limiting enabled)
- **Production Domain:** [Pending]
- **Backend API Domain:** [Pending]
- **Clerk Production Application Domain Setup:** [Pending]
- **Deployment Scope:** Preview/Staging vs. Real Production

## Production Environment Variable Checklist
### Backend Required
- [ ] `DATABASE_URL`
- [ ] `USER_AI_KEY_ENCRYPTION_SECRET`
- [ ] `CLERK_SECRET_KEY`
- [ ] `CLERK_WEBHOOK_SECRET`
- [ ] `CLERK_ISSUER`
- [ ] `FRONTEND_URLS`
- [ ] `PLATFORM_AI_FALLBACK_ENABLED=false`

### Frontend Required
- [ ] `NEXT_PUBLIC_API_URL`
- [ ] `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`

### Verified Absent from Frontend (Safety Check)
- [x] `DATABASE_URL`
- [x] `CLERK_SECRET_KEY`
- [x] `CLERK_WEBHOOK_SECRET`
- [x] `GEMINI_API_KEY`
- [x] `USER_AI_KEY_ENCRYPTION_SECRET`

## Backend Deployment Readiness
- **Requirements Pinned:** Verified (`requirements.txt` is strict).
- **Import Check:** Verified (Backend starts cleanly).
- **Alembic Automation:** Documented in `DEPLOYMENT_GUIDE.md`.
- **Raw Access Logs:** Verified to be disabled in documented production Gunicorn/Uvicorn commands.
- **Sanitized Logging:** Middleware is active.
- **Health Endpoint:** `/health` is active and safe.
- **CORS Config:** Ready (`FRONTEND_URLS` correctly enforces strict domains).
- **BYOK Compliance:** `PLATFORM_AI_FALLBACK_ENABLED=false` is enforced.

## Frontend Deployment Readiness
- **Build Status:** Verified (`npm run build` succeeds cleanly).
- **Localhost Fallbacks:** Verified eliminated across all API route calls.
- **Artifact Scan:** Verified `.next/static` bundles are free of backend secrets.
- **Security Headers/CSP:** Verified active.
- **Plan Terminology:** Verified zero occurrences of "Upgrade", "Premium", "Stripe", or "Pro" in UI source code.

## Clerk Production Readiness
The following must be configured directly within the Clerk Dashboard:
- [ ] Add production frontend domain.
- [ ] Set production Sign-In / Sign-Up URLs.
- [ ] Ensure Google OAuth credentials are set up for production.
- [ ] Create Clerk Webhook pointing to `https://[BACKEND_API_DOMAIN]/api/webhooks/clerk`.
- [ ] Store new Webhook Signing Secret in backend.

## Database Readiness
- **PostgreSQL Target:** [Pending provisioning]
- **Schema Migrations:** Verified stable (`alembic upgrade head`).
- **BYOK Key Table:** Verified present with proper UUID/encryption models.
- **Backup Config:** Documented requirement for PITR/cron snapshots.

## Dry-Run Script Result
- **Script:** `scratch/test_phase14_deployment_dry_run.py`
- **Result:** **PASSED (100%)**
  - Confirmed absence of frontend secrets.
  - Confirmed documentation of critical variables and migration strategies.
  - Confirmed removal of hardcoded localhosts.
  - Confirmed zero "subscription/premium" wording in the client code.

---

## Remaining Blockers
**Deployment cannot proceed until the target infrastructure is provisioned.**
We need explicit host selections (e.g., Vercel, Render, AWS, NeonDB) and the real production domains to finalize CORS strings, Clerk Webhooks, and `.env` injects.

## Final Status
**FINAL STATUS: BLOCKED**
Waiting on deployment target configuration.
