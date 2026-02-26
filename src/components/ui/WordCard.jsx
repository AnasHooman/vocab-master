import { Volume2, Trash2 } from 'lucide-react'

export default function WordCard({ word, onToggle, onDelete }) {
  return (
    <div className={`word-card glass-card ${word.mastered ? 'mastered' : ''}`}>
      <div className="word-header">
        <span className="word-type">{word.type}</span>
        <div className="word-actions">
          <Volume2 size={18} className="icon-btn-lite" />
          <Trash2 size={18} className="icon-btn-lite" onClick={onDelete} />
        </div>
      </div>
      <div className="word-content">
        <h3 className="word-en">{word.en}</h3>
        <p className="word-kr">{word.kr}</p>
        {word.sentence && <p className="word-sentence text-muted mt-2 italic">"{word.sentence}"</p>}
      </div>
      <div className="word-metadata mt-2 flex justify-between text-xs text-muted">
        <span>Retention: Lvl {word.retentionLevel || 0}</span>
        <span>{word.nextReviewAt
          ? `Review: ${(word.nextReviewAt.seconds
            ? new Date(word.nextReviewAt.seconds * 1000)
            : new Date(word.nextReviewAt)
          ).toLocaleDateString()}`
          : 'Ready'}</span>
      </div>
      <div className="word-footer">
        <label className="mastery-toggle">
          <input
            type="checkbox"
            checked={word.mastered}
            onChange={onToggle}
          />
          <span className="toggle-text">{word.mastered ? 'Mastered' : 'Learning'}</span>
        </label>
      </div>
    </div>
  )
}
