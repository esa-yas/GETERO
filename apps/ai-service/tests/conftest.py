"""Pytest configuration for Getero AI service."""

from __future__ import annotations

import os

# Defaults applied before app imports in test modules.
os.environ.setdefault("ENVIRONMENT", "test")
os.environ.setdefault("AI_AUTH_DISABLED", "true")
os.environ.setdefault("VECTOR_STORE_BACKEND", "memory")
