"""LLM client with OpenAI + deterministic mock fallback."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from app.config import Settings, get_settings
from app.logging_config import get_logger

logger = get_logger(__name__)


@dataclass(slots=True)
class LLMResult:
    content: str
    model: str
    mocked: bool
    usage: dict[str, int]


class LLMService:
    """Thin wrapper around chat completions with mock mode for local/CI."""

    def __init__(self, settings: Settings | None = None) -> None:
        self.settings = settings or get_settings()
        self._client: Any | None = None

    @property
    def available(self) -> bool:
        return self.settings.llm_available

    def _get_client(self) -> Any:
        if self._client is not None:
            return self._client
        if not self.available:
            return None
        try:
            from openai import OpenAI

            self._client = OpenAI(api_key=self.settings.openai_api_key.get_secret_value())  # type: ignore[union-attr]
            return self._client
        except Exception as exc:  # noqa: BLE001
            logger.warning("openai_client_init_failed", error=str(exc))
            return None

    async def complete(
        self,
        *,
        system: str,
        user: str,
        temperature: float | None = None,
        max_tokens: int | None = None,
    ) -> LLMResult:
        model = self.settings.llm_model
        client = self._get_client()

        if client is None:
            if not self.settings.mock_llm_when_missing_key:
                raise RuntimeError("LLM unavailable and mock mode disabled")
            return self._mock_complete(system=system, user=user, model=model)

        try:
            response = client.chat.completions.create(
                model=model,
                temperature=temperature if temperature is not None else self.settings.llm_temperature,
                max_tokens=max_tokens or self.settings.llm_max_tokens,
                messages=[
                    {"role": "system", "content": system},
                    {"role": "user", "content": user},
                ],
            )
            choice = response.choices[0].message.content or ""
            usage = {
                "prompt_tokens": int(getattr(response.usage, "prompt_tokens", 0) or 0),
                "completion_tokens": int(getattr(response.usage, "completion_tokens", 0) or 0),
                "total_tokens": int(getattr(response.usage, "total_tokens", 0) or 0),
            }
            return LLMResult(content=choice.strip(), model=model, mocked=False, usage=usage)
        except Exception as exc:  # noqa: BLE001
            logger.error("llm_completion_failed", error=str(exc))
            if self.settings.mock_llm_when_missing_key:
                return self._mock_complete(system=system, user=user, model=model)
            raise

    def _mock_complete(self, *, system: str, user: str, model: str) -> LLMResult:
        preview = user.strip().replace("\n", " ")
        if len(preview) > 180:
            preview = preview[:177] + "..."
        content = (
            "[Getero mock LLM] "
            f"Processed request under system directive ({len(system)} chars). "
            f"User prompt: {preview}"
        )
        return LLMResult(
            content=content,
            model=f"{model}-mock",
            mocked=True,
            usage={"prompt_tokens": 0, "completion_tokens": 0, "total_tokens": 0},
        )


def get_llm_service() -> LLMService:
    return LLMService()
