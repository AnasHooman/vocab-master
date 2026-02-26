export default function LeaderboardRow({ rank, name, score }) {
  return (
    <tr className="student-row">
      <td className="rank-cell">#{rank}</td>
      <td>
        <div className="student-info">
          <div className="mini-avatar">{name[0]}</div>
          <span>{name}</span>
        </div>
      </td>
      <td className="score-cell">{score}</td>
    </tr>
  )
}
