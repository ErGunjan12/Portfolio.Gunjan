import logging
import re
import uuid
from pathlib import Path
from typing import Dict, Optional, Tuple

import httpx
from fastapi import HTTPException, UploadFile, status

from app.core.config import get_settings

logger = logging.getLogger(__name__)

ALLOWED_IMAGE_TYPES: Dict[str, Tuple[str, ...]] = {
    "image/png": (".png",),
    "image/jpeg": (".jpg", ".jpeg"),
    "image/webp": (".webp",),
}

ALLOWED_PDF_TYPES: Tuple[str, ...] = (
    "application/pdf",
    "application/x-pdf",
    "application/octet-stream",
)

_SAFE_FILENAME_RE = re.compile(r"[^a-zA-Z0-9._-]+")


def _sanitize_filename(filename: Optional[str], default_ext: str) -> str:
    base = Path(filename or f"file{default_ext}").name
    cleaned = _SAFE_FILENAME_RE.sub("-", base).strip(".-")
    if not cleaned:
        cleaned = f"upload{default_ext}"
    return cleaned[:100]


def _validate_magic_bytes(content: bytes, content_type: str) -> bool:
    if content_type == "application/pdf":
        head = content[:1024].lstrip(b"\xef\xbb\xbf \t\r\n")
        return head.startswith(b"%PDF-")
    if content_type == "image/png":
        return content.startswith(b"\x89PNG\r\n\x1a\n")
    if content_type == "image/jpeg":
        return content.startswith(b"\xff\xd8\xff")
    if content_type == "image/webp":
        return len(content) >= 12 and content[:4] == b"RIFF" and content[8:12] == b"WEBP"
    return False


