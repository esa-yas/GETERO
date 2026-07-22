"""Anomaly detection for business metric time series.

Pure-Python implementations of common statistical detectors used by the
analytics and alerting pipelines. Designed to run without scipy/numpy so CI
and the FastAPI service share the same code path.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from enum import Enum
from statistics import mean, pstdev
from typing import Sequence

Number = float | int


class AnomalySeverity(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


@dataclass(slots=True)
class AnomalyPoint:
    """A single observation flagged as anomalous."""

    index: int
    value: float
    score: float
    severity: AnomalySeverity
    reason: str
    expected: float | None = None
    lower: float | None = None
    upper: float | None = None


@dataclass(slots=True)
class AnomalyReport:
    """Result of running a detector over a series."""

    method: str
    anomalies: list[AnomalyPoint] = field(default_factory=list)
    series_length: int = 0
    threshold: float = 0.0

    @property
    def count(self) -> int:
        return len(self.anomalies)

    @property
    def has_critical(self) -> bool:
        return any(a.severity == AnomalySeverity.CRITICAL for a in self.anomalies)

    def to_dict(self) -> dict:
        return {
            "method": self.method,
            "series_length": self.series_length,
            "threshold": self.threshold,
            "count": self.count,
            "has_critical": self.has_critical,
            "anomalies": [
                {
                    "index": a.index,
                    "value": a.value,
                    "score": a.score,
                    "severity": a.severity.value,
                    "reason": a.reason,
                    "expected": a.expected,
                    "lower": a.lower,
                    "upper": a.upper,
                }
                for a in self.anomalies
            ],
        }


def _as_floats(series: Sequence[Number]) -> list[float]:
    return [float(v) for v in series]


def _severity_from_z(z: float) -> AnomalySeverity:
    az = abs(z)
    if az >= 4.0:
        return AnomalySeverity.CRITICAL
    if az >= 3.0:
        return AnomalySeverity.HIGH
    if az >= 2.5:
        return AnomalySeverity.MEDIUM
    return AnomalySeverity.LOW


def zscore_detect(
    series: Sequence[Number],
    *,
    threshold: float = 3.0,
) -> AnomalyReport:
    """Flag points whose |z-score| exceeds ``threshold``.

    Uses population mean/stdev over the full series. Suitable for roughly
    stationary metrics (e.g. daily login counts) rather than trending series.
    """
    values = _as_floats(series)
    report = AnomalyReport(method="zscore", series_length=len(values), threshold=threshold)
    if len(values) < 3:
        return report

    mu = mean(values)
    sigma = pstdev(values)
    if sigma == 0:
        return report

    for i, v in enumerate(values):
        z = (v - mu) / sigma
        if abs(z) >= threshold:
            report.anomalies.append(
                AnomalyPoint(
                    index=i,
                    value=v,
                    score=abs(z),
                    severity=_severity_from_z(z),
                    reason=f"z-score {z:.2f} exceeds ±{threshold}",
                    expected=mu,
                    lower=mu - threshold * sigma,
                    upper=mu + threshold * sigma,
                )
            )
    return report


def rolling_zscore_detect(
    series: Sequence[Number],
    *,
    window: int = 14,
    threshold: float = 3.0,
) -> AnomalyReport:
    """Z-score against a trailing window — better for slowly drifting metrics."""
    values = _as_floats(series)
    report = AnomalyReport(
        method="rolling_zscore",
        series_length=len(values),
        threshold=threshold,
    )
    if window < 3 or len(values) <= window:
        return report

    for i in range(window, len(values)):
        hist = values[i - window : i]
        mu = mean(hist)
        sigma = pstdev(hist)
        if sigma == 0:
            continue
        v = values[i]
        z = (v - mu) / sigma
        if abs(z) >= threshold:
            report.anomalies.append(
                AnomalyPoint(
                    index=i,
                    value=v,
                    score=abs(z),
                    severity=_severity_from_z(z),
                    reason=f"rolling z-score {z:.2f} over window={window}",
                    expected=mu,
                    lower=mu - threshold * sigma,
                    upper=mu + threshold * sigma,
                )
            )
    return report


def iqr_detect(
    series: Sequence[Number],
    *,
    k: float = 1.5,
) -> AnomalyReport:
    """Tukey fences using interquartile range."""
    values = _as_floats(series)
    report = AnomalyReport(method="iqr", series_length=len(values), threshold=k)
    if len(values) < 4:
        return report

    ordered = sorted(values)
    n = len(ordered)
    q1 = ordered[n // 4]
    q3 = ordered[(3 * n) // 4]
    iqr = q3 - q1
    lower = q1 - k * iqr
    upper = q3 + k * iqr

    for i, v in enumerate(values):
        if v < lower or v > upper:
            distance = min(abs(v - lower), abs(v - upper)) if iqr else abs(v - mean(values))
            score = distance / iqr if iqr else 0.0
            severity = (
                AnomalySeverity.HIGH
                if score >= 2
                else AnomalySeverity.MEDIUM
                if score >= 1
                else AnomalySeverity.LOW
            )
            report.anomalies.append(
                AnomalyPoint(
                    index=i,
                    value=v,
                    score=score,
                    severity=severity,
                    reason=f"outside Tukey fences [{lower:.2f}, {upper:.2f}]",
                    expected=(q1 + q3) / 2,
                    lower=lower,
                    upper=upper,
                )
            )
    return report


def percent_change_detect(
    series: Sequence[Number],
    *,
    threshold_pct: float = 25.0,
) -> AnomalyReport:
    """Flag period-over-period percent changes larger than ``threshold_pct``."""
    values = _as_floats(series)
    report = AnomalyReport(
        method="percent_change",
        series_length=len(values),
        threshold=threshold_pct,
    )
    for i in range(1, len(values)):
        prev = values[i - 1]
        if prev == 0:
            continue
        pct = ((values[i] - prev) / abs(prev)) * 100.0
        if abs(pct) >= threshold_pct:
            severity = (
                AnomalySeverity.CRITICAL
                if abs(pct) >= 75
                else AnomalySeverity.HIGH
                if abs(pct) >= 50
                else AnomalySeverity.MEDIUM
            )
            report.anomalies.append(
                AnomalyPoint(
                    index=i,
                    value=values[i],
                    score=abs(pct),
                    severity=severity,
                    reason=f"{pct:+.1f}% change vs previous period",
                    expected=prev,
                )
            )
    return report


def detect_all(
    series: Sequence[Number],
    *,
    z_threshold: float = 3.0,
    window: int = 14,
    iqr_k: float = 1.5,
    pct_threshold: float = 25.0,
) -> dict[str, AnomalyReport]:
    """Run the standard detector suite and return a keyed map of reports."""
    return {
        "zscore": zscore_detect(series, threshold=z_threshold),
        "rolling_zscore": rolling_zscore_detect(series, window=window, threshold=z_threshold),
        "iqr": iqr_detect(series, k=iqr_k),
        "percent_change": percent_change_detect(series, threshold_pct=pct_threshold),
    }
