"""Fuzzy record linkage and deduplication for CRM and directory data.

Pure-Python string similarity without external ML dependencies. Supports
blocking, pairwise scoring, and cluster-based merge recommendations.
"""

from __future__ import annotations

import re
import unicodedata
from dataclasses import dataclass, field
from enum import Enum
from typing import Any


class MatchStrength(str, Enum):
    EXACT = "exact"
    STRONG = "strong"
    PROBABLE = "probable"
    WEAK = "weak"
    NONE = "none"


@dataclass(slots=True)
class FieldScore:
    field: str
    score: float
    method: str
    left: str
    right: str


@dataclass(slots=True)
class RecordMatch:
    left_id: str
    right_id: str
    score: float
    strength: MatchStrength
    field_scores: list[FieldScore] = field(default_factory=list)
    merge_recommended: bool = False

    def to_dict(self) -> dict[str, Any]:
        return {
            "left_id": self.left_id,
            "right_id": self.right_id,
            "score": round(self.score, 4),
            "strength": self.strength.value,
            "merge_recommended": self.merge_recommended,
            "field_scores": [
                {
                    "field": f.field,
                    "score": round(f.score, 4),
                    "method": f.method,
                    "left": f.left,
                    "right": f.right,
                }
                for f in self.field_scores
            ],
        }


@dataclass(slots=True)
class DedupeCluster:
    cluster_id: str
    record_ids: list[str]
    canonical_id: str
    avg_internal_score: float

    def to_dict(self) -> dict[str, Any]:
        return {
            "cluster_id": self.cluster_id,
            "record_ids": self.record_ids,
            "canonical_id": self.canonical_id,
            "avg_internal_score": round(self.avg_internal_score, 4),
            "size": len(self.record_ids),
        }


@dataclass(slots=True)
class DedupeResult:
    matches: list[RecordMatch] = field(default_factory=list)
    clusters: list[DedupeCluster] = field(default_factory=list)

    def to_dict(self) -> dict[str, Any]:
        return {
            "match_count": len(self.matches),
            "cluster_count": len(self.clusters),
            "matches": [m.to_dict() for m in self.matches],
            "clusters": [c.to_dict() for c in self.clusters],
        }


DEFAULT_FIELD_WEIGHTS: dict[str, float] = {
    "email": 0.35,
    "name": 0.25,
    "phone": 0.15,
    "company": 0.15,
    "domain": 0.10,
}


def normalize_text(value: str) -> str:
    """Lowercase, strip accents, collapse whitespace."""
    if not value:
        return ""
    nfkd = unicodedata.normalize("NFKD", value)
    ascii_text = "".join(c for c in nfkd if not unicodedata.combining(c))
    cleaned = re.sub(r"[^\w\s@.+-]", " ", ascii_text.lower())
    return re.sub(r"\s+", " ", cleaned).strip()


def normalize_email(email: str) -> str:
    return normalize_text(email)


def normalize_phone(phone: str) -> str:
    return re.sub(r"\D", "", phone)


def extract_domain(email: str) -> str:
    parts = normalize_email(email).split("@")
    return parts[1] if len(parts) == 2 else ""


def blocking_key(record: dict[str, Any], fields: list[str] | None = None) -> str:
    """Generate a blocking key to reduce pairwise comparisons."""
    use_fields = fields or ["email", "name", "phone"]
    parts: list[str] = []
    for f in use_fields:
        val = str(record.get(f, "") or "")
        if f == "email":
            domain = extract_domain(val)
            parts.append(domain[:20] if domain else val[:3])
        elif f == "phone":
            digits = normalize_phone(val)
            parts.append(digits[:6] if len(digits) >= 6 else digits)
        elif f == "name":
            tokens = normalize_text(val).split()
            parts.append(tokens[0][:4] if tokens else "")
        else:
            parts.append(normalize_text(val)[:4])
    return "|".join(p for p in parts if p) or "unknown"


