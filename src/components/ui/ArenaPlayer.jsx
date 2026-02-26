export default function ArenaPlayer({ name, score, hp, avatar, isLeft, isCurrent }) {
  return (
    <div className={`arena-player ${isLeft ? 'left' : 'right'} ${isCurrent ? 'current' : ''}`}>
      <div className="player-profile">
        <div className="player-avatar glass-card">{avatar}</div>
        <div className="player-meta">
          <p className="player-name">{name}</p>
          <p className="player-score">{score.toLocaleString()} PTS</p>
        </div>
      </div>
      <div className="health-system">
        <div className="hp-bar-outer">
          <div className="hp-bar-inner" style={{ width: `${hp}%` }}></div>
        </div>
        <span className="hp-value">HP {hp}/100</span>
      </div>
    </div>
  )
}
