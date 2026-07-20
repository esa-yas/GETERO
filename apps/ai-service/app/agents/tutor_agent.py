"""LMS AI tutoring agent."""

from __future__ import annotations

from app.logging_config import get_logger
from app.models.schemas import TutorAskResponse
from app.services.llm import LLMService, get_llm_service

logger = get_logger(__name__)


class TutorAgent:
    """Socratic tutoring for Getero LMS courses."""

    def __init__(self, llm: LLMService | None = None) -> None:
        self.llm = llm or get_llm_service()

    async def run(
        self,
        *,
        course_id: str,
        question: str,
        learner_level: str = "intermediate",
        lesson_id: str | None = None,
        context: str | None = None,
    ) -> TutorAskResponse:
        system = (
            "You are Getero Tutor for the Learning Management System. "
            "Teach clearly for the learner's level, avoid dumping answers without explanation, "
            "and include short practice prompts."
        )
        user = (
            f"Course: {course_id}\n"
            f"Lesson: {lesson_id or 'n/a'}\n"
            f"Learner level: {learner_level}\n"
            f"Lesson context: {context or '(none provided)'}\n"
            f"Question: {question}"
        )
        result = await self.llm.complete(system=system, user=user)

        explanations = [
            f"Break the concept into steps appropriate for a {learner_level} learner.",
            "Connect the answer to prior lessons in the course path when possible.",
        ]
        practice = [
            "Restate the concept in your own words in 2–3 sentences.",
            "Apply the idea to a short workplace scenario from your team.",
        ]

        logger.info(
            "tutor_agent_complete",
            course_id=course_id,
            lesson_id=lesson_id,
            mocked=result.mocked,
        )
        return TutorAskResponse(
            answer=result.content,
            explanations=explanations,
            practice_prompts=practice,
            mocked=result.mocked,
        )


def get_tutor_agent() -> TutorAgent:
    return TutorAgent()
