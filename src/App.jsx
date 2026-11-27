import { useState } from 'react'
import questions from './data/questions.json'
import './App.css'

const STORAGE_KEY = 'claude-certification-exam-progress-v1'
const STORAGE_VERSION = 1
const questionIds = new Set(questions.map((question) => question.id))
const questionsById = new Map(questions.map((question) => [question.id, question]))

function answersMatch(selectedAnswers, correctAnswers) {
  const sortedCorrectAnswers = [...correctAnswers].sort()
  const sortedSelectedAnswers = [...selectedAnswers].sort()

  return (
    sortedSelectedAnswers.length === sortedCorrectAnswers.length &&
    sortedSelectedAnswers.every((answer, index) => answer === sortedCorrectAnswers[index])
  )
}

function createQuestionOrder(previousOrder = []) {
  const questionOrder = questions.map((question) => question.id)
  const firstQuestionOptions =
    questionOrder.length > 1 && questionOrder.includes(previousOrder[0])
      ? questionOrder.filter((id) => id !== previousOrder[0])
      : questionOrder
  const firstQuestion =
    firstQuestionOptions[Math.floor(Math.random() * firstQuestionOptions.length)]
  const remainingQuestions = questionOrder.filter((id) => id !== firstQuestion)

  for (let index = remainingQuestions.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    ;[remainingQuestions[index], remainingQuestions[swapIndex]] = [
      remainingQuestions[swapIndex],
      remainingQuestions[index],
    ]
  }

  return [firstQuestion, ...remainingQuestions]
}

function createEmptyProgress(previousOrder) {
  const questionOrder = createQuestionOrder(previousOrder)
  return {
    currentIndex: 0,
    questionOrder,
    answers: {},
    submitted: [],
    marked: [],
    visited: [questionOrder[0]],
  }
}

function readSavedProgress() {
  try {
    const savedValue = window.localStorage.getItem(STORAGE_KEY)
    if (!savedValue) {
      return { progress: createEmptyProgress(), warning: '' }
    }

    const saved = JSON.parse(savedValue)
    if (!saved || saved.version !== STORAGE_VERSION) {
      throw new Error('Saved progress has an unsupported format.')
    }

    const isValidOrder =
      Array.isArray(saved.questionOrder) &&
      saved.questionOrder.length === questions.length &&
      new Set(saved.questionOrder).size === questions.length &&
      saved.questionOrder.every((id) => questionIds.has(id))
    const questionOrder = isValidOrder
      ? saved.questionOrder
      : questions.map((question) => question.id)
    const currentIndex =
      Number.isInteger(saved.currentIndex) &&
      saved.currentIndex >= 0 &&
      saved.currentIndex < questions.length
        ? saved.currentIndex
        : 0
    const answers = {}

    if (saved.answers && typeof saved.answers === 'object') {
      Object.entries(saved.answers).forEach(([questionId, answerIds]) => {
        const question = questionsById.get(questionId)
        if (!question || !Array.isArray(answerIds)) {
          return
        }

        const validOptionIds = new Set(question.options.map((option) => option.id))
        const selections = [...new Set(answerIds.filter((id) => validOptionIds.has(id)))]
        if (selections.length > 0) {
          answers[questionId] = selections
        }
      })
    }

    const validQuestionIds = (value) =>
      Array.isArray(value) ? [...new Set(value.filter((id) => questionIds.has(id)))] : []
    const submitted = validQuestionIds(saved.submitted).filter(
      (id) => answers[id]?.length > 0,
    )
    const visited = validQuestionIds(saved.visited)
    const currentQuestionId = questionOrder[currentIndex]
    if (!visited.includes(currentQuestionId)) {
      visited.push(currentQuestionId)
    }

    return {
      progress: {
        currentIndex,
        questionOrder,
        answers,
        submitted,
        marked: validQuestionIds(saved.marked),
        visited,
      },
      warning: '',
    }
  } catch {
    return {
      progress: createEmptyProgress(),
      warning: 'Saved progress could not be read, so a new attempt has started.',
    }
  }
}

