"""Extended tutor agent heuristics for quiz generation and adaptive learning.

Builds on tutor prompts with pure-Python question synthesis, difficulty
calibration, and study-plan scaffolding before optional LLM enrichment.
"""

from __future__ import annotations

import hashlib
import random
import re
from dataclasses import dataclass, field
from enum import Enum
from typing import Any

from app.prompts.tutor import TUTOR_PROMPTS


class QuestionType(str, Enum):
    MCQ = "mcq"
    SHORT_ANSWER = "short_answer"
    TRUE_FALSE = "true_false"
    FILL_BLANK = "fill_blank"


class Difficulty(str, Enum):
    EASY = "easy"
    MEDIUM = "medium"
    HARD = "hard"


@dataclass(slots=True)
class QuizOption:
    id: str
    text: str
    is_correct: bool

    def to_dict(self) -> dict[str, Any]:
        return {"id": self.id, "text": self.text, "is_correct": self.is_correct}


@dataclass(slots=True)
class QuizQuestion:
    id: str
    question_type: QuestionType
    prompt: str
    options: list[QuizOption] = field(default_factory=list)
    answer_key: str = ""
    explanation: str = ""
    topic: str = ""
    difficulty: Difficulty = Difficulty.MEDIUM
    bloom_level: str = "understand"
    practice_only: bool = True

    def to_dict(self) -> dict[str, Any]:
        return {
            "id": self.id,
            "question_type": self.question_type.value,
            "prompt": self.prompt,
            "options": [o.to_dict() for o in self.options],
            "answer_key": self.answer_key,
            "explanation": self.explanation,
            "topic": self.topic,
            "difficulty": self.difficulty.value,
            "bloom_level": self.bloom_level,
            "practice_only": self.practice_only,
        }


@dataclass(slots=True)
class StudyPlanBlock:
    title: str
    duration_minutes: int
    activity: str
    resources: list[str] = field(default_factory=list)

    def to_dict(self) -> dict[str, Any]:
        return {
            "title": self.title,
            "duration_minutes": self.duration_minutes,
            "activity": self.activity,
            "resources": self.resources,
        }


@dataclass(slots=True)
class QuizPack:
    assessment_title: str
    topics: list[str]
    difficulty: Difficulty
    questions: list[QuizQuestion] = field(default_factory=list)
    study_plan: list[StudyPlanBlock] = field(default_factory=list)
    system_prompt: str = ""
    integrity_notice: str = "Practice only — not on actual assessment."

    def to_dict(self) -> dict[str, Any]:
        return {
            "assessment_title": self.assessment_title,
            "topics": self.topics,
            "difficulty": self.difficulty.value,
            "question_count": len(self.questions),
            "questions": [q.to_dict() for q in self.questions],
            "study_plan": [b.to_dict() for b in self.study_plan],
            "system_prompt": self.system_prompt,
            "integrity_notice": self.integrity_notice,
        }


BLOOM_VERBS: dict[str, list[str]] = {
    "remember": ["Define", "List", "Identify", "Name"],
    "understand": ["Explain", "Describe", "Summarize", "Compare"],
    "apply": ["Apply", "Demonstrate", "Implement", "Use"],
    "analyze": ["Analyze", "Differentiate", "Examine", "Break down"],
    "evaluate": ["Evaluate", "Justify", "Assess", "Critique"],
}

TOPIC_PATTERNS: list[tuple[re.Pattern[str], str]] = [
    (re.compile(r"\b(?:IAM|identity|access control|RBAC|SSO)\b", re.I), "Identity & Access"),
    (re.compile(r"\b(?:security|encryption|MFA|audit)\b", re.I), "Security Fundamentals"),
    (re.compile(r"\b(?:CRM|pipeline|deal|lead|customer)\b", re.I), "CRM & Sales"),
    (re.compile(r"\b(?:project|sprint|velocity|backlog)\b", re.I), "Project Management"),
    (re.compile(r"\b(?:compliance|GDPR|SOC|regulation)\b", re.I), "Compliance"),
]


def _stable_id(*parts: str) -> str:
    digest = hashlib.sha256("|".join(parts).encode()).hexdigest()[:10]
    return f"q_{digest}"


def extract_topics(text: str, explicit: list[str] | None = None) -> list[str]:
    """Infer quiz topics from course excerpt or explicit list."""
    if explicit:
        return explicit
    found: list[str] = []
    for pattern, label in TOPIC_PATTERNS:
        if pattern.search(text) and label not in found:
            found.append(label)
    if not found:
        # Fall back to sentence-derived keywords
        words = re.findall(r"\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?\b", text)
        found = list(dict.fromkeys(words[:5])) or ["General concepts"]
    return found[:6]


