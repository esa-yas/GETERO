"""Application configuration via pydantic-settings."""

from __future__ import annotations

from functools import lru_cache
from typing import Literal

from pydantic import Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Runtime configuration for the Getero AI microservice."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )

    app_name: str = "Getero AI Service"
    app_version: str = "1.0.0"
    environment: Literal["development", "staging", "production", "test"] = "development"
    debug: bool = False
    log_level: str = "INFO"
    host: str = Field(default="0.0.0.0", alias="AI_SERVICE_HOST")
    port: int = Field(default=8000, alias="AI_SERVICE_PORT")

    # Auth — must match API gateway JWT settings
    jwt_secret: SecretStr = Field(default=SecretStr("dev-secret-change-me"), alias="JWT_SECRET")
    jwt_algorithm: str = Field(default="HS256", alias="JWT_ALGORITHM")
    jwt_audience: str = Field(default="getero-api", alias="JWT_AUDIENCE")
    jwt_issuer: str = Field(default="getero", alias="JWT_ISSUER")
    auth_disabled: bool = Field(default=False, alias="AI_AUTH_DISABLED")

    # LLM
    openai_api_key: SecretStr | None = Field(default=None, alias="OPENAI_API_KEY")
    llm_model: str = Field(default="gpt-4o-mini", alias="LLM_MODEL")
    embedding_model: str = Field(default="text-embedding-3-small", alias="EMBEDDING_MODEL")
    llm_temperature: float = 0.2
    llm_max_tokens: int = 2048
    mock_llm_when_missing_key: bool = True

    # Vector store
    vector_store_backend: Literal["chroma", "pgvector", "memory"] = Field(
        default="memory",
        alias="VECTOR_STORE_BACKEND",
    )
    chroma_host: str = Field(default="localhost", alias="CHROMA_HOST")
    chroma_port: int = Field(default=8001, alias="CHROMA_PORT")
    chroma_collection: str = Field(default="getero_knowledge", alias="CHROMA_COLLECTION")
    database_url: str | None = Field(default=None, alias="DATABASE_URL")
    embedding_dimensions: int = 1536

    # Company data bridge (API)
    api_base_url: str = Field(default="http://localhost:4000", alias="API_BASE_URL")
    api_internal_token: SecretStr | None = Field(default=None, alias="API_INTERNAL_TOKEN")

    # RAG defaults
    chunk_size: int = 800
    chunk_overlap: int = 120
    rag_top_k: int = 5

    # CORS
    cors_origins: list[str] = Field(
        default_factory=lambda: [
            "http://localhost:3000",
            "http://localhost:4000",
        ]
    )

    @property
    def llm_available(self) -> bool:
        key = self.openai_api_key
        return bool(key and key.get_secret_value().strip())


@lru_cache
def get_settings() -> Settings:
    return Settings()
