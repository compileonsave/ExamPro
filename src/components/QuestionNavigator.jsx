function QuestionNavigator({
  answeredCount,
  correctCount,
  currentIndex,
  incorrectCount,
  markedCount,
  notAnsweredCount,
  notVisitedCount,
  onVisitQuestion,
  questions,
  progress,
}) {
  return (
    <aside className="col-lg-4" aria-label="Exam navigation">
      <div className="navigator-card">
        <div className="navigator-header">
          <div>
            <div className="navigator-title">Question navigator</div>
            <div className="navigator-subtitle">Jump to any question</div>
          </div>
          <span className="total-pill">{questions.length}</span>
        </div>

        <div className="status-summary">
          <div className="status-item">
            <span className="status-dot dot-answered" />
            <span>Answered</span>
            <strong>{answeredCount}</strong>
          </div>
          <div className="status-item">
            <span className="status-dot dot-review" />
            <span>Marked</span>
            <strong>{markedCount}</strong>
          </div>
          <div className="status-item">
            <span className="status-dot dot-unvisited" />
            <span>Not visited</span>
            <strong>{notVisitedCount}</strong>
          </div>
          <div className="status-item">
            <span className="status-dot dot-unanswered" />
            <span>Not answered</span>
            <strong>{notAnsweredCount}</strong>
          </div>
          <div className="status-item">
            <span className="status-dot dot-correct" />
            <span>Correct</span>
            <strong>{correctCount}</strong>
          </div>
          <div className="status-item">
            <span className="status-dot dot-incorrect" />
            <span>Incorrect</span>
            <strong>{incorrectCount}</strong>
          </div>
        </div>

        <div className="navigator-divider" />
        <div className="question-grid-label">ALL QUESTIONS</div>
        <div className="question-grid" aria-label="Choose a question">
          {questions.map((question, index) => {
            const isCurrent = index === currentIndex
            const isAnswered = progress.submitted.includes(question.id)
            const isMarked = progress.marked.includes(question.id)
            const isVisited = progress.visited.includes(question.id)
            const statusClass = isAnswered
              ? 'nav-answered'
              : isMarked
                ? 'nav-review'
                : isVisited
                  ? 'nav-unanswered'
                  : 'nav-unvisited'

            return (
              <button
                type="button"
                key={question.id}
                className={`question-number ${statusClass} ${isCurrent ? 'is-current' : ''}`}
                onClick={() => onVisitQuestion(index)}
                aria-current={isCurrent ? 'step' : undefined}
                aria-label={`Question ${index + 1}, ${
                  isAnswered
                    ? 'answered'
                    : isMarked
                      ? 'marked for review'
                      : isVisited
                        ? 'not answered'
                        : 'not visited'
                }`}
              >
                {index + 1}
              </button>
            )
          })}
        </div>
      </div>
    </aside>
  )
}

export default QuestionNavigator
