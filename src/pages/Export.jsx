import { useEffect, useState } from 'react'
import { Download, Link2, Copy, Check, Globe } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { useCurriculum } from '../context/CurriculumContext'
import { generateJourneyPdf } from '../utils/exportPdf'
import IconBadge from '../components/IconBadge'

function randomSlug(name) {
  const base = (name || 'journey').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
  const suffix = Math.random().toString(36).slice(2, 7)
  return `${base}-${suffix}`
}

export default function Export() {
  const { user, profile, refreshProfile } = useAuth()
  const { phases, phaseProgress, overallProgress } = useCurriculum()
  const [copied, setCopied] = useState(false)
  const [busy, setBusy] = useState(false)
  const [stats, setStats] = useState(null)

  useEffect(() => {
    if (!user) return
    async function loadStats() {
      const [logsRes, videosRes, interviewRes, notesRes] = await Promise.all([
        supabase.from('daily_logs').select('is_rest_day').eq('user_id', user.id),
        supabase.from('videos').select('completed').eq('user_id', user.id),
        supabase.from('interview_logs').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
        supabase.from('notes').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
      ])
      const logs = logsRes.data ?? []
      const videos = videosRes.data ?? []
      setStats({
        daysLogged: logs.length,
        restDays: logs.filter((l) => l.is_rest_day).length,
        videosTotal: videos.length,
        videosCompleted: videos.filter((v) => v.completed).length,
        interviewCount: interviewRes.count ?? 0,
        notesCount: notesRes.count ?? 0,
      })
    }
    loadStats()
  }, [user])

  async function togglePublic() {
    setBusy(true)
    const nextPublic = !profile?.is_public
    const patch = { is_public: nextPublic }
    if (nextPublic && !profile?.public_slug) {
      patch.public_slug = randomSlug(profile?.display_name)
    }
    await supabase.from('profiles').update(patch).eq('id', user.id)
    await refreshProfile()
    setBusy(false)
  }

  function downloadPdf() {
    if (!stats) return
    generateJourneyPdf({
      displayName: profile?.display_name,
      phases,
      phaseProgress,
      overallProgress,
      stats,
    })
  }

  const publicUrl = profile?.public_slug ? `${window.location.origin}/j/${profile.public_slug}` : null

  function copyLink() {
    if (!publicUrl) return
    navigator.clipboard.writeText(publicUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="pb-16 max-w-2xl">
      <h1 className="font-display text-2xl font-semibold text-paper-100 mb-1">Export & share</h1>
      <p className="text-paper-500 mb-8">Take a snapshot of your journey, or let someone follow along live.</p>

      <section className="card-surface rounded-2xl p-6 mb-6">
        <h2 className="font-display text-base font-semibold text-paper-100 mb-1 flex items-center gap-2.5">
          <IconBadge icon={Download} color="amber" />
          Download a PDF report
        </h2>
        <p className="text-sm text-paper-500 mb-4">
          A one-page snapshot: overall progress, every phase's completion %, and your logging stats. Good for
          keeping a copy or sending to someone directly.
        </p>
        <button
          onClick={downloadPdf}
          disabled={!stats}
          className="flex items-center gap-1.5 text-sm text-ink-950 font-medium bg-amber-400 hover:bg-amber-500 active:scale-[0.98] disabled:opacity-60 disabled:active:scale-100 rounded-lg px-3.5 py-2 transition-all"
        >
          <Download className="w-3.5 h-3.5" strokeWidth={2} />
          {stats ? 'Download PDF' : 'Loading…'}
        </button>
      </section>

      <section className="card-surface rounded-2xl p-6">
        <h2 className="font-display text-base font-semibold text-paper-100 mb-1 flex items-center gap-2.5">
          <IconBadge icon={Globe} color="teal" />
          Public journey link
        </h2>
        <p className="text-sm text-paper-500 mb-4">
          A read-only page showing your progress, phase completion, videos watched, and streak — live, no login
          required. Daily journal notes stay private even when this is on; only phase reference notes are shown.
        </p>

        <div className="flex items-center gap-3">
          <button
            onClick={togglePublic}
            disabled={busy}
            className={`text-sm font-medium rounded-lg px-3.5 py-2 transition-colors ${
              profile?.is_public
                ? 'bg-teal-400/15 text-teal-400 border border-teal-400/40'
                : 'bg-amber-400 text-ink-950 hover:bg-amber-500'
            }`}
          >
            {profile?.is_public ? 'Public — click to make private' : 'Make my journey public'}
          </button>
        </div>

        {profile?.is_public && publicUrl && (
          <div className="mt-4 flex items-center gap-2 bg-ink-800 border border-ink-600 rounded-lg px-3.5 py-2.5">
            <Link2 className="w-3.5 h-3.5 text-paper-500 shrink-0" strokeWidth={1.75} />
            <span className="text-sm text-paper-300 truncate min-w-0 flex-1 font-mono">{publicUrl}</span>
            <button onClick={copyLink} className="text-paper-500 hover:text-amber-400 shrink-0">
              {copied ? <Check className="w-4 h-4 text-teal-400" /> : <Copy className="w-4 h-4" strokeWidth={1.75} />}
            </button>
          </div>
        )}
      </section>
    </div>
  )
}