def _difficulty_from_topics(topics: list[str], override: Difficulty | None) -> Difficulty:
    if override:
        return override
    advanced_markers = {"Compliance", "Security Fundamentals", "Identity & Access"}
    if any(t in advanced_markers for t in topics):
        return Difficulty.MEDIUM
    return Difficulty.EASY if len(topics) <= 2 else Difficulty.MEDIUM


def _mcq_from_concept(concept: str, difficulty: Difficulty, rng: random.Random) -> QuizQuestion:
    verb = rng.choice(BLOOM_VERBS["understand"])
    distractors = [
        f"{concept} is unrelated to organizational workflows",
        f"{concept} only applies to consumer applications",
        f"{concept} replaces all manual processes automatically",
    ]
    rng.shuffle(distractors)
    correct = f"{concept} supports secure, role-appropriate access to resources"
    options = [
        QuizOption(id="a", text=correct, is_correct=True),
        QuizOption(id="b", text=distractors[0], is_correct=False),
        QuizOption(id="c", text=distractors[1], is_correct=False),
        QuizOption(id="d", text=distractors[2], is_correct=False),
    ]
    rng.shuffle(options)
    for i, opt in enumerate(options):
        opt.id = chr(ord("a") + i)

    return QuizQuestion(
        id=_stable_id(concept, "mcq", difficulty.value),
        question_type=QuestionType.MCQ,
        prompt=f"{verb} the role of {concept} in an enterprise SaaS context.",
        options=options,
        answer_key=next(o.id for o in options if o.is_correct),
        explanation=f"{concept} is a core enterprise pattern. The correct answer reflects least-privilege and auditable access.",
        topic=concept,
        difficulty=difficulty,
        bloom_level="understand",
    )


def _short_answer_from_topic(topic: str, difficulty: Difficulty) -> QuizQuestion:
    verb = BLOOM_VERBS["analyze"][0] if difficulty == Difficulty.HARD else BLOOM_VERBS["understand"][0]
    return QuizQuestion(
        id=_stable_id(topic, "short", difficulty.value),
        question_type=QuestionType.SHORT_ANSWER,
        prompt=f"{verb} how {topic} applies to your daily work in Getero. Include one concrete example.",
        answer_key=f"Sample: {topic} enables teams to operate securely and efficiently. Example should reference a Getero module or workflow.",
        explanation="Look for job-relevant application and reference to course material.",
        topic=topic,
        difficulty=difficulty,
        bloom_level="apply" if difficulty == Difficulty.HARD else "understand",
    )


def _true_false_from_statement(statement: str, is_true: bool, topic: str) -> QuizQuestion:
    return QuizQuestion(
        id=_stable_id(statement[:40], "tf", str(is_true)),
        question_type=QuestionType.TRUE_FALSE,
        prompt=f"True or False: {statement}",
        options=[
            QuizOption(id="true", text="True", is_correct=is_true),
            QuizOption(id="false", text="False", is_correct=not is_true),
        ],
        answer_key="true" if is_true else "false",
        explanation="Review the relevant module section if unsure.",
        topic=topic,
        difficulty=Difficulty.EASY,
        bloom_level="remember",
    )


def generate_quiz_questions(
    *,
    topics: list[str],
    difficulty: Difficulty = Difficulty.MEDIUM,
    count: int = 5,
    excerpt: str = "",
    seed: int | None = None,
) -> list[QuizQuestion]:
    """Generate a mixed quiz pack using heuristic templates."""
    rng = random.Random(seed)
    inferred = extract_topics(excerpt, topics)
    resolved_difficulty = _difficulty_from_topics(inferred, difficulty)

    questions: list[QuizQuestion] = []
    for i, topic in enumerate(inferred):
        if len(questions) >= count:
            break
        questions.append(_mcq_from_concept(topic, resolved_difficulty, rng))

    tf_statements = [
        (f"Getero supports role-based access control for {inferred[0] if inferred else 'core modules'}.", True),
        ("Practice quiz questions are identical to graded assessment items.", False),
        ("MFA should be enabled for all administrator accounts.", True),
    ]
    for stmt, truth in tf_statements:
        if len(questions) >= count:
            break
        questions.append(_true_false_from_statement(stmt, truth, inferred[0] if inferred else "General"))

    for topic in inferred:
        if len(questions) >= count:
            break
        questions.append(_short_answer_from_topic(topic, resolved_difficulty))

    return questions[:count]


