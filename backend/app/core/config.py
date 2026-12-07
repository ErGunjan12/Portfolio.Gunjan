import secrets
from functools import lru_cache
from typing import List

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )

    APP_NAME: str = "Gunjan Nandeshwar Portfolio API"
    ENVIRONMENT: str = "development"
    DEBUG: bool = False
    API_V1_PREFIX: str = "/api"

    DATABASE_URL: str = ""

    JWT_SECRET_KEY: str = ""
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 120
    COOKIE_SECURE: bool = False

    CORS_ORIGINS: str = "http://localhost:5173,http://127.0.0.1:5173"

    ADMIN_USERNAME: str = ""
    ADMIN_EMAIL: str = ""
    ADMIN_PASSWORD: str = ""

    SUPABASE_URL: str = ""
    SUPABASE_SERVICE_ROLE_KEY: str = ""
    SUPABASE_BUCKET_RESUMES: str = "resumes"
    SUPABASE_BUCKET_PROJECT_IMAGES: str = "project-images"
    SUPABASE_BUCKET_PROFILE_IMAGES: str = "profile-images"
    SUPABASE_RESUMES_PUBLIC: bool = False
    SUPABASE_SIGNED_URL_EXPIRES_SECONDS: int = 300
    MAX_UPLOAD_SIZE_MB: int = 5

    SMTP_HOST: str = ""
    SMTP_PORT: int = 587
    SMTP_USER: str = ""
    SMTP_PASSWORD: str = ""
    SMTP_FROM_EMAIL: str = ""
    CONTACT_NOTIFICATION_EMAIL: str = ""

    RATE_LIMIT_CONTACT_PER_WINDOW: int = 5
    RATE_LIMIT_CONTACT_WINDOW_SECONDS: int = 600
    RATE_LIMIT_LOGIN_PER_WINDOW: int = 5
    RATE_LIMIT_LOGIN_WINDOW_SECONDS: int = 300

    _ephemeral_dev_secret: str = ""

    @field_validator("DATABASE_URL", mode="before")
    @classmethod
    def normalize_database_url(cls, value: str) -> str:
        if not value:
            return ""
        url = value.strip()
        if url.startswith("postgres://"):
            return "postgresql+psycopg://" + url[len("postgres://"):]
        if url.startswith("postgresql://"):
            return "postgresql+psycopg://" + url[len("postgresql://"):]
        return url

    @property
    def cors_origins_list(self) -> List[str]:
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]

    @property
    def effective_jwt_secret(self) -> str:
        secret = self.JWT_SECRET_KEY.strip()
        if secret and not secret.startswith("replace-with"):
            return secret
        if self.ENVIRONMENT.lower() == "production":
            raise RuntimeError(
                "JWT_SECRET_KEY must be configured with a strong secret in production."
            )
        if not self._ephemeral_dev_secret:
            object.__setattr__(self, "_ephemeral_dev_secret", secrets.token_urlsafe(48))
        return self._ephemeral_dev_secret

    @property
    def supabase_configured(self) -> bool:
        return bool(self.SUPABASE_URL.strip() and self.SUPABASE_SERVICE_ROLE_KEY.strip())

    @property
    def smtp_configured(self) -> bool:
        return bool(
            self.SMTP_HOST.strip()
            and self.SMTP_USER.strip()
            and self.SMTP_PASSWORD.strip()
            and self.CONTACT_NOTIFICATION_EMAIL.strip()
        )

    @property
    def max_upload_bytes(self) -> int:
        return self.MAX_UPLOAD_SIZE_MB * 1024 * 1024


@lru_cache
def get_settings() -> Settings:
    return Settings()
