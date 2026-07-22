"""Application error hierarchy with HTTP status mapping.

These ``AppError`` types provide a consistent, typed way to raise domain errors
that carry an HTTP status code and a stable machine-readable ``error_code``.
Convert them to FastAPI ``HTTPException`` at the route boundary via
:meth:`AppError.to_http_exception`.
"""

from __future__ import annotations

from typing import Any

from fastapi import HTTPException


class AppError(Exception):
    """Base class for Getero AI service errors.

    Attributes:
        status_code: HTTP status code associated with the error.
        error_code: Stable, machine-readable identifier for the error class.
        detail: Human-readable description of what went wrong.
        context: Optional structured metadata for logging/debugging.
    """

    status_code: int = 500
    error_code: str = "internal_error"

    def __init__(
        self,
        detail: str,
        *,
        status_code: int | None = None,
        error_code: str | None = None,
        context: dict[str, Any] | None = None,
    ) -> None:
        super().__init__(detail)
        self.detail = detail
        if status_code is not None:
            self.status_code = status_code
        if error_code is not None:
            self.error_code = error_code
        self.context: dict[str, Any] = context or {}

    def to_dict(self) -> dict[str, Any]:
        """Serialize the error into a JSON-friendly payload."""
        payload: dict[str, Any] = {
            "detail": self.detail,
            "error_code": self.error_code,
            "status_code": self.status_code,
        }
        if self.context:
            payload["context"] = self.context
        return payload

    def to_http_exception(self) -> HTTPException:
        """Convert to a FastAPI ``HTTPException`` preserving status + code."""
        return HTTPException(
            status_code=self.status_code,
            detail={"detail": self.detail, "error_code": self.error_code, **(
                {"context": self.context} if self.context else {}
            )},
        )


class BadRequestError(AppError):
    status_code = 400
    error_code = "bad_request"


class ValidationAppError(AppError):
    status_code = 422
    error_code = "validation_error"


class UnauthorizedError(AppError):
    status_code = 401
    error_code = "unauthorized"


class ForbiddenError(AppError):
    status_code = 403
    error_code = "forbidden"


class NotFoundError(AppError):
    status_code = 404
    error_code = "not_found"


class ConflictError(AppError):
    status_code = 409
    error_code = "conflict"


class RateLimitError(AppError):
    status_code = 429
    error_code = "rate_limited"


class UpstreamError(AppError):
    status_code = 502
    error_code = "upstream_error"


__all__ = [
    "AppError",
    "BadRequestError",
    "ValidationAppError",
    "UnauthorizedError",
    "ForbiddenError",
    "NotFoundError",
    "ConflictError",
    "RateLimitError",
    "UpstreamError",
]
