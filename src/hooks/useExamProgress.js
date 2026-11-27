import { useState } from 'react'
import questions from '../data/questions.json'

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

export default function useExamProgress() {
  const [initialState] = useState(() => readSavedProgress())
  const [progress, setProgress] = useState(initialState.progress)
  const [loadWarning, setLoadWarning] = useState(initialState.warning)
  const [saveWarning, setSaveWarning] = useState('')
  const orderedQuestions = progress.questionOrder.map((id) => questionsById.get(id))
  const question = orderedQuestions[progress.currentIndex]
  const selectedAnswers = progress.answers[question.id] || []
  const submitted = progress.submitted.includes(question.id)
  const marked = progress.marked.includes(question.id)
  const isMultiAnswer = question.correctAnswers.length > 1
  const answeredCount = progress.submitted.length
  const correctCount = progress.submitted.filter((id) => {
    const submittedQuestion = questionsById.get(id)
    return answersMatch(progress.answers[id] || [], submittedQuestion.correctAnswers)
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

  return {
    answeredCount,
    clearResponse,
    completion,
    correctAnswers,
    correctCount,
    incorrectCount,
    isCorrect,
    isMultiAnswer,
    loadWarning,
    marked,
    markedCount,
    notAnsweredCount,
    notVisitedCount,
    orderedQuestions,
    progress,
    question,
    resetExam,
    saveWarning,
    selectAnswer,
    selectedAnswers,
    submitAnswer,
    submitted,
    toggleReview,
    visitQuestion,
  }
}
