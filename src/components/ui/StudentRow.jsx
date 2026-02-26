export default function StudentRow({ name, activity, progress, status, onReward }) {
  return (
    <tr className="student-row">
      <td>
        <div className="student-info">
          <div className="mini-avatar">{name[0]}</div>
          <span>{name}</span>
        </div>
      </td>
      <td><span className="text-muted">{activity}</span></td>
      <td className="progress-cell">
        <div className="progress-bar-bg">
          <div className="progress-bar-fill" style={{ width: `${progress}%` }}></div>
        </div>
        <span className="progress-text">{progress}%</span>
      </td>
      <td><span className={`status-pill ${status.toLowerCase().replace(' ', '-')}`}>{status}</span></td>
      <td>
        <button className="view-btn mini" onClick={onReward}>REWARD</button>
      </td>
    </tr>
  )
}
