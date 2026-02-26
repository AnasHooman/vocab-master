import { ChevronRight } from 'lucide-react'

export default function StreakItem({ name, streak, avatar }) {
  return (
    <div className="streak-item">
      <div className="streak-avatar">{avatar}</div>
      <div className="streak-info">
        <p className="streak-name">{name}</p>
        <p className="streak-count">{streak} Streak</p>
      </div>
      <ChevronRight size={16} className="text-muted" />
    </div>
  )
}
