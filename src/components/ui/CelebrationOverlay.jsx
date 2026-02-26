export default function CelebrationOverlay({ onClose }) {
  return (
    <div className="celebration-overlay">
      <div className="celebration-card glass-card fade-in-up">
        <div className="confetti-sim">🎊✨🎉</div>
        <div className="crown-icon">👑</div>
        <h2 className="title-font">LEVEL UP!</h2>
        <p className="text-muted">Congratulations! You've mastered Level 1.</p>
        <div className="reward-summary">
          <div className="reward-item"><span>XP</span><strong>+500</strong></div>
          <div className="reward-item"><span>Gems</span><strong>+50</strong></div>
        </div>
        <button className="primary-btn wide" onClick={onClose}>CONTINUE JOURNEY</button>
      </div>
    </div>
  )
}
