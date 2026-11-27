import { useEffect, useState } from 'react'
import ExamPage from './components/ExamPage.jsx'
import HomePage from './components/HomePage.jsx'
import './App.css'

const CLAUDE_EXAM_ROUTE = '#/exam/claude-foundations'

function App() {
  const [route, setRoute] = useState(() => window.location.hash)

  useEffect(() => {
    function updateRoute() {
      setRoute(window.location.hash)
    }

    window.addEventListener('hashchange', updateRoute)
    return () => window.removeEventListener('hashchange', updateRoute)
  }, [])

  return route === CLAUDE_EXAM_ROUTE ? <ExamPage /> : <HomePage />
}

export default App
