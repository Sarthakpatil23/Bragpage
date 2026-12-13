import asyncio
from typing import Literal
from uuid import uuid4

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from pydantic import BaseModel

from app.api.deps import get_current_user
from app.core.config import get_settings
from app.core.storage import build_public_object_url, get_s3_client
from app.models.portfolio import User

router = APIRouter()

MAX_IMAGE_BYTES = 5 * 1024 * 1024  # 5 MB

UploadScope = Literal["avatar", "project", "general"]

ALLOWED_MIME_TYPES = {
    "image/png",
    "image/jpeg",
    "image/webp",
    "image/gif",
    "image/avif",
}


class ImageUploadResponse(BaseModel):
    url: str
    key: str
    content_type: str
    size_bytes: int


def detect_image_type(data: bytes) -> tuple[str, str] | None:
    """Inspect magic bytes to verify real raster image payloads (blocks SVG/HTML)."""
    if len(data) < 12:
        return None
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return ("image/png", "png")
    if data.startswith(b"\xff\xd8\xff"):
        return ("image/jpeg", "jpg")
    if data.startswith((b"GIF87a", b"GIF89a")):
        return ("image/gif", "gif")
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return ("image/webp", "webp")
    if data[4:8] == b"ftyp" and any(
        brand in data[8:32] for brand in (b"avif", b"avis", b"mif1")
    ):
        return ("image/avif", "avif")
    return None


def _put_object_sync(key: str, data: bytes, content_type: str) -> None:
    settings = get_settings()
    client = get_s3_client()
    client.put_object(
        Bucket=settings.s3_bucket_name,
        Key=key,
        Body=data,
        ContentType=content_type,
        CacheControl="public, max-age=31536000, immutable",
    )


@router.post(
    "/image",
    response_model=ImageUploadResponse,
    status_code=status.HTTP_201_CREATED,
)
async def upload_image(
    file: UploadFile = File(...),
    scope: UploadScope = Form("general"),
    current_user: User = Depends(get_current_user),
) -> ImageUploadResponse:
    # Explicitly reject SVG even before inspecting bytes.
    raw_content_type = (file.content_type or "").lower().split(";")[0].strip()
    if raw_content_type == "image/svg+xml":
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail="SVG uploads are not supported. Upload a PNG, JPG, WebP, GIF, or AVIF image.",
        )

    data = await file.read(MAX_IMAGE_BYTES + 1)
    if not data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Image file is empty. Choose an image to upload.",
        )
    if len(data) > MAX_IMAGE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_CONTENT_TOO_LARGE,
            detail="Image exceeds the 5 MB limit. Choose a smaller image.",
        )

    detected = detect_image_type(data)
    if detected is None:
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail="Unsupported file format. Upload a PNG, JPG, WebP, GIF, or AVIF image.",
        )

    detected_mime, ext = detected
    if raw_content_type and raw_content_type not in ALLOWED_MIME_TYPES and raw_content_type != "application/octet-stream":
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail="Unsupported file format. Upload a PNG, JPG, WebP, GIF, or AVIF image.",
        )

    key = f"users/{current_user.id}/{scope}/{uuid4().hex}.{ext}"
    try:
        await asyncio.to_thread(_put_object_sync, key, data, detected_mime)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Unable to upload image right now. Try again in a moment.",
        ) from exc

    return ImageUploadResponse(
        url=build_public_object_url(key),
        key=key,
        content_type=detected_mime,
        size_bytes=len(data),
    )
