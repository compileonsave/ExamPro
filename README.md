# Claude Certification Practice

A personal React practice app for the Claude Certified Associate Foundations exam. It presents one question at a time, supports single- and multiple-answer questions, reveals feedback after submission, tracks correct and incorrect submissions, and saves attempt progress in the current browser.

## Run locally

```sh
npm install
npm run dev
```

Run `npm run lint` and `npm run build` to validate the app.

## Question bank

The 156 questions are stored in `src/data/questions.json`. Each record contains an `id`, `question`, `options` (`id` and `text`), `correctAnswers` (one or more option IDs), and `explanation`. An empty explanation means the supplied PDF did not include one.

## Saved progress

Answers, submission state, review marks, visited questions, the current question, and randomized question order are saved in browser `localStorage`. Each attempt includes every question once; reset shuffles the order and starts with a different first question. No account or database is used.
