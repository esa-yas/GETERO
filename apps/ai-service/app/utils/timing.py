"""Latency instrumentation helpers (decorator + context manager)."""

from __future__ import annotations

import functools
import time
from types import TracebackType
from typing import Any, Awaitable, Callable, TypeVar, cast

from app.logging_config import get_logger

logger = get_logger(__name__)

F = TypeVar("F", bound=Callable[..., Any])


class Timer:
    """Context manager that records wall-clock latency and logs it.

    Example:
        >>> with Timer("rag_query") as t:
        ...     do_work()
        >>> t.elapsed_ms  # float milliseconds
    """

    def __init__(self, label: str, *, log: bool = True, **fields: Any) -> None:
        self.label = label
        self.log = log
        self.fields = fields
        self._start: float = 0.0
        self.elapsed_ms: float = 0.0

    def __enter__(self) -> "Timer":
        self._start = time.perf_counter()
        return self

    def __exit__(
        self,
        exc_type: type[BaseException] | None,
        exc: BaseException | None,
        tb: TracebackType | None,
    ) -> None:
        self.elapsed_ms = (time.perf_counter() - self._start) * 1000.0
        if self.log:
            logger.info(
                "timing",
                label=self.label,
                elapsed_ms=round(self.elapsed_ms, 3),
                ok=exc is None,
                **self.fields,
            )


def timed(label: str | None = None, **static_fields: Any) -> Callable[[F], F]:
    """Decorator logging latency of a sync or async callable.

    Args:
        label: Log label; defaults to the wrapped function's qualified name.
        **static_fields: Extra structured fields to include on every log line.
    """

    def decorator(func: F) -> F:
        event_label = label or func.__qualname__

        if _is_coroutine(func):

            @functools.wraps(func)
            async def async_wrapper(*args: Any, **kwargs: Any) -> Any:
                start = time.perf_counter()
                ok = True
                try:
                    return await cast(Callable[..., Awaitable[Any]], func)(*args, **kwargs)
                except Exception:
                    ok = False
                    raise
                finally:
                    elapsed = (time.perf_counter() - start) * 1000.0
                    logger.info(
                        "timing",
                        label=event_label,
                        elapsed_ms=round(elapsed, 3),
                        ok=ok,
                        **static_fields,
                    )

            return cast(F, async_wrapper)

        @functools.wraps(func)
        def sync_wrapper(*args: Any, **kwargs: Any) -> Any:
            start = time.perf_counter()
            ok = True
            try:
                return func(*args, **kwargs)
            except Exception:
                ok = False
                raise
            finally:
                elapsed = (time.perf_counter() - start) * 1000.0
                logger.info(
                    "timing",
                    label=event_label,
                    elapsed_ms=round(elapsed, 3),
                    ok=ok,
                    **static_fields,
                )

        return cast(F, sync_wrapper)

    return decorator


def _is_coroutine(func: Callable[..., Any]) -> bool:
    import asyncio

    return asyncio.iscoroutinefunction(func)


__all__ = ["Timer", "timed"]
