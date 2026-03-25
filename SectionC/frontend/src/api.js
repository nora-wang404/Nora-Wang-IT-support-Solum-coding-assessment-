const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

function appendFilters(params, filters) {
  if (filters.year != null && filters.year !== '') params.set('year', String(filters.year))
  if (filters.month != null && filters.month !== '') params.set('month', String(filters.month))
  if (filters.state) params.set('state', filters.state)
  if (filters.facility?.trim()) params.set('facility', filters.facility.trim())
}

export async function fetchSummary(filters) {
  const params = new URLSearchParams()
  appendFilters(params, filters)
  const q = params.toString()
  const res = await fetch(`${API_BASE}/summary${q ? `?${q}` : ''}`)
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function fetchTable(filters, page, pageSize) {
  const params = new URLSearchParams()
  appendFilters(params, filters)
  params.set('page', String(page))
  params.set('pageSize', String(pageSize))
  const res = await fetch(`${API_BASE}/table?${params}`)
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function fetchAnalysis(filters) {
  const params = new URLSearchParams()
  appendFilters(params, filters)
  const q = params.toString()
  const res = await fetch(`${API_BASE}/analysis${q ? `?${q}` : ''}`)
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

/** Load rows to derive year/month/state options for dropdowns */
export async function fetchAllRowsForOptions() {
  const params = new URLSearchParams({ page: '1', pageSize: '500' })
  const res = await fetch(`${API_BASE}/table?${params}`)
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}
