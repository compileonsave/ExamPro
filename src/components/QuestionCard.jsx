function QuestionCard({
  correctAnswers,
  isCorrect,
  isMultiAnswer,
  marked,
  onClear,
  onPrevious,
  onReview,
  onSelectAnswer,
  onSubmit,
  onNext,
  question,
  questionIndex,
  questionTotal,
  selectedAnswers,
  submitted,
}) {
  return (
    <section className="col-lg-8" aria-labelledby="question-title">
      <div className="question-card">
        <div className="question-card-header">
          <div>
            <div className="question-kicker">
              QUESTION {questionIndex + 1}
              <span className="kicker-divider">/</span>
              {questionTotal}
            </div>
            {isMultiAnswer && (
              <span className="multi-answer-note">Select all correct answers</span>
            )}
          </div>
          <button
            type="button"
            className={`btn btn-review ${marked ? 'is-marked' : ''}`}
            onClick={onReview}
            aria-pressed={marked}
          >
            <span aria-hidden="true">{marked ? '★' : '☆'}</span>
            {marked ? 'Marked for review' : 'Mark for review'}
          </button>
        </div>

        <div className="question-content">
          <h2 id="question-title">{question.question}</h2>
          <fieldset className="answer-list" disabled={submitted}>
            <legend className="visually-hidden">
              {isMultiAnswer ? 'Choose all correct answers' : 'Choose one answer'}
            </legend>
            {question.options.map((option) => {
              const selected = selectedAnswers.includes(option.id)
              const isCorrectOption = question.correctAnswers.includes(option.id)
              const answerClass = submitted
                ? isCorrectOption
                  ? 'option-correct'
                  : 'option-incorrect'
                : selected
                  ? 'option-selected'
                  : ''

              return (
                <label className={`answer-option ${answerClass}`} key={option.id}>
                  <input
                    className="form-check-input"
                    type={isMultiAnswer ? 'checkbox' : 'radio'}
                    name={`question-${question.id}`}
                    checked={selected}
                    onChange={() => onSelectAnswer(option.id)}
                  />
                  <span className="option-letter">{option.id}</span>
                  <span className="option-text">{option.text}</span>
                  {submitted && (
                    <span
                      className={`option-result ${
                        isCorrectOption ? 'result-correct' : 'result-incorrect'
                      }`}
                    >
                      {isCorrectOption
                        ? selected
                          ? 'Your answer · Correct'
                          : 'Correct answer'
                        : selected
                          ? 'Your answer · Incorrect'
                          : 'Incorrect'}
                    </span>
                  )}
                </label>
              )
            })}
          </fieldset>

          {submitted && (
            <div
              className={`answer-feedback ${isCorrect ? 'feedback-correct' : 'feedback-incorrect'}`}
              role="status"
              aria-live="polite"
            >
              <div className="feedback-title">{isCorrect ? 'That’s correct' : 'Not quite'}</div>
              <p>
                Correct answer{correctAnswers.length > 1 ? 's' : ''}:{' '}
                <strong>{correctAnswers.join(', ')}</strong>
              </p>
              {question.explanation ? (
                <div className="explanation-text">{question.explanation}</div>
              ) : (
                <div className="explanation-missing">
                  No explanation was provided in the PDF for this question.
                </div>
              )}
            </div>
          )}
        </div>

        <div className="question-card-footer">
          <button
            type="button"
            className="btn btn-outline-secondary btn-navigation"
            onClick={onPrevious}
            disabled={questionIndex === 0}
          >
            <span aria-hidden="true">←</span> Previous
          </button>
          {!submitted && (
            <button
              type="button"
              className="btn btn-submit"
              onClick={onSubmit}
              disabled={selectedAnswers.length === 0}
            >
              Submit answer
            </button>
          )}
          {submitted && (
            <button type="button" className="btn btn-clear" onClick={onClear}>
              Clear response
            </button>
          )}
          <button
            type="button"
            className="btn btn-next"
            onClick={onNext}
            disabled={questionIndex === questionTotal - 1}
          >
            Next <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </section>
  )
}

export default QuestionCard
