import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import FilterBar from '../components/FilterBar'
import {
  fetchAllRowsForOptions,
  fetchAnalysis,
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

export default function AnalysisPage() {
  const [filters, setFilters] = useState(emptyFilters)
  const [applied, setApplied] = useState(emptyFilters)
  const [options, setOptions] = useState({ years: [], states: [] })
  const [analysis, setAnalysis] = useState(null)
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
      const data = await fetchAnalysis(apiFilters)
      setAnalysis(data)
    } catch (e) {
      setError(String(e.message || e))
      setAnalysis(null)
    } finally {
      setLoading(false)
    }
  }, [apiFilters])

  useEffect(() => {
    load()
  }, [load])

  const apply = () => setApplied({ ...filters })

  const empty =
    !loading &&
    analysis &&
    !analysis.monthlyTrend?.length &&
    !analysis.byState?.length

  return (
    <div className="page">
      <h1>Analysis</h1>
      <FilterBar
        filters={filters}
        onChange={setFilters}
        years={options.years}
        states={options.states}
        onApply={apply}
      />

      {error && <p className="msg error">Error: {error}</p>}
      {loading && <p className="msg">Loading…</p>}
      {empty && <p className="msg">No rows match these filters.</p>}

      {!loading && analysis && !empty && (
        <div className="charts">
          <section>
            <h2>Monthly trend (average mortality)</h2>
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={analysis.monthlyTrend}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" label={{ value: 'Month', position: 'bottom' }} />
                  <YAxis label={{ value: 'Avg rate', angle: -90, position: 'insideLeft' }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="avgMortality" stroke="#2563eb" dot />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section>
            <h2>Mortality by state (average)</h2>
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={analysis.byState}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="state" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="avgMortality" fill="#7c3aed" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section>
            <h2>Mortality distribution (row counts by bucket)</h2>
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={analysis.distribution}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="bucket" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#0d9488" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
