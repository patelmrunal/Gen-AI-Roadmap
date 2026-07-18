import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { CurriculumProvider } from './context/CurriculumContext'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import PhaseDetail from './pages/PhaseDetail'
import CalendarPage from './pages/Calendar'
import InterviewPrep from './pages/InterviewPrep'
import Export from './pages/Export'
import PublicJourney from './pages/PublicJourney'

function AppShell() {
  return (
    <ProtectedRoute>
      <CurriculumProvider>
        <Layout />
      </CurriculumProvider>
    </ProtectedRoute>
  )
}

function MissingEnvNotice() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-ink-950 px-6">
      <div className="max-w-md bg-ink-900 border border-ink-700 rounded-xl p-6">
        <h1 className="font-display text-lg font-semibold text-paper-100 mb-2">Supabase isn't configured yet</h1>
        <p className="text-sm text-paper-300 leading-relaxed">
          Copy <code className="font-mono text-amber-400">.env.example</code> to{' '}
          <code className="font-mono text-amber-400">.env</code>, fill in your Supabase project URL and anon key,
          then restart the dev server. See the README for the full setup steps.
        </p>
      </div>
    </div>
  )
}

export default function App() {
  if (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY) {
    return <MissingEnvNotice />
  }

  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/j/:slug" element={<PublicJourney />} />

          <Route element={<AppShell />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/phase/:phaseId" element={<PhaseDetail />} />
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/interview" element={<InterviewPrep />} />
            <Route path="/export" element={<Export />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
