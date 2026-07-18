import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Compass, Flame, Video, MessagesSquare } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import Heatmap from '../components/Heatmap'
import { lastNDays } from '../utils/dateHelpers'

export default function PublicJourney() {
  const { slug } = useParams()
  const [state, setState] = useState({ status: 'loading' })

  useEffect(() => {
    let cancelled = false
    async function load() {
      const { data: profile } = await supabase
        .from('profiles')
        .select('id, display_name, is_public')
        .eq('public_slug', slug)
        .maybeSingle()

      if (!profile || !profile.is_public) {
        if (!cancelled) setState({ status: 'not_found' })
        return
      }

      const since = lastNDays(105)[0]
      const [{ data: phases }, { data: topics }, { data: progress }, { data: logs }, { data: videos }, { count: interviewCount }] =
        await Promise.all([
          supabase.from('phases').select('*').order('number'),
          supabase.from('topics').select('*').order('phase_id').order('sort_order'),
          supabase.from('topic_progress').select('topic_id, status').eq('user_id', profile.id),
          supabase.from('daily_logs').select('*').eq('user_id', profile.id).gte('log_date', since),
          supabase.from('videos').select('*').eq('user_id', profile.id),
          supabase.from('interview_logs').select('id', { count: 'exact', head: true }).eq('user_id', profile.id),
        ])

      if (cancelled) return

      const progressMap = {}
      for (const p of progress ?? []) progressMap[p.topic_id] = p.status

      const topicsByPhase = {}
      for (const t of topics ?? []) {
        if (!topicsByPhase[t.phase_id]) topicsByPhase[t.phase_id] = []
        topicsByPhase[t.phase_id].push(t)
      }

      const phaseProgress = {}
      for (const phase of phases ?? []) {
        const relevant = (topicsByPhase[phase.id] ?? []).filter((t) => t.tier !== 'drop')
        const weight = (t) => (t.tier === 'master' ? 2 : 1)
        const total = relevant.reduce((s, t) => s + weight(t), 0)
        const done = relevant.reduce((s, t) => s + (progressMap[t.id] === 'done' ? weight(t) : 0), 0)
        phaseProgress[phase.id] = total === 0 ? 0 : Math.round((done / total) * 100)
      }
      const overall = phases?.length
        ? Math.round(Object.values(phaseProgress).reduce((a, b) => a + b, 0) / phases.length)
        : 0

      const logsByDate = {}
      for (const l of logs ?? []) logsByDate[l.log_date] = l

      setState({
        status: 'ready',
        displayName: profile.display_name,
        phases: phases ?? [],
        phaseProgress,
        overall,
        logsByDate,
        videos: videos ?? [],
        interviewCount: interviewCount ?? 0,
      })
    }
    load()
    return () => {
      cancelled = true
    }
  }, [slug])

  if (state.status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ink-950">
        <Compass className="w-6 h-6 text-amber-400 animate-pulse" strokeWidth={1.75} />
      </div>
    )
  }

  if (state.status === 'not_found') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ink-950 text-center px-6">
        <div>
          <Compass className="w-8 h-8 text-paper-500 mx-auto mb-4" strokeWidth={1.5} />
          <p className="text-paper-300">This journey isn't public (or doesn't exist).</p>
        </div>
      </div>
    )
  }

  const completedVideos = state.videos.filter((v) => v.completed).length

  return (
    <div className="min-h-screen bg-ink-950">
      <div className="max-w-3xl mx-auto px-6 py-12">
        <div className="flex items-center gap-2.5 mb-1">
          <Compass className="w-5 h-5 text-amber-400" strokeWidth={1.75} />
          <span className="font-display text-sm font-semibold text-paper-500">Waypoint · Public journey</span>
        </div>
        <h1 className="font-display text-3xl font-semibold text-paper-100 mt-3">{state.displayName}'s GenAI Engineer roadmap</h1>
        <p className="text-paper-300 mt-2">{state.overall}% through the full 10-phase roadmap.</p>

        <div className="grid grid-cols-3 gap-4 mt-8">
          <div className="bg-ink-900 border border-ink-700 rounded-xl p-4">
            <p className="font-display text-2xl font-semibold text-amber-400">{state.overall}%</p>
            <p className="text-xs text-paper-500 mt-1">Overall progress</p>
          </div>
          <div className="bg-ink-900 border border-ink-700 rounded-xl p-4">
            <p className="font-display text-2xl font-semibold text-teal-400 flex items-center gap-1.5">
              <Video className="w-4 h-4" strokeWidth={2} />
              {completedVideos}
            </p>
            <p className="text-xs text-paper-500 mt-1">Videos completed</p>
          </div>
          <div className="bg-ink-900 border border-ink-700 rounded-xl p-4">
            <p className="font-display text-2xl font-semibold text-paper-100 flex items-center gap-1.5">
              <MessagesSquare className="w-4 h-4" strokeWidth={2} />
              {state.interviewCount}
            </p>
            <p className="text-xs text-paper-500 mt-1">Interview Qs practiced</p>
          </div>
        </div>

        <section className="bg-ink-900 border border-ink-700 rounded-xl p-6 mt-6">
          <h2 className="font-display text-base font-semibold text-paper-100 mb-4">Consistency, last 15 weeks</h2>
          <Heatmap logsByDate={state.logsByDate} />
        </section>

        <section className="mt-6 space-y-3">
          {state.phases.map((phase) => (
            <div key={phase.id} className="bg-ink-900 border border-ink-700 rounded-xl p-5">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium text-paper-100 flex items-center gap-1.5">
                  {phase.number}. {phase.title}
                  {phase.is_critical && <Flame className="w-3.5 h-3.5 text-rose-400" strokeWidth={2} />}
                </p>
                <span className="font-mono text-xs text-amber-400">{state.phaseProgress[phase.id] ?? 0}%</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-ink-700 overflow-hidden">
                <div
                  className="h-full bg-amber-400 rounded-full"
                  style={{ width: `${state.phaseProgress[phase.id] ?? 0}%` }}
                />
              </div>
            </div>
          ))}
        </section>

        <p className="text-center text-xs text-paper-500 font-mono mt-10">Built with Waypoint</p>
      </div>
    </div>
  )
}