def build_study_plan(
    *,
    topics: list[str],
    difficulty: Difficulty,
    total_minutes: int = 10,
) -> list[StudyPlanBlock]:
    """Create a time-boxed study plan aligned to quiz topics."""
    if not topics:
        topics = ["Course review"]

    per_topic = max(2, total_minutes // len(topics))
    blocks: list[StudyPlanBlock] = [
        StudyPlanBlock(
            title="Warm-up review",
            duration_minutes=2,
            activity="Skim module summary and key terms.",
            resources=["Course outline", "Glossary"],
        ),
    ]

    for topic in topics:
        blocks.append(
            StudyPlanBlock(
                title=f"Focus: {topic}",
                duration_minutes=per_topic,
                activity=f"Re-read sections on {topic} and note one on-the-job application.",
                resources=[f"{topic} lesson", "Practice lab"],
            )
        )

    blocks.append(
        StudyPlanBlock(
            title="Practice quiz",
            duration_minutes=max(3, total_minutes - sum(b.duration_minutes for b in blocks)),
            activity="Complete generated practice questions without notes. Review answer key.",
            resources=["Quiz pack", "Answer explanations"],
        ),
    )

    if difficulty == Difficulty.HARD:
        blocks.insert(
            1,
            StudyPlanBlock(
                title="Deep dive",
                duration_minutes=3,
                activity="Map concepts to Getero admin settings and audit logs.",
                resources=["Security whitepaper", "Admin guide"],
            ),
        )

    return blocks


def build_quiz_pack(
    *,
    assessment_title: str,
    topics: list[str],
    difficulty: Difficulty = Difficulty.MEDIUM,
    excerpt: str = "",
    question_count: int = 5,
    study_minutes: int = 10,
    seed: int | None = None,
) -> QuizPack:
    """Assemble a full quiz prep pack with prompts for LLM enrichment."""
    questions = generate_quiz_questions(
        topics=topics,
        difficulty=difficulty,
        count=question_count,
        excerpt=excerpt,
        seed=seed,
    )
    study_plan = build_study_plan(topics=topics, difficulty=difficulty, total_minutes=study_minutes)

    system_prompt = TUTOR_PROMPTS["default"]
    quiz_user_prompt = TUTOR_PROMPTS["quiz_prep"].format(
        assessment_title=assessment_title,
        topics=", ".join(topics),
        difficulty=difficulty.value,
    )

    return QuizPack(
        assessment_title=assessment_title,
        topics=topics,
        difficulty=difficulty,
        questions=questions,
        study_plan=study_plan,
        system_prompt=f"{system_prompt}\n\n---\n\n{quiz_user_prompt}",
    )


def calibrate_difficulty(
    *,
    prior_scores: list[float],
    target_pass_rate: float = 0.75,
) -> Difficulty:
    """Suggest next quiz difficulty from learner's prior practice scores."""
    if not prior_scores:
        return Difficulty.EASY
    avg = sum(prior_scores) / len(prior_scores)
    if avg >= target_pass_rate + 0.15:
        return Difficulty.HARD
    if avg >= target_pass_rate - 0.10:
        return Difficulty.MEDIUM
    return Difficulty.EASY


def score_practice_response(question: QuizQuestion, response: str) -> dict[str, Any]:
    """Heuristic scoring for short-answer and MCQ practice responses."""
    normalized = response.strip().lower()
    if not normalized:
        return {"correct": False, "score": 0.0, "feedback": "No response provided."}

    if question.question_type == QuestionType.MCQ:
        correct = normalized == question.answer_key.lower()
        return {
            "correct": correct,
            "score": 1.0 if correct else 0.0,
            "feedback": question.explanation if correct else f"Review: {question.explanation}",
        }

    if question.question_type == QuestionType.TRUE_FALSE:
        correct = normalized in {question.answer_key.lower(), question.answer_key.lower()[:1]}
        return {
            "correct": correct,
            "score": 1.0 if correct else 0.0,
            "feedback": question.explanation,
        }

    # Short answer: keyword overlap heuristic
    key_tokens = set(re.findall(r"\b\w{4,}\b", question.answer_key.lower()))
    response_tokens = set(re.findall(r"\b\w{4,}\b", normalized))
    overlap = len(key_tokens & response_tokens) / max(len(key_tokens), 1)
    score = min(1.0, overlap * 1.5)
    return {
        "correct": score >= 0.5,
        "score": round(score, 2),
        "feedback": "Good start — add a concrete Getero example." if score < 0.7 else "Solid application of the concept.",
    }
