"""Embedding service with OpenAI + deterministic hash-based mock vectors."""

from __future__ import annotations

import hashlib
import math
import struct
from dataclasses import dataclass
from typing import Any

from app.config import Settings, get_settings
from app.logging_config import get_logger

logger = get_logger(__name__)


@dataclass(slots=True)
class EmbeddingResult:
    embeddings: list[list[float]]
    model: str
    dimensions: int
    mocked: bool


def _mock_embed(text: str, dimensions: int) -> list[float]:
    """Produce a stable pseudo-embedding from text for offline/dev use."""
    digest = hashlib.sha256(text.encode("utf-8")).digest()
    values: list[float] = []
    seed = digest
    while len(values) < dimensions:
        seed = hashlib.sha256(seed).digest()
        for i in range(0, len(seed), 4):
            if len(values) >= dimensions:
                break
            (num,) = struct.unpack("!I", seed[i : i + 4])
            values.append((num / 0xFFFFFFFF) * 2.0 - 1.0)
    # L2 normalize
    norm = math.sqrt(sum(v * v for v in values)) or 1.0
    return [v / norm for v in values]


class EmbeddingService:
    def __init__(self, settings: Settings | None = None) -> None:
        self.settings = settings or get_settings()
        self._client: Any | None = None

    @property
    def model(self) -> str:
        return self.settings.embedding_model

    @property
    def dimensions(self) -> int:
        return self.settings.embedding_dimensions

    def _get_client(self) -> Any:
        if self._client is not None:
            return self._client
        if not self.settings.llm_available:
            return None
        try:
            from openai import OpenAI

            self._client = OpenAI(api_key=self.settings.openai_api_key.get_secret_value())  # type: ignore[union-attr]
            return self._client
        except Exception as exc:  # noqa: BLE001
            logger.warning("embedding_client_init_failed", error=str(exc))
            return None

    async def embed(self, texts: list[str], *, model: str | None = None) -> EmbeddingResult:
        if not texts:
            return EmbeddingResult(
                embeddings=[],
                model=model or self.model,
                dimensions=self.dimensions,
                mocked=True,
            )

        client = self._get_client()
        chosen_model = model or self.model

        if client is None:
            vectors = [_mock_embed(t, self.dimensions) for t in texts]
            return EmbeddingResult(
                embeddings=vectors,
                model=f"{chosen_model}-mock",
                dimensions=self.dimensions,
                mocked=True,
            )

        try:
            response = client.embeddings.create(model=chosen_model, input=texts)
            vectors = [list(item.embedding) for item in response.data]
            dims = len(vectors[0]) if vectors else self.dimensions
            return EmbeddingResult(
                embeddings=vectors,
                model=chosen_model,
                dimensions=dims,
                mocked=False,
            )
        except Exception as exc:  # noqa: BLE001
            logger.error("embedding_failed", error=str(exc))
            vectors = [_mock_embed(t, self.dimensions) for t in texts]
            return EmbeddingResult(
                embeddings=vectors,
                model=f"{chosen_model}-mock",
                dimensions=self.dimensions,
                mocked=True,
            )


def get_embedding_service() -> EmbeddingService:
    return EmbeddingService()
