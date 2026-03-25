import { NavLink, Route, Routes, Navigate } from 'react-router-dom'
import SummaryPage from './pages/SummaryPage'
import AnalysisPage from './pages/AnalysisPage'
import './App.css'

export default function App() {
  return (
    <div className="app">
      <header className="app-header">
        <strong>Mortality analysis</strong>
        <nav>
          <NavLink to="/" end>
            Summary
          </NavLink>
          <NavLink to="/analysis">Analysis</NavLink>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<SummaryPage />} />
          <Route path="/analysis" element={<AnalysisPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}
