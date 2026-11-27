function ExamHeader({ onReset, saveWarning }) {
  return (
    <nav className="navbar exam-navbar">
      <div className="container-fluid exam-shell">
        <a className="navbar-brand exam-brand" href="#/">
          <span className="brand-mark" aria-hidden="true">C</span>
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
          <a className="btn btn-reset home-exam-link" href="#/">
            All exams
          </a>
          <button type="button" className="btn btn-reset" onClick={onReset}>
            Reset exam
          </button>
        </div>
      </div>
    </nav>
  )
}

export default ExamHeader