def levenshtein_distance(a: str, b: str) -> int:
    if a == b:
        return 0
    if not a:
        return len(b)
    if not b:
        return len(a)
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        curr = [i]
        for j, cb in enumerate(b, 1):
            cost = 0 if ca == cb else 1
            curr.append(min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost))
        prev = curr
    return prev[-1]


def ratio_similarity(a: str, b: str) -> float:
    """Normalized Levenshtein similarity in [0, 1]."""
    a_norm, b_norm = normalize_text(a), normalize_text(b)
    if not a_norm and not b_norm:
        return 1.0
    if not a_norm or not b_norm:
        return 0.0
    if a_norm == b_norm:
        return 1.0
    dist = levenshtein_distance(a_norm, b_norm)
    return 1.0 - dist / max(len(a_norm), len(b_norm))


def jaro_winkler(a: str, b: str, prefix_scale: float = 0.1) -> float:
    """Jaro-Winkler similarity for short strings like names."""
    a_norm, b_norm = normalize_text(a), normalize_text(b)
    if a_norm == b_norm:
        return 1.0
    if not a_norm or not b_norm:
        return 0.0

    len_a, len_b = len(a_norm), len(b_norm)
    match_dist = max(len_a, len_b) // 2 - 1
    a_matches = [False] * len_a
    b_matches = [False] * len_b
    matches = 0

    for i in range(len_a):
        start = max(0, i - match_dist)
        end = min(i + match_dist + 1, len_b)
        for j in range(start, end):
            if b_matches[j] or a_norm[i] != b_norm[j]:
                continue
            a_matches[i] = b_matches[j] = True
            matches += 1
            break

    if matches == 0:
        return 0.0

    k = transpositions = 0
    for i in range(len_a):
        if not a_matches[i]:
            continue
        while not b_matches[k]:
            k += 1
        if a_norm[i] != b_norm[k]:
            transpositions += 1
        k += 1

    jaro = (
        matches / len_a
        + matches / len_b
        + (matches - transpositions / 2) / matches
    ) / 3

    prefix = 0
    for ca, cb in zip(a_norm, b_norm):
        if ca != cb:
            break
        prefix += 1
        if prefix >= 4:
            break

    return min(1.0, jaro + prefix * prefix_scale * (1 - jaro))


def token_set_ratio(a: str, b: str) -> float:
    """Compare sorted token sets — robust to word order changes."""
    tokens_a = set(normalize_text(a).split())
    tokens_b = set(normalize_text(b).split())
    if not tokens_a and not tokens_b:
        return 1.0
    if not tokens_a or not tokens_b:
        return 0.0
    intersection = tokens_a & tokens_b
    union = tokens_a | tokens_b
    return len(intersection) / len(union)


def score_field(field: str, left: str, right: str) -> FieldScore:
    left_s, right_s = str(left or ""), str(right or "")
    if field == "email":
        ln, rn = normalize_email(left_s), normalize_email(right_s)
        if ln == rn and ln:
            score, method = 1.0, "exact"
        elif ln and rn and extract_domain(ln) == extract_domain(rn):
            score, method = 0.7, "domain_match"
        else:
            score, method = ratio_similarity(ln, rn), "levenshtein"
    elif field == "phone":
        ln, rn = normalize_phone(left_s), normalize_phone(right_s)
        if ln == rn and ln:
            score, method = 1.0, "exact"
        elif ln and rn and (ln.endswith(rn) or rn.endswith(ln)):
            score, method = 0.85, "suffix"
        else:
            score, method = ratio_similarity(ln, rn), "levenshtein"
    elif field in {"name", "company"}:
        jw = jaro_winkler(left_s, right_s)
        ts = token_set_ratio(left_s, right_s)
        score = max(jw, ts)
        method = "jaro_winkler" if jw >= ts else "token_set"
    else:
        score, method = ratio_similarity(left_s, right_s), "levenshtein"

    return FieldScore(field=field, score=score, method=method, left=left_s, right=right_s)


