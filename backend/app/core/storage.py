from functools import lru_cache
from typing import Any

import boto3
from botocore.config import Config

from app.core.config import get_settings


@lru_cache
def get_s3_client() -> Any:
    settings = get_settings()
    if not settings.aws_endpoint_url_s3:
        raise RuntimeError("AWS_ENDPOINT_URL_S3 is not configured")

    return boto3.client(
        "s3",
        endpoint_url=settings.aws_endpoint_url_s3,
        aws_access_key_id=settings.aws_access_key_id,
        aws_secret_access_key=settings.aws_secret_access_key,
        region_name=settings.aws_region,
        config=Config(
            signature_version="s3v4",
            s3={"addressing_style": "path"},
        ),
    )


def build_public_object_url(key: str) -> str:
    settings = get_settings()
    clean_key = key.lstrip("/")
    if settings.s3_public_base_url:
        return f"{settings.s3_public_base_url.rstrip('/')}/{clean_key}"
    return f"{settings.aws_endpoint_url_s3.rstrip('/')}/{settings.s3_bucket_name}/{clean_key}"


def check_storage_connection() -> dict[str, str]:
    settings = get_settings()
    client = get_s3_client()
    client.head_bucket(Bucket=settings.s3_bucket_name)
    return {
        "bucket": settings.s3_bucket_name,
        "region": settings.aws_region,
        "endpoint": settings.aws_endpoint_url_s3,
    }
