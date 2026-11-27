function ExamProgressCard({ answeredCount, completion, total }) {
  return (
    <div className="completion-card" aria-label={`${completion}% complete`}>
      <div className="d-flex justify-content-between align-items-center mb-2">
        <span className="completion-label">EXAM PROGRESS</span>
        <strong>{completion}%</strong>
      </div>
      <div
        className="progress"
        role="progressbar"
        aria-label="Exam completion"
        aria-valuenow={completion}
        aria-valuemin="0"
        aria-valuemax="100"
      >
        <div className="progress-bar" style={{ width: `${completion}%` }} />
      </div>
      <div className="completion-detail">
        {answeredCount} of {total} submitted
      </div>
    </div>
  )
}

export default ExamProgressCard
