"""CSV loading and shared filtering for mortality data."""

from pathlib import Path
from typing import Any, Optional

import pandas as pd

# data.csv sits next to the backend/ folder (SectionB root)
CSV_PATH = Path(__file__).resolve().parent.parent / "data.csv"

_df_cache: Optional[pd.DataFrame] = None


def load_dataframe() -> pd.DataFrame:
    """Load CSV once and cache in memory."""
    global _df_cache
    if _df_cache is None:
        _df_cache = pd.read_csv(CSV_PATH)
        _df_cache["Year"] = _df_cache["Year"].astype(int)
        _df_cache["Month"] = _df_cache["Month"].astype(int)
        _df_cache["Mortality_Rate"] = _df_cache["Mortality_Rate"].astype(float)
    return _df_cache.copy()


def apply_filters(
    df: pd.DataFrame,
    year: Optional[int] = None,
    month: Optional[int] = None,
    state: Optional[str] = None,
    facility: Optional[str] = None,
) -> pd.DataFrame:
    """
    Apply optional filters. Facility uses case-insensitive partial match.
    Returns a copy of the filtered frame.
    """
    out = df
    if year is not None:
        out = out[out["Year"] == year]
    if month is not None:
        out = out[out["Month"] == month]
    if state is not None and state.strip():
        out = out[out["State"] == state]
    if facility is not None and facility.strip():
        needle = facility.strip()
        out = out[out["Facility_Name"].str.contains(needle, case=False, na=False)]
    return out.copy()


def row_to_record(row: pd.Series) -> dict[str, Any]:
    """Convert a DataFrame row to JSON-serializable dict."""
    return {
        "Facility_Name": str(row["Facility_Name"]),
        "State": str(row["State"]),
        "Year": int(row["Year"]),
        "Month": int(row["Month"]),
        "Mortality_Rate": float(row["Mortality_Rate"]),
    }
