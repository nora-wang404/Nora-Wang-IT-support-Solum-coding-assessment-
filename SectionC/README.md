# Mortality analysis (Section B)

Small full-stack app to filter and visualize dialysis-facility mortality rows from a local CSV (no database).

## Tech stack

- **Backend:** FastAPI, pandas, Uvicorn
- **Frontend:** React, Vite, React Router, Recharts

## Project layout

```
SectionB/
  data.csv          # source data (Facility_Name, State, Year, Month, Mortality_Rate)
  backend/          # FastAPI app
  frontend/         # Vite + React UI
  README.md
```

## Run the backend

From a terminal:

```bash
cd SectionB/backend
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

API base URL: `http://127.0.0.1:8000` (endpoints: `/summary`, `/table`, `/analysis`).

## Run the frontend

In another terminal:

```bash
cd SectionB/frontend
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`). The UI calls the API at `http://127.0.0.1:8000` by default.

To point at another API host, create `frontend/.env`:

```env
VITE_API_URL=http://127.0.0.1:8000
```

## Pages

- **Summary:** filters, aggregate stats, top 10 high/low tables, paginated data table
- **Analysis:** monthly trend, averages by state, mortality rate bucket counts
