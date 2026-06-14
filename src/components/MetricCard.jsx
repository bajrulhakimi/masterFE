function MetricCard({ icon, tone, value, label, sub, pill }) {
  return (
    <div className="metric-card">
      <div className="metric-top">
        <div className={`metric-icon icon-${tone}`}>{icon}</div>
        <span className={`pill pill-${tone === 'amber' ? 'warn' : tone === 'red' ? 'danger' : tone === 'green' ? 'ok' : 'info'}`}>
          {pill}
        </span>
      </div>
      <div className="metric-val">{value}</div>
      <div className="metric-label">{label}</div>
      <div className="metric-sub">{sub}</div>
    </div>
  )
}

export default MetricCard
