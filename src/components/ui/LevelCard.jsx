export default function LevelCard({ level, title, words, status, progress, onReview }) {
  return (
    <div className={`level-card glass-card ${status.toLowerCase().replace(' ', '-')}`}>
      <div className="level-badge">LEVEL {level}</div>
      <h3 className="level-title">{title}</h3>
      <p className="text-muted">{words} Words</p>
      <div className="level-progress-area">
        <div className="progress-container">
          <div className="progress-bar" style={{ '--progress-width': `${progress}%` }}></div>
        </div>
        <span className="status-label">{status}</span>
      </div>
      <button
        className={`primary-btn ${status === 'Locked' ? 'disabled' : ''}`}
        disabled={status === 'Locked'}
        onClick={() => status !== 'Locked' ? onReview() : null}
      >
        {status === 'Mastered' || status === 'Completed' ? 'Review' : status === 'Locked' ? 'Locked' : 'Enter'}
      </button>
    </div>
  )
}
