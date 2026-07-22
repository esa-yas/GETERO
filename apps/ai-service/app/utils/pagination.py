"""Generic, typed pagination helpers used across list endpoints."""

from __future__ import annotations

from typing import Generic, Sequence, TypeVar

from pydantic import BaseModel, Field

T = TypeVar("T")

MAX_PAGE_SIZE = 200


class PageParams(BaseModel):
    """Request-side pagination parameters."""

    page: int = Field(default=1, ge=1)
    page_size: int = Field(default=20, ge=1, le=MAX_PAGE_SIZE)

    @property
    def offset(self) -> int:
        """Zero-based offset of the first item on this page."""
        return (self.page - 1) * self.page_size

    @property
    def limit(self) -> int:
        return self.page_size


class PageMeta(BaseModel):
    """Metadata describing a single page within a larger result set."""

    page: int
    page_size: int
    total_items: int
    total_pages: int
    has_next: bool
    has_previous: bool


class Page(BaseModel, Generic[T]):
    """A single page of ``items`` plus navigation metadata."""

    items: list[T]
    meta: PageMeta


def paginate(items: Sequence[T], *, page: int = 1, page_size: int = 20) -> Page[T]:
    """Slice ``items`` into a :class:`Page`.

    Args:
        items: The full, already-materialized sequence to paginate.
        page: 1-based page number.
        page_size: Number of items per page (clamped to ``MAX_PAGE_SIZE``).

    Returns:
        A :class:`Page` containing the requested slice and computed metadata.
    """
    page = max(1, page)
    page_size = max(1, min(page_size, MAX_PAGE_SIZE))

    total_items = len(items)
    total_pages = (total_items + page_size - 1) // page_size if total_items else 0

    start = (page - 1) * page_size
    end = start + page_size
    window = list(items[start:end])

    meta = PageMeta(
        page=page,
        page_size=page_size,
        total_items=total_items,
        total_pages=total_pages,
        has_next=end < total_items,
        has_previous=page > 1 and start < total_items,
    )
    return Page(items=window, meta=meta)


__all__ = ["PageParams", "PageMeta", "Page", "paginate", "MAX_PAGE_SIZE"]
