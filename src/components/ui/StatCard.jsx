export default function StatCard({ label, value, trend, icon, color }) {
  return (
    <div className={`stat-card glass-card border-${color}`}>
      <div className="stat-icon">{icon}</div>
      <div className="stat-details">
        <p className="stat-label">{label}</p>
        <h2 className="stat-value">{value}</h2>
        {trend !== "0" && <span className="stat-trend">{trend}</span>}
      </div>
    </div>
  )
}
