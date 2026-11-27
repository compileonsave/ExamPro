import questions from '../data/questions.json'
import './HomePage.css'

const EXAM_LINK = '#/exam/claude-foundations'

function Brand({ light = false }) {
  return (
    <a className={`site-brand ${light ? 'site-brand-light' : ''}`} href="#/">
      <span className="site-brand-mark" aria-hidden="true">E</span>
      <span>
        <strong>ExamReady</strong>
        <small>PERSONAL LEARNING</small>
      </span>
    </a>
  )
}

function HomePage() {
  return (
    <div className="home-page">
      <nav className="home-nav">
        <div className="home-container home-nav-inner">
          <Brand />
          <a className="home-nav-link" href="#exams">Explore exams <span aria-hidden="true">↓</span></a>
        </div>
      </nav>

      <main>
        <section className="home-hero">
          <div className="home-container home-hero-layout">
            <div className="hero-copy">
              <div className="hero-eyebrow"><span /> YOUR NEXT CERTIFICATION STARTS HERE</div>
              <h1>Make your next<br />big step <em>count.</em></h1>
              <p>
                Focused practice, clear feedback, and a little more confidence with every
                question. Pick an exam and make today count.
              </p>
              <a className="hero-cta" href={EXAM_LINK}>
                Explore your exams <span aria-hidden="true">→</span>
              </a>
              <div className="hero-assurance">
                <span className="assurance-check" aria-hidden="true">✓</span>
                Your progress stays private, right in this browser
              </div>
            </div>

            <div className="hero-art" aria-label="Practice exam preview">
              <div className="hero-orbit orbit-outer" />
              <div className="hero-orbit orbit-inner" />
              <div className="preview-card">
                <div className="preview-topline">
                  <span className="preview-icon">✳</span>
                  <span>YOUR STUDY SESSION</span>
                  <span className="preview-live"><i /> IN PROGRESS</span>
                </div>
                <div className="preview-question-label">QUESTION 12 <span>OF 156</span></div>
                <div className="preview-question">How can you get the most useful response from an AI assistant?</div>
                <div className="preview-answer answer-picked"><span className="answer-indicator">✓</span> Give it clear context and a specific task</div>
                <div className="preview-answer"><span className="answer-indicator" /> Ask a vague, open-ended question</div>
                <div className="preview-progress"><span /></div>
                <div className="preview-bottom"><span>Steady progress, at your pace</span><strong>12 / 156</strong></div>
              </div>
              <div className="hero-note note-top"><span>✦</span> One question at a time</div>
              <div className="hero-note note-bottom"><span>✓</span> Progress saved automatically</div>
            </div>
          </div>
          <div className="hero-bottom-line" />
        </section>

        <section className="home-exams" id="exams">
          <div className="home-container">
            <div className="section-heading">
              <div>
                <div className="section-eyebrow">YOUR STUDY SPACE</div>
                <h2>Choose your exam</h2>
                <p>Start practicing now, or check back as your library grows.</p>
              </div>
              <span className="exam-count-pill">01 AVAILABLE</span>
            </div>

            <div className="exam-card-grid">
              <article className="exam-home-card">
                <div className="exam-card-top">
                  <div className="claude-symbol" aria-hidden="true">✳</div>
                  <span className="available-badge"><i /> AVAILABLE NOW</span>
                </div>
                <div className="exam-card-category">ANTHROPIC · CERTIFICATION</div>
                <h3>Claude Certified Associate <span>— Foundations</span></h3>
                <p className="exam-card-description">
                  Build your understanding of Claude and foundational AI concepts with
                  practice questions and explanations.
                </p>
                <div className="exam-card-stats">
                  <span><strong>{questions.length}</strong> questions</span>
                  <span><strong>Single &amp; multiple</strong> answer</span>
                  <span><strong>Saved</strong> on this device</span>
                </div>
                <a className="exam-card-link" href={EXAM_LINK}>
                  Start practicing <span aria-hidden="true">→</span>
                </a>
              </article>

              <article className="exam-home-card exam-coming-card">
                <div className="exam-card-top">
                  <div className="coming-symbol" aria-hidden="true">＋</div>
                  <span className="coming-badge">COMING SOON</span>
                </div>
                <div className="exam-card-category">YOUR NEXT GOAL</div>
                <h3>More exams, your way</h3>
                <p className="exam-card-description">
                  This is your personal practice hub. Add another exam whenever you’re
                  ready to expand your learning.
                </p>
                <div className="coming-card-footer">A growing library for your goals</div>
              </article>
            </div>
          </div>
        </section>
      </main>

      <footer className="home-footer">
        <div className="home-container home-footer-inner">
          <Brand />
          <span>Made for focused learning. Your data stays on your device.</span>
        </div>
      </footer>
    </div>
  )
}

export default HomePage
