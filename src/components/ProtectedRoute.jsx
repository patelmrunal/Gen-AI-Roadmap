import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Compass } from 'lucide-react'

export default function ProtectedRoute({ children }) {
  const { session, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ink-950">
        <Compass className="w-6 h-6 text-amber-400 animate-pulse" strokeWidth={1.75} />
      </div>
    )
  }

  if (!session) return <Navigate to="/login" replace />
  return children
}
