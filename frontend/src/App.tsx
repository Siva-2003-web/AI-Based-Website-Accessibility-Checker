import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Layout, ErrorBoundary } from './components'
import HomePage from './pages/HomePage'
import AuditPage from './pages/AuditPage'
import ResultsPage from './pages/ResultsPage'
import IssueDetailPage from './pages/IssueDetailPage'
import HistoryPage from './pages/HistoryPage'
import ReportsPage from './pages/ReportsPage'
import ReportDetailPage from './pages/ReportDetailPage'
import ComparisonPage from './pages/ComparisonPage'
import VisualizationsPage from './pages/VisualizationsPage'
import HelpPage from './pages/HelpPage'

function App() {
  return (
    <Router>
      <ErrorBoundary>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/audit" element={<AuditPage />} />
            <Route path="/results" element={<ResultsPage />} />
            <Route path="/issue/:id" element={<IssueDetailPage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/history/:reportId" element={<ReportDetailPage />} />
            <Route path="/compare" element={<ComparisonPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/visualizations" element={<VisualizationsPage />} />
            <Route path="/dashboard" element={<VisualizationsPage />} />
            <Route path="/help" element={<HelpPage />} />
          </Routes>
        </Layout>
      </ErrorBoundary>
    </Router>
  )
}

export default App
