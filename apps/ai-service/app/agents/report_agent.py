"""Executive report agent — deterministic section assembly plus optional LLM narrative."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from app.logging_config import get_logger
from app.services.llm import LLMService, get_llm_service
from app.services.report_builder import ExecutiveReport, build_executive_report

logger = get_logger(__name__)


@dataclass(slots=True)
class ReportAgentResult:
    report: ExecutiveReport
    narrative: str | None = None
    mocked: bool = False

    def to_dict(self) -> dict[str, Any]:
        payload: dict[str, Any] = {
            "report": self.report.to_dict(),
            "mocked": self.mocked,
        }
        if self.narrative:
            payload["narrative"] = self.narrative
        return payload


class ReportAgent:
    """Assembles executive reports from metrics and optionally enriches with LLM prose."""

    def __init__(self, llm: LLMService | None = None) -> None:
        self.llm = llm or get_llm_service()

    async def run(
        self,
        metrics: dict[str, Any],
        *,
        title: str = "Executive Summary",
        audience: str = "leadership",
        sections: list[str] | None = None,
        include_narrative: bool = True,
    ) -> ReportAgentResult:
        report = build_executive_report(
            metrics,
            title=title,
            audience=audience,
            sections=sections,
        )
        narrative: str | None = None
        mocked = False

        if include_narrative:
            narrative, mocked = await self._generate_narrative(report)

        logger.info(
            "report_agent_complete",
            title=title,
            section_count=len(report.sections),
            source=report.source,
            mocked=mocked,
        )
        return ReportAgentResult(report=report, narrative=narrative, mocked=mocked)

    async def _generate_narrative(self, report: ExecutiveReport) -> tuple[str, bool]:
        section_lines: list[str] = []
        for section in report.sections:
            bullets = "\n".join(f"  - {b}" for b in section.bullets)
            section_lines.append(f"## {section.title}\n{bullets}")

        system = (
            "You are Getero Report Writer. Turn structured executive report sections into "
            "polished prose for the stated audience. Keep it concise (3–5 short paragraphs), "
            "lead with outcomes, call out risks plainly, and end with prioritized actions."
        )
        user = (
            f"Title: {report.title}\n"
            f"Audience: {report.audience}\n"
            f"Data source: {report.source}\n\n"
            + "\n\n".join(section_lines)
        )
        result = await self.llm.complete(system=system, user=user, max_tokens=1024)
        return result.content, result.mocked


def get_report_agent() -> ReportAgent:
    return ReportAgent()
