# Security Hardening Step 8 — File Upload, Image Validation, and Storage Security Audit

## Audit and Implementation Summary

**Final Status:** PASSED

### 1. Upload Routes Audited & Changed

**Audited:**
- `backend/app/api/endpoints/uploads.py` (`POST /api/uploads/analyze`)
- `backend/app/api/endpoints/wardrobe.py` (`POST /api/wardrobe`)
- `backend/app/services/storage/local.py` (Validation and persistence layer)
- Entire repository via search for SSRF vectors.

**Changed:**
- `backend/app/services/storage/local.py`: Removed raw fallback, added strict Pillow decoding and re-encoding, and set decompression limits.
- `backend/app/api/endpoints/wardrobe.py`: Injected `@limiter.limit("10/minute")` into the `create_clothing_item` endpoint to prevent storage abuse.

### 2. Removed Raw File Fallback Confirmation

- **Confirmed:** The critical vulnerability where `local.py` saved the raw uploaded bytes upon Pillow processing failure has been completely removed.
- If Pillow fails to decode the file (e.g., if it's an SVG renamed to `.jpg`), the system safely raises a `422 Unprocessable Entity` ("Invalid image upload").

### 3. File Types & Validation

- **Allowed File Types:** `.jpg`, `.jpeg`, `.png`, `.webp` (MIME: `image/jpeg`, `image/png`, `image/webp`).
- **Rejected File Types:** SVG, HTML, JavaScript, PDF, ZIP, octet-stream, corrupted images, and renamed fake images.
- **Pillow Validation Behavior:** 
  - Relying merely on `file.content_type` is insecure. The new flow forces the file through `Image.open()`.
  - The internal decoded format is explicitly checked (`img.format in ("JPEG", "PNG", "WEBP", "MPO")`).
  - If a `.svg` or `.html` file is provided, Pillow raises an `UnidentifiedImageError`, safely discarding the malicious payload.

### 4. Size Limits & Decompression Bomb Protection

- **Size Limit:** Max upload size remains bounded at `10 MB` globally, verified efficiently via `seek()` / `tell()` before reading into memory.
- **Decompression Bomb Protection:** `Image.MAX_IMAGE_PIXELS` has been explicitly limited to `6000 * 6000` (36 Megapixels). Any maliciously dense file exceeding this dimension limit will throw a `DecompressionBombError`, instantly rejecting the upload.

### 5. Metadata Stripping Behavior

- All uploaded images undergo format sanitization and RGB conversion (if required).
- By passing through Pillow's `.save()` function without transferring `exif` arguments, **all EXIF, GPS, and embedded profiles are entirely stripped**.
- The saved output is a clean JPEG, PNG, or WEBP. Original user metadata is permanently discarded.

### 6. Filename, Path Safety, and Access Control

- **Filename/Path Safety:** The system never trusts the client's original filename. It enforces a strict UUIDv4 filename structure (`uploads/users/{user_id}/{uuid}.{ext}`).
- Path traversal vectors (`../`) are actively blocked in `uploads.py` via `path.startswith(expected_prefix)` validation.
- **Storage Access Control:** User B cannot request User A's media. `generate_media_token` verifies that the requested `path` corresponds to the authenticated user's ID string.
- **Media Token Verification:** Re-verified that files cannot be accessed via the API without an active, cryptographically signed short-lived media token scoped exclusively to the single requested file path. Expired tokens yield `403`.

### 7. SSRF (Remote URL Upload)

- **SSRF Result:** NOT APPLICABLE. The application only ingests images via multipart `UploadFile` (POST) data directly from the client. It does not fetch remote image URLs. Should URL uploads be added in the future, explicit SSRF guardrails (blocking private IPs, internal domains, and redirect loops) must be implemented.

### 8. Upload Rate Limiting Result

- `POST /api/uploads/analyze` (AI analysis) remains rate-limited at `10/minute`.
- `POST /api/wardrobe` (Permanent Storage) has been successfully rate-limited at `10/minute`.

### 9. Frontend UX Result

- Frontend gracefully displays the backend `422` error if an invalid or spoofed image is rejected.
- Secure, short-lived Media Tokens are fetched just-in-time for the `<Image />` component via the API. Tokens are not leaked in `console.log` or persisted into `localStorage`.

### 10. Test Verification Results

All tests in `test_file_upload_security.py` and via manual review **PASSED**:
1. Pillow safely identifies, decodes, and saves JPG/PNG/WEBP.
2. SVG/HTML payloads spoofed as `.jpg` are correctly rejected by Pillow with HTTP 422.
3. Raw file fallback has been completely excised.
4. Image decompression bombs are capped at 6000x6000.
5. All upload routes correctly adhere to SlowAPI `10/minute` constraints.

### 11. Remaining Risks

- None currently identified for local storage MVP. 
- *Note:* If migrated to an external S3 bucket, signed upload URLs (Pre-signed POST) should be leveraged so files are pushed directly from client to S3, bypassing the backend to save memory, while still triggering an S3 Lambda event for EXIF stripping.

**Final Status:** PASSED
