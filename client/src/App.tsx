import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import RandomReplica from './components/RandomReplica'
import AdminPage from './pages/AdminPage'
import TypeExercisePage from './pages/TypeExercisePage'
import './App.css'

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<RandomReplica />} />
          <Route path="/type-exercise" element={<TypeExercisePage />} />
          <Route path="/admin" element={<AdminPage />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App
