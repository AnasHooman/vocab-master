export default function ClassCard({ title, students, avgScore, trend }) {
  return (
    <div className="level-card glass-card">
      <h3 className="level-title">{title}</h3>
      <p className="text-muted">{students} Students</p>
      <div className="level-progress-area">
        <p>Average Score: <strong>{avgScore}</strong></p>
      </div>
      <button className="primary-btn">Manage Class</button>
    </div>
  )
}
