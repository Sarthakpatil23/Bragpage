from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "Bragpage API"
    environment: str = "development"
    frontend_url: str = "http://localhost:3000"

    # Neon Postgres connection string (async psycopg3 driver)
    database_url: str = "postgresql+psycopg://postgres:postgres@localhost:5432/bragpage"

    # Cloudflare R2 (S3-compatible)
    r2_account_id: str = ""
    r2_access_key_id: str = ""
    r2_secret_access_key: str = ""
    r2_bucket_name: str = "bragpage-assets"
    r2_public_base_url: str = ""


@lru_cache
def get_settings() -> Settings:
    return Settings()
