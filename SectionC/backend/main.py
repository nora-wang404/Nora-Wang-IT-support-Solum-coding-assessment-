from typing import Optional

import pandas as pd
from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware

from utils import apply_filters, load_dataframe, row_to_record

app = FastAPI(title="Mortality Analysis API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def filtered_frame(
    year: Optional[int] = None,
    month: Optional[int] = None,
    state: Optional[str] = None,
    facility: Optional[str] = None,
) -> pd.DataFrame:
    base = load_dataframe()
    return apply_filters(base, year=year, month=month, state=state, facility=facility)


@app.get("/summary")
def get_summary(
    year: Optional[int] = None,
    month: Optional[int] = None,
    state: Optional[str] = None,
    facility: Optional[str] = None,
):
    df = filtered_frame(year=year, month=month, state=state, facility=facility)
    total = int(len(df))
    if total == 0:
        return {
            "total": 0,
            "avgMortality": 0.0,
            "minMortality": 0.0,
            "maxMortality": 0.0,
            "top10Highest": [],
            "top10Lowest": [],
        }

    rates = df["Mortality_Rate"]
    top_high = df.sort_values("Mortality_Rate", ascending=False).head(10)
    top_low = df.sort_values("Mortality_Rate", ascending=True).head(10)

    return {
        "total": total,
        "avgMortality": float(rates.mean()),
        "minMortality": float(rates.min()),
        "maxMortality": float(rates.max()),
        "top10Highest": [row_to_record(r) for _, r in top_high.iterrows()],
        "top10Lowest": [row_to_record(r) for _, r in top_low.iterrows()],
    }


@app.get("/table")
def get_table(
    year: Optional[int] = None,
    month: Optional[int] = None,
    state: Optional[str] = None,
    facility: Optional[str] = None,
    page: int = Query(1, ge=1),
    pageSize: int = Query(10, ge=1, le=500),
):
    df = filtered_frame(year=year, month=month, state=state, facility=facility)
    df = df.sort_values(["Year", "Month", "Facility_Name"]).reset_index(drop=True)
    total = int(len(df))
    start = (page - 1) * pageSize
    chunk = df.iloc[start : start + pageSize]
    return {
        "data": [row_to_record(r) for _, r in chunk.iterrows()],
        "page": page,
        "pageSize": pageSize,
        "total": total,
    }


@app.get("/analysis")
def get_analysis(
    year: Optional[int] = None,
    month: Optional[int] = None,
    state: Optional[str] = None,
    facility: Optional[str] = None,
):
    df = filtered_frame(year=year, month=month, state=state, facility=facility)
    if len(df) == 0:
        return {"monthlyTrend": [], "byState": [], "distribution": []}

    monthly = (
        df.groupby("Month", as_index=False)["Mortality_Rate"]
        .mean()
        .sort_values("Month")
    )
    monthly_trend = [
        {"month": int(r.Month), "avgMortality": float(r.Mortality_Rate)}
        for r in monthly.itertuples()
    ]

    by_state_df = (
        df.groupby("State", as_index=False)["Mortality_Rate"]
        .mean()
        .sort_values("Mortality_Rate", ascending=False)
    )
    by_state = [
        {"state": str(r.State), "avgMortality": float(r.Mortality_Rate)}
        for r in by_state_df.itertuples()
    ]

    # Simple buckets for distribution chart
    bins = [0, 8, 10, 12, 14, 100]
    labels = ["0-8", "8-10", "10-12", "12-14", "14+"]
    bucketed = pd.cut(
        df["Mortality_Rate"], bins=bins, labels=labels, include_lowest=True
    )
    counts = bucketed.value_counts().reindex(labels, fill_value=0)
    distribution = [
        {"bucket": str(name), "count": int(count)} for name, count in counts.items()
    ]

    return {
        "monthlyTrend": monthly_trend,
        "byState": by_state,
        "distribution": distribution,
    }
