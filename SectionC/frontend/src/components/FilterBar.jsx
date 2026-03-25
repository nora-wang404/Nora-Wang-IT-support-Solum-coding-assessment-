const MONTHS = [
  { value: '', label: 'All months' },
  ...Array.from({ length: 12 }, (_, i) => ({
    value: String(i + 1),
    label: String(i + 1),
  })),
]

export default function FilterBar({
  filters,
  onChange,
  years = [],
  states = [],
  onApply,
}) {
  return (
    <div className="filter-bar">
      <label>
        Year
        <select
          value={filters.year}
          onChange={(e) => onChange({ ...filters, year: e.target.value })}
        >
          <option value="">All years</option>
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
      </label>
      <label>
        Month
        <select
          value={filters.month}
          onChange={(e) => onChange({ ...filters, month: e.target.value })}
        >
          {MONTHS.map((m) => (
            <option key={m.label} value={m.value}>
              {m.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        State
        <select
          value={filters.state}
          onChange={(e) => onChange({ ...filters, state: e.target.value })}
        >
          <option value="">All states</option>
          {states.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </label>
      <label className="facility-search">
        Facility
        <input
          type="search"
          placeholder="Partial name…"
          value={filters.facility}
          onChange={(e) => onChange({ ...filters, facility: e.target.value })}
        />
      </label>
      {onApply && (
        <button type="button" className="btn-apply" onClick={onApply}>
          Apply filters
        </button>
      )}
    </div>
  )
}
