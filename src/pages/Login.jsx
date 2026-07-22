import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Compass } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { session } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  if (session) return <Navigate to="/" replace />

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setBusy(false)
    if (error) setError(error.message)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-ink-950 px-6">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2.5 mb-10 justify-center">
          <Compass className="w-6 h-6 text-amber-400" strokeWidth={1.75} />
          <span className="font-display text-lg font-semibold tracking-tight text-paper-100">Way to Heaven</span>
        </div>

        <div className="card-surface rounded-2xl p-7">
          <h1 className="font-display text-xl font-semibold text-paper-100 mb-1">Welcome back</h1>
          <p className="text-sm text-paper-500 mb-6">This tracker is invite-only. Use the credentials you were given.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wide text-paper-500 mb-1.5">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-ink-800 border border-ink-600 rounded-lg px-3.5 py-2.5 text-paper-100 placeholder:text-paper-500 focus:border-amber-400 outline-none transition-colors"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="block text-xs font-mono uppercase tracking-wide text-paper-500 mb-1.5">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-ink-800 border border-ink-600 rounded-lg px-3.5 py-2.5 text-paper-100 placeholder:text-paper-500 focus:border-amber-400 outline-none transition-colors"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <p className="text-sm text-rose-400 bg-rose-400/10 border border-rose-400/20 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full bg-amber-400 hover:bg-amber-500 active:scale-[0.98] disabled:opacity-60 disabled:active:scale-100 text-ink-950 font-medium rounded-lg py-2.5 transition-all"
            >
              {busy ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>

        <p className="text-xs text-paper-500 text-center mt-6">
          No account yet? Ask whoever set this up to add you in the Supabase dashboard.
        </p>
      </div>
    </div>
  )
}