function App() {
  const [initialState] = useState(() => readSavedProgress())
  const [progress, setProgress] = useState(initialState.progress)
  const [loadWarning, setLoadWarning] = useState(initialState.warning)
  const [saveWarning, setSaveWarning] = useState('')
  const orderedQuestions = progress.questionOrder.map((id) => questionsById.get(id))

  function persistProgress(nextProgress) {
    setProgress(nextProgress)
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ version: STORAGE_VERSION, ...nextProgress }),
      )
      setSaveWarning('')
    } catch {
      setSaveWarning('Progress could not be saved in this browser. Keep this tab open.')
    }
  }

  const question = orderedQuestions[progress.currentIndex]
  const selectedAnswers = progress.answers[question.id] || []
  const submitted = progress.submitted.includes(question.id)
  const marked = progress.marked.includes(question.id)
  const isMultiAnswer = question.correctAnswers.length > 1
  const answeredCount = progress.submitted.length
  const correctCount = progress.submitted.filter((id) => {
    const submittedQuestion = questionsById.get(id)
    return answersMatch(
      progress.answers[id] || [],
      submittedQuestion.correctAnswers,
    )
  }).length
  const incorrectCount = answeredCount - correctCount
  const markedCount = progress.marked.length
  const notVisitedCount = questions.length - progress.visited.length
  const notAnsweredCount = progress.visited.filter(
    (id) => !progress.submitted.includes(id),
  ).length
  const completion = Math.round((answeredCount / questions.length) * 100)
  const correctAnswers = [...question.correctAnswers].sort()
  const isCorrect = answersMatch(selectedAnswers, correctAnswers)

  function visitQuestion(index) {
    const nextQuestionId = progress.questionOrder[index]
    persistProgress({
      ...progress,
      currentIndex: index,
      visited: progress.visited.includes(nextQuestionId)
        ? progress.visited
        : [...progress.visited, nextQuestionId],
    })
  }

  function selectAnswer(optionId) {
    if (submitted) {
      return
    }

    const currentAnswers = progress.answers[question.id] || []
    const nextAnswers = isMultiAnswer
      ? currentAnswers.includes(optionId)
        ? currentAnswers.filter((answer) => answer !== optionId)
        : [...currentAnswers, optionId]
      : [optionId]

    persistProgress({
      ...progress,
      answers: { ...progress.answers, [question.id]: nextAnswers },
    })
  }

  function submitAnswer() {
    if (selectedAnswers.length === 0 || submitted) {
      return
    }

    persistProgress({
      ...progress,
      submitted: progress.submitted.includes(question.id)
        ? progress.submitted
        : [...progress.submitted, question.id],
    })
  }

  function clearResponse() {
    if (!submitted) {
      return
    }

    const answers = { ...progress.answers }
    delete answers[question.id]

    persistProgress({
      ...progress,
      answers,
      submitted: progress.submitted.filter((id) => id !== question.id),
    })
  }

  function toggleReview() {
    persistProgress({
      ...progress,
      marked: progress.marked.includes(question.id)
        ? progress.marked.filter((id) => id !== question.id)
        : [...progress.marked, question.id],
    })
  }

  function resetExam() {
    const confirmed = window.confirm(
      'Reset this exam? Your saved answers and review marks will be cleared.',
    )
    if (!confirmed) {
      return
    }

    persistProgress(createEmptyProgress(progress.questionOrder))
    setLoadWarning('')
  }

  return (
    <div className="exam-app">
      <nav className="navbar exam-navbar">
        <div className="container-fluid exam-shell">
          <a className="navbar-brand exam-brand" href="#top">
            <span className="brand-mark" aria-hidden="true">
              C
            </span>
            <span>
              <span className="brand-title">Claude Exam</span>
              <span className="brand-caption">PERSONAL PRACTICE</span>
            </span>
          </a>
          <div className="d-flex align-items-center gap-3">
            <span className={`save-status d-none d-md-inline ${saveWarning ? 'is-error' : ''}`}>
              <span className="save-indicator" aria-hidden="true" />
              {saveWarning ? 'Save unavailable' : 'Auto-saves locally'}
            </span>
            <button type="button" className="btn btn-reset" onClick={resetExam}>
              Reset exam
            </button>
          </div>
        </div>
      </nav>

      <main className="container-fluid exam-shell py-4 py-lg-5" id="top">
        {(loadWarning || saveWarning) && (
          <div className="alert alert-warning storage-alert" role="alert">
            {loadWarning || saveWarning}
          </div>
        )}

        <header className="exam-heading">
          <div>
            <div className="eyebrow">CLAUDE CERTIFICATION · FOUNDATIONS</div>
            <h1>Practice exam</h1>
            <p className="heading-description">
              Work through one question at a time. Your answers and review marks stay on this
              device.
            </p>
          </div>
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
              {answeredCount} of {questions.length} submitted
            </div>
          </div>
        </header>

        <div className="row g-4 align-items-start">
          <section className="col-lg-8" aria-labelledby="question-title">
            <div className="question-card">
              <div className="question-card-header">
                <div>
                  <div className="question-kicker">
                    QUESTION {progress.currentIndex + 1}
                    <span className="kicker-divider">/</span>
                    {questions.length}
                  </div>
                  {isMultiAnswer && (
                    <span className="multi-answer-note">Select all correct answers</span>
                  )}
                </div>
                <button
                  type="button"
                  className={`btn btn-review ${marked ? 'is-marked' : ''}`}
                  onClick={toggleReview}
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
                      <label
                        className={`answer-option ${answerClass}`}
                        key={option.id}
                      >
                        <input
                          className="form-check-input"
                          type={isMultiAnswer ? 'checkbox' : 'radio'}
                          name={`question-${question.id}`}
                          checked={selected}
                          onChange={() => selectAnswer(option.id)}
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
                    <div className="feedback-title">
                      {isCorrect ? 'That’s correct' : 'Not quite'}
                    </div>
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
                  onClick={() => visitQuestion(progress.currentIndex - 1)}
                  disabled={progress.currentIndex === 0}
                >
                  <span aria-hidden="true">←</span> Previous
                </button>
                {!submitted && (
                  <button
                    type="button"
                    className="btn btn-submit"
                    onClick={submitAnswer}
                    disabled={selectedAnswers.length === 0}
                  >
                    Submit answer
                  </button>
                )}
                {submitted && (
                  <button
                    type="button"
                    className="btn btn-clear"
                    onClick={clearResponse}
                  >
                    Clear response
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-next"
                  onClick={() => visitQuestion(progress.currentIndex + 1)}
                  disabled={progress.currentIndex === orderedQuestions.length - 1}
                >
                  Next <span aria-hidden="true">→</span>
                </button>
              </div>
            </div>
          </section>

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
                {orderedQuestions.map((item, index) => {
                  const isCurrent = index === progress.currentIndex
                  const isAnswered = progress.submitted.includes(item.id)
                  const isMarked = progress.marked.includes(item.id)
                  const isVisited = progress.visited.includes(item.id)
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
                      key={item.id}
                      className={`question-number ${statusClass} ${isCurrent ? 'is-current' : ''}`}
                      onClick={() => visitQuestion(index)}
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
        </div>

        <footer className="exam-footer">
          <span>
            Question {progress.currentIndex + 1} of {orderedQuestions.length}
          </span>
          <span>Progress is stored locally in this browser.</span>
        </footer>
      </main>
    </div>
  )
}

export default App
