import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Sparkles, Moon, ListChecks, Video } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { useCurriculum } from '../context/CurriculumContext'
import { todayISO, formatHuman, isSunday, lastNDays } from '../utils/dateHelpers'
import Heatmap from '../components/Heatmap'
import IconBadge from '../components/IconBadge'

export default function Dashboard() {
  const { user, profile } = useAuth()
  const { phases, topicsByPhase, phaseProgress, overallProgress, currentPhaseId, progress, loading } = useCurriculum()

  const today = todayISO()
  const [logsByDate, setLogsByDate] = useState({})
  const [todayLog, setTodayLog] = useState({
    is_rest_day: isSunday(today),
    dsa_minutes: 0,
    interview_prep_minutes: 0,
    summary: '',
  })
  const [saving, setSaving] = useState(false)
  const [savedAt, setSavedAt] = useState(null)
  const [recentVideos, setRecentVideos] = useState([])

  useEffect(() => {
    if (!user) return
    const since = lastNDays(105)[0]

    supabase
      .from('daily_logs')
      .select('*')
      .eq('user_id', user.id)
      .gte('log_date', since)
      .then(({ data }) => {
        const map = {}
        for (const row of data ?? []) map[row.log_date] = row
        setLogsByDate(map)
        if (map[today]) setTodayLog(map[today])
      })

    supabase
      .from('videos')
      .select('*')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false })
      .limit(4)
      .then(({ data }) => setRecentVideos(data ?? []))
  }, [user, today])

  async function saveTodayLog(patch) {
    if (!user) return
    const next = { ...todayLog, ...patch }
    setTodayLog(next)
    setSaving(true)
    const { data, error } = await supabase
      .from('daily_logs')
      .upsert({ user_id: user.id, log_date: today, ...next }, { onConflict: 'user_id,log_date' })
      .select()
      .single()
    setSaving(false)
    if (!error && data) {
      setLogsByDate((prev) => ({ ...prev, [today]: data }))
      setSavedAt(new Date())
    }
  }

  const currentPhase = phases.find((p) => p.id === currentPhaseId)
  const currentTopics = useMemo(
    () => (currentPhase ? (topicsByPhase[currentPhase.id] ?? []).filter((t) => t.tier === 'master') : []),
    [currentPhase, topicsByPhase]
  )

  return (
    <div className="space-y-8 pb-16">
      <div>
        <p className="text-xs font-mono uppercase tracking-wider text-paper-500">{formatHuman(today)}</p>
        <h1 className="font-display text-2xl font-semibold text-paper-100 mt-1">
          {profile?.display_name ? `Welcome back, ${profile.display_name}` : 'Welcome back'}
        </h1>
        <p className="text-paper-300 mt-1">
          You're {overallProgress}% through the roadmap
          {currentPhase ? (
            <>
              , currently on <span className="text-amber-400">Phase {currentPhase.number} · {currentPhase.title}</span>
            </>
          ) : null}
          .
        </p>
      </div>

      {/* Today's log */}
      <section className="card-surface rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-base font-semibold text-paper-100 flex items-center gap-2.5">
            <IconBadge icon={Sparkles} color="amber" />
            Today's log
          </h2>
          <label className="flex items-center gap-2 text-sm text-paper-300 cursor-pointer">
            <input
              type="checkbox"
              checked={todayLog.is_rest_day}
              onChange={(e) => saveTodayLog({ is_rest_day: e.target.checked })}
              className="accent-teal-400 w-4 h-4"
            />
            <Moon className="w-3.5 h-3.5" strokeWidth={1.75} />
            Rest day
          </label>
        </div>

        {todayLog.is_rest_day ? (
          <p className="text-sm text-paper-500 italic">Resting today — no pressure to log anything else. See you tomorrow.</p>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wide text-paper-500 mb-1.5">
                  DSA minutes
                </label>
                <input
                  type="number"
                  min="0"
                  value={todayLog.dsa_minutes}
                  onChange={(e) => setTodayLog((p) => ({ ...p, dsa_minutes: Number(e.target.value) }))}
                  onFocus={(e) => e.target.select()}
                  onBlur={() => saveTodayLog({})}
                  className="w-full bg-ink-800 border border-ink-600 rounded-lg px-3 py-2 text-paper-100 focus:border-amber-400 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-mono uppercase tracking-wide text-paper-500 mb-1.5">
                  YouTube video watch hours
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  value={todayLog.interview_prep_minutes}
                  onChange={(e) => setTodayLog((p) => ({ ...p, interview_prep_minutes: Number(e.target.value) }))}
                  onFocus={(e) => e.target.select()}
                  onBlur={() => saveTodayLog({})}
                  className="w-full bg-ink-800 border border-ink-600 rounded-lg px-3 py-2 text-paper-100 focus:border-amber-400 outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-mono uppercase tracking-wide text-paper-500 mb-1.5">
                What did you work on?
              </label>
              <textarea
                rows={3}
                value={todayLog.summary ?? ''}
                onChange={(e) => setTodayLog((p) => ({ ...p, summary: e.target.value }))}
                onBlur={() => saveTodayLog({})}
                placeholder="e.g. Watched KV cache explainer, rebuilt mini-GPT attention block from memory…"
                className="w-full bg-ink-800 border border-ink-600 rounded-lg px-3 py-2 text-paper-100 placeholder:text-paper-500 focus:border-amber-400 outline-none resize-none"
              />
            </div>
          </div>
        )}
        <p className="text-[11px] font-mono text-paper-500 mt-3 h-4">
          {saving ? 'Saving…' : savedAt ? `Saved ${savedAt.toLocaleTimeString()}` : ''}
        </p>
      </section>

      {/* Heatmap */}
      <section className="card-surface rounded-2xl p-6">
        <h2 className="font-display text-base font-semibold text-paper-100 mb-4">Consistency, last 15 weeks</h2>
        <Heatmap logsByDate={logsByDate} />
      </section>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Current phase focus */}
        <section className="card-surface rounded-2xl p-6">
          <h2 className="font-display text-base font-semibold text-paper-100 mb-1 flex items-center gap-2.5">
            <IconBadge icon={ListChecks} color="amber" />
            Current focus
          </h2>
          {currentPhase && (
            <>
              <p className="text-sm text-paper-500 mb-4">
                Phase {currentPhase.number} · {phaseProgress[currentPhase.id] ?? 0}% complete
              </p>
              <ul className="space-y-2">
                {currentTopics.slice(0, 5).map((t) => (
                  <li key={t.id} className="flex items-start gap-2 text-sm">
                    <span
                      className={`mt-0.5 w-3.5 h-3.5 rounded-full border shrink-0 ${
                        progress[t.id] === 'done'
                          ? 'bg-amber-400 border-amber-400'
                          : progress[t.id] === 'in_progress'
                          ? 'border-teal-400'
                          : 'border-ink-600'
                      }`}
                    />
                    <span className={progress[t.id] === 'done' ? 'text-paper-500 line-through' : 'text-paper-300'}>
                      {t.title}
                    </span>
                  </li>
                ))}
              </ul>
              <Link
                to={`/phase/${currentPhase.id}`}
                className="inline-block mt-4 text-sm text-amber-400 hover:text-amber-500 transition-colors"
              >
                Open Phase {currentPhase.number} →
              </Link>
            </>
          )}
        </section>

        {/* Recent videos */}
        <section className="card-surface rounded-2xl p-6">
          <h2 className="font-display text-base font-semibold text-paper-100 mb-4 flex items-center gap-2.5">
            <IconBadge icon={Video} color="teal" />
            Recently watched
          </h2>
          {recentVideos.length === 0 ? (
            <p className="text-sm text-paper-500">
              No videos logged yet. Add one from any phase page to start tracking watch time.
            </p>
          ) : (
            <ul className="space-y-3">
              {recentVideos.map((v) => (
                <li key={v.id} className="flex items-center justify-between text-sm gap-2">
                  <span className="text-paper-300 truncate min-w-0 pr-1">{v.title}</span>
                  <span className="font-mono text-xs text-paper-500 shrink-0">
                    {v.completed ? 'done' : `${v.minutes_watched}m`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {loading && <p className="text-xs text-paper-500 font-mono">Loading curriculum…</p>}
    </div>
  )
}
