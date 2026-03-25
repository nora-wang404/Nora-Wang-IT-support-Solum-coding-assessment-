import { useCallback, useEffect, useMemo, useState } from 'react'
import FilterBar from '../components/FilterBar'
import {
  fetchAllRowsForOptions,
  fetchSummary,
  fetchTable,
} from '../api'

const emptyFilters = { year: '', month: '', state: '', facility: '' }

function parseFiltersForApi(f) {
  return {
    year: f.year === '' ? null : Number(f.year),
    month: f.month === '' ? null : Number(f.month),
    state: f.state || null,
    facility: f.facility || null,
  }
}

export default function SummaryPage() {
  const [filters, setFilters] = useState(emptyFilters)
  const [applied, setApplied] = useState(emptyFilters)
  const [options, setOptions] = useState({ years: [], states: [] })
  const [summary, setSummary] = useState(null)
  const [table, setTable] = useState(null)
  const [page, setPage] = useState(1)
  const pageSize = 10
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    fetchAllRowsForOptions()
      .then((res) => {
        if (cancelled) return
        const years = [...new Set(res.data.map((r) => r.Year))].sort((a, b) => a - b)
        const states = [...new Set(res.data.map((r) => r.State))].sort()
        setOptions({ years, states })
      })
      .catch((e) => {
        if (!cancelled) setError(String(e.message || e))
      })
    return () => {
      cancelled = true
    }
  }, [])

  const apiFilters = useMemo(() => parseFiltersForApi(applied), [applied])

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [sum, tbl] = await Promise.all([
        fetchSummary(apiFilters),
        fetchTable(apiFilters, page, pageSize),
      ])
      setSummary(sum)
      setTable(tbl)
    } catch (e) {
      setError(String(e.message || e))
      setSummary(null)
      setTable(null)
    } finally {
      setLoading(false)
    }
  }, [apiFilters, page])

  useEffect(() => {
    load()
  }, [load])

  const apply = () => {
    setApplied({ ...filters })
    setPage(1)
  }

  return (
    <div className="page">
      <h1>Summary</h1>
      <FilterBar
        filters={filters}
        onChange={setFilters}
        years={options.years}
        states={options.states}
        onApply={apply}
      />

      {error && <p className="msg error">Error: {error}</p>}
      {loading && <p className="msg">Loading…</p>}

      {!loading && !error && summary && summary.total === 0 && (
        <p className="msg">No rows match these filters.</p>
      )}

      {!loading && summary && summary.total > 0 && (
        <>
          <section className="stats">
            <div>
              <strong>Total rows</strong>
              <span>{summary.total}</span>
            </div>
            <div>
              <strong>Avg mortality</strong>
              <span>{summary.avgMortality.toFixed(2)}</span>
            </div>
            <div>
              <strong>Min</strong>
              <span>{summary.minMortality.toFixed(2)}</span>
            </div>
            <div>
              <strong>Max</strong>
              <span>{summary.maxMortality.toFixed(2)}</span>
            </div>
          </section>

          <h2>Top 10 highest mortality</h2>
          <DataTable rows={summary.top10Highest} />

          <h2>Top 10 lowest mortality</h2>
          <DataTable rows={summary.top10Lowest} />

          <h2>Data table</h2>
          {table && (
            <>
              <DataTable rows={table.data} />
              <div className="pagination">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </button>
                <span>
                  Page {table.page} of {Math.max(1, Math.ceil(table.total / table.pageSize))}{' '}
                  ({table.total} rows)
                </span>
                <button
                  type="button"
                  disabled={page * table.pageSize >= table.total}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </button>
              </div>
            </>
          )}
        </>
      )}
    </div>
  )
}

function DataTable({ rows }) {
  if (!rows?.length) return <p className="msg">No data.</p>
  return (
    <table className="data-table">
      <thead>
        <tr>
          <th>Facility</th>
          <th>State</th>
          <th>Year</th>
          <th>Month</th>
          <th>Mortality rate</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={`${r.Facility_Name}-${r.Year}-${r.Month}-${i}`}>
            <td>{r.Facility_Name}</td>
            <td>{r.State}</td>
            <td>{r.Year}</td>
            <td>{r.Month}</td>
            <td>{r.Mortality_Rate}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