def _strength(score: float) -> MatchStrength:
    if score >= 0.98:
        return MatchStrength.EXACT
    if score >= 0.85:
        return MatchStrength.STRONG
    if score >= 0.70:
        return MatchStrength.PROBABLE
    if score >= 0.50:
        return MatchStrength.WEAK
    return MatchStrength.NONE


def compare_records(
    left: dict[str, Any],
    right: dict[str, Any],
    *,
    fields: list[str] | None = None,
    weights: dict[str, float] | None = None,
    id_field: str = "id",
) -> RecordMatch:
    """Score similarity between two records."""
    compare_fields = fields or list(DEFAULT_FIELD_WEIGHTS.keys())
    field_weights = weights or DEFAULT_FIELD_WEIGHTS

    field_scores: list[FieldScore] = []
    weighted_sum = 0.0
    weight_total = 0.0

    for f in compare_fields:
        w = field_weights.get(f, 0.1)
        fs = score_field(f, str(left.get(f, "")), str(right.get(f, "")))
        field_scores.append(fs)
        if fs.left or fs.right:
            weighted_sum += fs.score * w
            weight_total += w

    score = weighted_sum / weight_total if weight_total else 0.0
    strength = _strength(score)
    return RecordMatch(
        left_id=str(left.get(id_field, "")),
        right_id=str(right.get(id_field, "")),
        score=score,
        strength=strength,
        field_scores=field_scores,
        merge_recommended=strength in {MatchStrength.EXACT, MatchStrength.STRONG},
    )


def find_duplicates(
    records: list[dict[str, Any]],
    *,
    threshold: float = 0.70,
    fields: list[str] | None = None,
    id_field: str = "id",
) -> DedupeResult:
    """Find duplicate pairs and clusters within a record set."""
    blocks: dict[str, list[dict[str, Any]]] = {}
    for record in records:
        key = blocking_key(record, fields)
        blocks.setdefault(key, []).append(record)

    matches: list[RecordMatch] = []
    seen_pairs: set[tuple[str, str]] = set()

    for block_records in blocks.values():
        n = len(block_records)
        for i in range(n):
            for j in range(i + 1, n):
                left, right = block_records[i], block_records[j]
                match = compare_records(left, right, fields=fields, id_field=id_field)
                if match.score < threshold:
                    continue
                pair = tuple(sorted([match.left_id, match.right_id]))
                if pair in seen_pairs:
                    continue
                seen_pairs.add(pair)
                matches.append(match)

    matches.sort(key=lambda m: m.score, reverse=True)
    clusters = _build_clusters(matches, threshold=threshold)
    return DedupeResult(matches=matches, clusters=clusters)


def _build_clusters(matches: list[RecordMatch], *, threshold: float) -> list[DedupeCluster]:
    """Union-find clustering from match edges above threshold."""
    parent: dict[str, str] = {}

    def find(x: str) -> str:
        parent.setdefault(x, x)
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    def union(a: str, b: str) -> None:
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[rb] = ra

    strong_matches = [m for m in matches if m.score >= threshold]
    for m in strong_matches:
        union(m.left_id, m.right_id)

    groups: dict[str, list[str]] = {}
    for m in strong_matches:
        for rid in (m.left_id, m.right_id):
            root = find(rid)
            groups.setdefault(root, [])
            if rid not in groups[root]:
                groups[root].append(rid)

    clusters: list[DedupeCluster] = []
    for idx, (root, members) in enumerate(groups.items()):
        if len(members) < 2:
            continue
        internal_scores = [
            m.score
            for m in strong_matches
            if m.left_id in members and m.right_id in members
        ]
        avg = sum(internal_scores) / len(internal_scores) if internal_scores else 0.0
        canonical = sorted(members)[0]
        clusters.append(
            DedupeCluster(
                cluster_id=f"cluster_{idx + 1}",
                record_ids=sorted(members),
                canonical_id=canonical,
                avg_internal_score=avg,
            )
        )

    return sorted(clusters, key=lambda c: -len(c.record_ids))
