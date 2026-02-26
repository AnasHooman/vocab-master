import { Activity } from 'lucide-react'

export default function RecommendationItem({ title, count, color }) {
  return (
    <div className="rec-item glass-card">
      <div className={`rec-icon bg-${color}`}><Activity size={18} color="white" /></div>
      <div className="rec-info">
        <p className="rec-title">{title}</p>
        <p className="rec-count">{count}</p>
      </div>
      <button className="primary-btn mini">Start</button>
    </div>
  )
}
