"""
Application configuration using Pydantic settings management.
Follows the Twelve-Factor App methodology for configuration.
"""
import os
from typing import List, Optional
from pydantic_settings import BaseSettings
from pydantic import Field
from functools import lru_cache


class Settings(BaseSettings):
    """Application settings with environment variable support."""

    # Application
    APP_NAME: str = "LLMmap Detective"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = Field(default=False, description="Enable debug mode")
    ENVIRONMENT: str = Field(default="production", description="deployment environment")

    # API
    API_V1_PREFIX: str = "/api/v1"
    CORS_ORIGINS: List[str] = Field(
        default=["http://localhost:3000", "http://localhost:8000"],
        description="Allowed CORS origins"
    )

    # LLMmap Configuration
    LLMMAP_MODEL_PATH: str = Field(
        default="./data/pretrained_models/default",
        description="Path to pretrained LLMmap model"
    )
    MAX_CONCURRENT_SESSIONS: int = Field(
        default=100,
        description="Maximum concurrent fingerprinting sessions"
    )
    SESSION_TIMEOUT_SECONDS: int = Field(
        default=3600,
        description="Session timeout in seconds"
    )

    # Rate Limiting
    RATE_LIMIT_REQUESTS: int = Field(default=100, description="Rate limit per minute")
    RATE_LIMIT_WINDOW: int = Field(default=60, description="Rate limit window in seconds")

    # Security
    SECRET_KEY: str = Field(
        default="llmmap-detective-secret-change-in-production",
        description="Secret key for signing"
    )

    class Config:
        env_file = ".env"
        case_sensitive = True


@lru_cache()
def get_settings() -> Settings:
    """Cached settings instance."""
    return Settings()


settings = get_settings()
