"""Offline bag-of-words / feature-hashing vectorizer for embedding demos.

Pure Python — no sklearn required. Useful for local RAG experiments, CI, and
environments without an embedding API key.
"""

from __future__ import annotations

import math
import re
from dataclasses import dataclass, field
from typing import Iterable, Sequence

_TOKEN_RE = re.compile(r"[a-z0-9]+", re.IGNORECASE)


def tokenize(text: str) -> list[str]:
    """Lowercase alphanumeric tokens."""
    return [m.group(0).lower() for m in _TOKEN_RE.finditer(text)]


def _hash_token(token: str, seed: int) -> int:
    """Stable 32-bit hash for a token (djb2 variant)."""
    h = seed & 0xFFFFFFFF
    for ch in token:
        h = ((h << 5) + h + ord(ch)) & 0xFFFFFFFF
    return h


@dataclass
class HashingVectorizer:
    """Feature-hashing text vectorizer with optional L2 normalization."""

    n_features: int = 256
    seed: int = 5381
    use_tf: bool = True
    normalize: bool = True
    _vocabulary: dict[str, int] = field(default_factory=dict, init=False, repr=False)

    def __post_init__(self) -> None:
        if self.n_features < 8:
            raise ValueError("n_features must be >= 8")

    def fit(self, documents: Iterable[str]) -> HashingVectorizer:
        """Build a bag-of-words vocabulary for diagnostics (transform still hashes)."""
        for doc in documents:
            for token in tokenize(doc):
                self._vocabulary.setdefault(token, len(self._vocabulary))
        return self

    def transform_one(self, text: str) -> list[float]:
        """Hash tokens into a dense vector of length ``n_features``."""
        counts: dict[int, float] = {}
        tokens = tokenize(text)
        if not tokens:
            return [0.0] * self.n_features

        for token in tokens:
            idx = _hash_token(token, self.seed) % self.n_features
            counts[idx] = counts.get(idx, 0.0) + 1.0

        if self.use_tf:
            vector = [counts.get(i, 0.0) for i in range(self.n_features)]
        else:
            vector = [1.0 if i in counts else 0.0 for i in range(self.n_features)]

        if self.normalize:
            return l2_normalize(vector)
        return vector

    def transform(self, texts: Sequence[str]) -> list[list[float]]:
        return [self.transform_one(t) for t in texts]

    def fit_transform(self, texts: Sequence[str]) -> list[list[float]]:
        self.fit(texts)
        return self.transform(texts)


def l2_normalize(vector: Sequence[float]) -> list[float]:
    norm = math.sqrt(sum(v * v for v in vector))
    if norm == 0:
        return list(vector)
    return [v / norm for v in vector]


def dot(a: Sequence[float], b: Sequence[float]) -> float:
    if len(a) != len(b):
        raise ValueError("Vectors must have the same length")
    return sum(x * y for x, y in zip(a, b, strict=True))


def cosine_similarity(a: Sequence[float], b: Sequence[float]) -> float:
    """Cosine similarity in [-1, 1]. Assumes vectors may be unnormalized."""
    norm_a = math.sqrt(sum(v * v for v in a))
    norm_b = math.sqrt(sum(v * v for v in b))
    if norm_a == 0 or norm_b == 0:
        return 0.0
    return dot(a, b) / (norm_a * norm_b)


def most_similar(
    query: str,
    corpus: Sequence[str],
    *,
    vectorizer: HashingVectorizer | None = None,
    top_k: int = 5,
) -> list[tuple[int, float, str]]:
    """Return top-k (index, score, text) matches for a query against a corpus."""
    if top_k < 1:
        raise ValueError("top_k must be >= 1")
    vec = vectorizer or HashingVectorizer()
    if not corpus:
        return []

    query_vec = vec.transform_one(query)
    scored: list[tuple[int, float, str]] = []
    for idx, doc in enumerate(corpus):
        score = cosine_similarity(query_vec, vec.transform_one(doc))
        scored.append((idx, score, doc))

    scored.sort(key=lambda row: row[1], reverse=True)
    return scored[:top_k]
