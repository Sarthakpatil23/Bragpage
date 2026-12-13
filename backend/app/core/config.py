from functools import lru_cache
from pathlib import Path

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=BACKEND_DIR / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "Bragpage API"
    environment: str = "development"
    frontend_url: str = "http://localhost:3000"

    # Auth (JWT)
    jwt_secret_key: str = "dev-insecure-secret-change-in-production"
    jwt_algorithm: str = "HS256"
    jwt_access_token_expire_minutes: int = 60 * 24 * 7
    auth_cookie_name: str = "bragpage_access_token"

    # Neon Postgres connection string (psycopg3 driver)
    database_url: str = "postgresql+psycopg://postgres:postgres@localhost:5432/bragpage"

    # S3-compatible Object Storage (Neon Object Storage / R2 / S3)
    aws_endpoint_url_s3: str = ""
    aws_access_key_id: str = ""
    aws_secret_access_key: str = ""
    aws_region: str = "ap-southeast-1"
    s3_bucket_name: str = "bragpage-assets"
    s3_public_base_url: str = ""

    # Optional GitHub PAT for higher-limit GraphQL contribution fetches
    github_token: str = ""

    @property
    def cors_origins(self) -> list[str]:
        origins = [self.frontend_url]
        if self.environment == "development":
            for local in ("http://localhost:3000", "http://127.0.0.1:3000"):
                if local not in origins:
                    origins.append(local)
        return origins

    @property
    def cookie_secure(self) -> bool:
        return self.environment != "development"

    @field_validator("database_url", mode="before")
    @classmethod
    def normalize_database_url(cls, value: str) -> str:
        if not isinstance(value, str):
            return value
        url = value.strip()
        if url.startswith("postgres://"):
            return url.replace("postgres://", "postgresql+psycopg://", 1)
        if url.startswith("postgresql://"):
            return url.replace("postgresql://", "postgresql+psycopg://", 1)
        return url


@lru_cache
def get_settings() -> Settings:
    return Settings()
