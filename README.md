# Claude Certification Practice

A personal React practice app for certification exam practice. The home page is a landing page for the exam library, currently featuring the Claude Certified Associate - Foundations exam. The exam presents one question at a time, supports single- and multiple-answer questions, reveals feedback after submission, tracks correct and incorrect submissions, and saves attempt progress in the current browser.

## Run locally

```sh
npm install
npm run dev
```

Run `npm run lint` and `npm run build` to validate the app.

## App structure

- `src/App.jsx` handles navigation between the home page and exam route.
- `src/components/HomePage.jsx` provides the exam library landing page.
- `src/components/ExamPage.jsx` composes the exam header, progress card, question card, and navigator.
- `src/hooks/useExamProgress.js` manages exam state and browser storage.

The Claude exam is available at `#/exam/claude-foundations`; use the brand or **All exams** link to return home.

## Question bank

The 156 questions are stored in `src/data/questions.json`. Each record contains an `id`, `question`, `options` (`id` and `text`), `correctAnswers` (one or more option IDs), and `explanation`. An empty explanation means the supplied PDF did not include one.

## Saved progress

Answers, submission state, review marks, visited questions, the current question, and randomized question order are saved in browser `localStorage`. Each attempt includes every question once; reset shuffles the order and starts with a different first question. No account or database is used.
