"""Pure-Python time-series forecasting utilities.

These functions intentionally avoid heavy dependencies so they run offline in
CI and unit tests. They operate on plain Python ``float`` sequences and return
plain Python values. All math is implemented from first principles.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Sequence

Number = float | int


@dataclass(slots=True)
class LinearFit:
    """Ordinary least-squares fit of ``y = intercept + slope * x``.

    Attributes:
        slope: Estimated slope (change in y per unit x).
        intercept: Estimated y value at ``x = 0``.
        r_squared: Coefficient of determination in ``[0, 1]``.
        n: Number of observations used for the fit.
    """

    slope: float
    intercept: float
    r_squared: float
    n: int

    def predict(self, x: float) -> float:
        """Predict ``y`` for a given ``x`` using the fitted line."""
        return self.intercept + self.slope * x


def _as_floats(series: Sequence[Number]) -> list[float]:
    return [float(v) for v in series]


def moving_average(series: Sequence[Number], window: int) -> list[float]:
    """Compute the simple moving average (SMA) of ``series``.

    Args:
        series: Sequence of numeric observations.
        window: Size of the trailing averaging window (must be >= 1).

    Returns:
        A list of length ``len(series) - window + 1`` containing the SMA.

    Raises:
        ValueError: If ``window`` is not positive or exceeds the series length.
    """
    values = _as_floats(series)
    if window < 1:
        raise ValueError("window must be >= 1")
    if window > len(values):
        raise ValueError("window must not exceed the length of the series")

    result: list[float] = []
    running = sum(values[:window])
    result.append(running / window)
    for i in range(window, len(values)):
        running += values[i] - values[i - window]
        result.append(running / window)
    return result


def linear_regression(series: Sequence[Number]) -> LinearFit:
    """Fit an OLS trend line to ``series`` using ``x = 0, 1, ..., n-1``.

    Args:
        series: Sequence of numeric observations (needs at least 2 points).

    Returns:
        A :class:`LinearFit` describing the fitted line.

    Raises:
        ValueError: If fewer than two observations are supplied.
    """
    y = _as_floats(series)
    n = len(y)
    if n < 2:
        raise ValueError("linear_regression requires at least 2 observations")

    xs = list(range(n))
    mean_x = sum(xs) / n
    mean_y = sum(y) / n

    ss_xx = sum((x - mean_x) ** 2 for x in xs)
    ss_xy = sum((x - mean_x) * (yi - mean_y) for x, yi in zip(xs, y, strict=True))

    slope = ss_xy / ss_xx if ss_xx else 0.0
    intercept = mean_y - slope * mean_x

    ss_tot = sum((yi - mean_y) ** 2 for yi in y)
    ss_res = sum((yi - (intercept + slope * x)) ** 2 for x, yi in zip(xs, y, strict=True))
    if ss_tot == 0:
        # A perfectly flat series is perfectly explained by a flat line.
        r_squared = 1.0
    else:
        r_squared = 1.0 - (ss_res / ss_tot)

    return LinearFit(slope=slope, intercept=intercept, r_squared=r_squared, n=n)


def linear_regression_forecast(series: Sequence[Number], horizon: int) -> list[float]:
    """Forecast ``horizon`` future points using an OLS linear trend.

    The forecast continues the fitted line at ``x = n, n+1, ..., n+horizon-1``.

    Args:
        series: Historical observations.
        horizon: Number of future steps to predict (must be >= 1).

    Returns:
        A list of ``horizon`` predicted values.

    Raises:
        ValueError: If ``horizon < 1`` or the series is too short to fit.
    """
    if horizon < 1:
        raise ValueError("horizon must be >= 1")
    fit = linear_regression(series)
    n = fit.n
    return [fit.predict(n + step) for step in range(horizon)]


def seasonal_naive(
    series: Sequence[Number],
    season_length: int,
    horizon: int,
) -> list[float]:
    """Forecast using the seasonal-naive method (repeat the last season).

    Each future value equals the observation from the same position one full
    season earlier.

    Args:
        series: Historical observations.
        season_length: Number of steps in one season (e.g. 7 for weekly).
        horizon: Number of future steps to predict.

    Returns:
        A list of ``horizon`` predicted values.

    Raises:
        ValueError: If arguments are non-positive or the series is shorter than
            one full season.
    """
    values = _as_floats(series)
    if season_length < 1:
        raise ValueError("season_length must be >= 1")
    if horizon < 1:
        raise ValueError("horizon must be >= 1")
    if len(values) < season_length:
        raise ValueError("series must contain at least one full season")

    last_season = values[-season_length:]
    return [last_season[step % season_length] for step in range(horizon)]


def moving_average_forecast(
    series: Sequence[Number],
    window: int,
    horizon: int,
) -> list[float]:
    """Forecast ``horizon`` steps by projecting the last moving-average value.

    This is a flat (naive) projection: every forecast point equals the most
    recent moving-average value. Useful as a robust baseline.

    Args:
        series: Historical observations.
        window: Moving-average window size.
        horizon: Number of future steps to predict.

    Returns:
        A list of ``horizon`` identical values (the latest SMA).
    """
    if horizon < 1:
        raise ValueError("horizon must be >= 1")
    ma = moving_average(series, window)
    latest = ma[-1]
    return [latest for _ in range(horizon)]


def mean(series: Sequence[Number]) -> float:
    """Arithmetic mean; returns ``0.0`` for an empty series."""
    values = _as_floats(series)
    return sum(values) / len(values) if values else 0.0


def stddev(series: Sequence[Number]) -> float:
    """Population standard deviation; returns ``0.0`` for < 2 points."""
    values = _as_floats(series)
    if len(values) < 2:
        return 0.0
    mu = mean(values)
    variance = sum((v - mu) ** 2 for v in values) / len(values)
    return variance**0.5


def summarize_series(series: Sequence[Number]) -> dict[str, float]:
    """Return simple descriptive statistics for ``series``."""
    values = _as_floats(series)
    if not values:
        return {"count": 0.0, "min": 0.0, "max": 0.0, "mean": 0.0, "stddev": 0.0}
    return {
        "count": float(len(values)),
        "min": min(values),
        "max": max(values),
        "mean": mean(values),
        "stddev": stddev(values),
    }


__all__ = [
    "LinearFit",
    "moving_average",
    "moving_average_forecast",
    "linear_regression",
    "linear_regression_forecast",
    "seasonal_naive",
    "mean",
    "stddev",
    "summarize_series",
]
