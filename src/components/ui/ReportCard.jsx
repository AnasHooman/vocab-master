export default function ReportCard({ title, value, icon, trend, color }) {
  return (
    <div className={`stat-card glass-card border-${color}`}>
      <div className="stat-icon">{icon}</div>
      <div className="stat-details">
        <p className="stat-label">{title}</p>
        <h2 className="stat-value">{value}</h2>
        <span className="stat-trend">{trend}</span>
      </div>
    </div>
  )
}
