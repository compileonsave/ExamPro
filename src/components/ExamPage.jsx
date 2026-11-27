import questions from '../data/questions.json'
import useExamProgress from '../hooks/useExamProgress.js'
import ExamHeader from './ExamHeader.jsx'
import ExamProgressCard from './ExamProgressCard.jsx'
import QuestionCard from './QuestionCard.jsx'
import QuestionNavigator from './QuestionNavigator.jsx'

function ExamPage() {
  const exam = useExamProgress()

  return (
    <div className="exam-app">
      <ExamHeader onReset={exam.resetExam} saveWarning={exam.saveWarning} />
      <main className="container-fluid exam-shell py-4 py-lg-5" id="top">
        {(exam.loadWarning || exam.saveWarning) && (
          <div className="alert alert-warning storage-alert" role="alert">
            {exam.loadWarning || exam.saveWarning}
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
          <ExamProgressCard
            answeredCount={exam.answeredCount}
            completion={exam.completion}
            total={questions.length}
          />
        </header>

        <div className="row g-4 align-items-start">
          <QuestionCard
            correctAnswers={exam.correctAnswers}
            isCorrect={exam.isCorrect}
            isMultiAnswer={exam.isMultiAnswer}
            marked={exam.marked}
            onClear={exam.clearResponse}
            onPrevious={() => exam.visitQuestion(exam.progress.currentIndex - 1)}
            onReview={exam.toggleReview}
            onSelectAnswer={exam.selectAnswer}
            onSubmit={exam.submitAnswer}
            onNext={() => exam.visitQuestion(exam.progress.currentIndex + 1)}
            question={exam.question}
            questionIndex={exam.progress.currentIndex}
            questionTotal={exam.orderedQuestions.length}
            selectedAnswers={exam.selectedAnswers}
            submitted={exam.submitted}
          />
          <QuestionNavigator
            answeredCount={exam.answeredCount}
            correctCount={exam.correctCount}
            currentIndex={exam.progress.currentIndex}
            incorrectCount={exam.incorrectCount}
            markedCount={exam.markedCount}
            notAnsweredCount={exam.notAnsweredCount}
            notVisitedCount={exam.notVisitedCount}
            onVisitQuestion={exam.visitQuestion}
            questions={exam.orderedQuestions}
            progress={exam.progress}
          />
        </div>

        <footer className="exam-footer">
          <span>
            Question {exam.progress.currentIndex + 1} of {exam.orderedQuestions.length}
          </span>
          <span>Progress is stored locally in this browser.</span>
        </footer>
      </main>
    </div>
  )
}

export default ExamPage
