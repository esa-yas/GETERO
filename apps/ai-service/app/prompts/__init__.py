"""System prompt templates for Getero AI agents."""

from app.prompts.assistant import ASSISTANT_PROMPTS
from app.prompts.analytics import ANALYTICS_PROMPTS
from app.prompts.tutor import TUTOR_PROMPTS
from app.prompts.csm import CSM_PROMPTS

__all__ = [
    "ASSISTANT_PROMPTS",
    "ANALYTICS_PROMPTS",
    "TUTOR_PROMPTS",
    "CSM_PROMPTS",
    "get_system_prompt",
]

PROMPT_REGISTRY: dict[str, str] = {
    **{f"assistant.{k}": v for k, v in ASSISTANT_PROMPTS.items()},
    **{f"analytics.{k}": v for k, v in ANALYTICS_PROMPTS.items()},
    **{f"tutor.{k}": v for k, v in TUTOR_PROMPTS.items()},
    **{f"csm.{k}": v for k, v in CSM_PROMPTS.items()},
}


def get_system_prompt(key: str, **kwargs: str) -> str:
    """Return a formatted system prompt by registry key."""
    template = PROMPT_REGISTRY.get(key)
    if template is None:
        raise KeyError(f"Unknown prompt key: {key}")
    if kwargs:
        return template.format(**kwargs)
    return template