class SupabaseStorageService:
    """Server-side Supabase Storage client using the Service Role Key."""

    def _ensure_configured(self) -> Tuple[str, str]:
        settings = get_settings()
        if not settings.supabase_configured:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail=(
                    "Supabase Storage is not configured. Set SUPABASE_URL and "
                    "SUPABASE_SERVICE_ROLE_KEY in backend/.env to enable resume uploads."
                ),
            )
        return settings.SUPABASE_URL.rstrip("/"), settings.SUPABASE_SERVICE_ROLE_KEY.strip()

    def _headers(self, service_key: str, content_type: Optional[str] = None) -> Dict[str, str]:
        headers = {
            "Authorization": f"Bearer {service_key}",
            "apikey": service_key,
        }
        if content_type:
            headers["Content-Type"] = content_type
        return headers

    async def ensure_bucket_exists(
        self,
        *,
        bucket: str,
        is_public: bool,
        allowed_mime_types: Optional[list[str]] = None,
    ) -> None:
        """Verify the target Supabase bucket exists, creating it safely if missing."""
        base_url, service_key = self._ensure_configured()
        settings = get_settings()
        bucket_url = f"{base_url}/storage/v1/bucket/{bucket}"

        async with httpx.AsyncClient(timeout=15.0) as client:
            check_resp = await client.get(bucket_url, headers=self._headers(service_key))
            if check_resp.status_code == 200:
                return

            if check_resp.status_code in (401, 403):
                raise HTTPException(
                    status_code=status.HTTP_502_BAD_GATEWAY,
                    detail="Supabase Storage authentication failed. Verify SUPABASE_SERVICE_ROLE_KEY.",
                )

            payload: Dict[str, object] = {
                "id": bucket,
                "name": bucket,
                "public": is_public,
                "file_size_limit": settings.max_upload_bytes,
            }
            if allowed_mime_types:
                payload["allowed_mime_types"] = allowed_mime_types

            create_resp = await client.post(
                f"{base_url}/storage/v1/bucket",
                json=payload,
                headers=self._headers(service_key, content_type="application/json"),
            )
            if create_resp.status_code not in (200, 201, 409):
                raise HTTPException(
                    status_code=status.HTTP_502_BAD_GATEWAY,
                    detail=(
                        f"Supabase bucket '{bucket}' does not exist and could not be created "
                        f"automatically ({create_resp.status_code}). Create a bucket named "
                        f"'{bucket}' in Supabase Dashboard -> Storage."
                    ),
                )

    async def validate_and_read_file(
        self, upload: UploadFile, *, kind: str
    ) -> Tuple[bytes, str, str]:
        settings = get_settings()
        default_ext = ".pdf" if kind == "pdf" else ".png"
        safe_name = _sanitize_filename(upload.filename, default_ext)
        ext = Path(safe_name).suffix.lower()
        raw_content_type = (upload.content_type or "").lower().strip()

        if kind == "pdf":
            if ext != ".pdf":
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Only PDF (.pdf) resume files are allowed.",
                )
            if raw_content_type and raw_content_type not in ALLOWED_PDF_TYPES:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Unsupported file type '{raw_content_type}'. Only PDF files are allowed.",
                )
            normalized_content_type = "application/pdf"
        else:
            if raw_content_type not in ALLOWED_IMAGE_TYPES:
                allowed_str = ", ".join(ALLOWED_IMAGE_TYPES.keys())
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Unsupported file type '{raw_content_type}'. Allowed: {allowed_str}.",
                )
            if ext not in ALLOWED_IMAGE_TYPES[raw_content_type]:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"File extension '{ext}' does not match content type '{raw_content_type}'.",
                )
            normalized_content_type = raw_content_type

        data = await upload.read()
        if not data:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Uploaded file is empty.",
            )
        if len(data) > settings.max_upload_bytes:
            raise HTTPException(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                detail=f"File exceeds maximum allowed size of {settings.MAX_UPLOAD_SIZE_MB} MB.",
            )
        if not _validate_magic_bytes(data, normalized_content_type):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid file signature. Please upload a valid PDF or image file.",
            )

        return data, safe_name, normalized_content_type

    async def upload_file(
        self,
        *,
        bucket: str,
        upload: UploadFile,
        kind: str,
        folder: str = "",
        is_public_bucket: bool = True,
    ) -> Dict[str, object]:
        base_url, service_key = self._ensure_configured()
        data, safe_name, content_type = await self.validate_and_read_file(upload, kind=kind)

        allowed_mimes = (
            ["application/pdf"] if kind == "pdf" else list(ALLOWED_IMAGE_TYPES.keys())
        )
        await self.ensure_bucket_exists(
            bucket=bucket,
            is_public=is_public_bucket,
            allowed_mime_types=allowed_mimes,
        )

        unique_name = f"{uuid.uuid4().hex[:12]}-{safe_name}"
        object_path = f"{folder.strip('/')}/{unique_name}" if folder.strip("/") else unique_name
        endpoint = f"{base_url}/storage/v1/object/{bucket}/{object_path}"

        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.post(
                endpoint,
                content=data,
                headers={
                    **self._headers(service_key, content_type=content_type),
                    "x-upsert": "true",
                },
            )
            if resp.status_code not in (200, 201):
                raise HTTPException(
                    status_code=status.HTTP_502_BAD_GATEWAY,
                    detail=f"Supabase Storage upload failed ({resp.status_code}): {resp.text}",
                )

        if is_public_bucket:
            file_url = f"{base_url}/storage/v1/object/public/{bucket}/{object_path}"
        else:
            file_url = await self.create_signed_url(bucket=bucket, object_path=object_path)

        return {
            "bucket": bucket,
            "path": object_path,
            "url": file_url,
            "filename": safe_name,
            "content_type": content_type,
            "size_bytes": len(data),
        }

    async def download_file_bytes(self, *, bucket: str, object_path: str) -> bytes:
        """Download file bytes securely from Supabase Storage using the Service Role Key."""
        base_url, service_key = self._ensure_configured()
        endpoint = f"{base_url}/storage/v1/object/authenticated/{bucket}/{object_path}"
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.get(endpoint, headers=self._headers(service_key))
            if resp.status_code == 404:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Resume file was not found in Supabase Storage.",
                )
            if resp.status_code != 200:
                raise HTTPException(
                    status_code=status.HTTP_502_BAD_GATEWAY,
                    detail=f"Failed to retrieve resume from Supabase Storage ({resp.status_code}).",
                )
            return resp.content

    async def create_signed_url(self, *, bucket: str, object_path: str) -> str:
        base_url, service_key = self._ensure_configured()
        settings = get_settings()
        endpoint = f"{base_url}/storage/v1/object/sign/{bucket}/{object_path}"
        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.post(
                endpoint,
                json={"expiresIn": settings.SUPABASE_SIGNED_URL_EXPIRES_SECONDS},
                headers=self._headers(service_key, content_type="application/json"),
            )
            if resp.status_code != 200:
                raise HTTPException(
                    status_code=status.HTTP_502_BAD_GATEWAY,
                    detail=f"Failed to generate signed URL from Supabase ({resp.status_code}).",
                )
            signed_path = resp.json().get("signedURL") or resp.json().get("signedUrl")
            if not signed_path:
                raise HTTPException(
                    status_code=status.HTTP_502_BAD_GATEWAY,
                    detail="Supabase Storage did not return a signed URL.",
                )
            if signed_path.startswith("http"):
                return signed_path
            if not signed_path.startswith("/"):
                signed_path = "/" + signed_path
            if not signed_path.startswith("/storage/v1"):
                signed_path = "/storage/v1" + signed_path
            return f"{base_url}{signed_path}"

    async def delete_file(self, *, bucket: str, object_path: Optional[str]) -> None:
        if not object_path:
            return
        settings = get_settings()
        if not settings.supabase_configured:
            return
        base_url = settings.SUPABASE_URL.rstrip("/")
        service_key = settings.SUPABASE_SERVICE_ROLE_KEY.strip()
        endpoint = f"{base_url}/storage/v1/object/{bucket}"
        try:
            async with httpx.AsyncClient(timeout=15.0) as client:
                await client.request(
                    "DELETE",
                    endpoint,
                    json={"prefixes": [object_path]},
                    headers=self._headers(service_key, content_type="application/json"),
                )
        except Exception as exc:
            logger.warning("Non-fatal cleanup error deleting '%s': %s", object_path, exc)


storage_service = SupabaseStorageService()
