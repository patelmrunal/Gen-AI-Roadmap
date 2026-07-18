import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from './AuthContext'

const CurriculumContext = createContext(null)

export function CurriculumProvider({ children }) {
  const { user } = useAuth()
  const [phases, setPhases] = useState([])
  const [topics, setTopics] = useState([])
  const [parallelTracks, setParallelTracks] = useState([])
  const [progress, setProgress] = useState({}) // topic_id -> status
  const [loading, setLoading] = useState(true)

  const loadCurriculum = useCallback(async () => {
    const [{ data: phaseData }, { data: topicData }, { data: trackData }] = await Promise.all([
      supabase.from('phases').select('*').order('number'),
      supabase.from('topics').select('*').order('phase_id').order('sort_order'),
      supabase.from('parallel_tracks').select('*').order('sort_order'),
    ])
    setPhases(phaseData ?? [])
    setTopics(topicData ?? [])
    setParallelTracks(trackData ?? [])
  }, [])

  const loadProgress = useCallback(async () => {
    if (!user) return
    const { data } = await supabase.from('topic_progress').select('topic_id, status').eq('user_id', user.id)
    const map = {}
    for (const row of data ?? []) map[row.topic_id] = row.status
    setProgress(map)
  }, [user])

  useEffect(() => {
    setLoading(true)
    Promise.all([loadCurriculum(), loadProgress()]).finally(() => setLoading(false))
  }, [loadCurriculum, loadProgress])

  const setTopicStatus = useCallback(
    async (topicId, status) => {
      if (!user) return
      setProgress((prev) => ({ ...prev, [topicId]: status }))
      await supabase
        .from('topic_progress')
        .upsert({ user_id: user.id, topic_id: topicId, status, updated_at: new Date().toISOString() }, { onConflict: 'user_id,topic_id' })
    },
    [user]
  )

  const topicsByPhase = useMemo(() => {
    const map = {}
    for (const t of topics) {
      if (!map[t.phase_id]) map[t.phase_id] = []
      map[t.phase_id].push(t)
    }
    return map
  }, [topics])

  // Progress % per phase, weighted toward "master" topics since those are
  // what the guide says actually gets tested.
  const phaseProgress = useMemo(() => {
    const result = {}
    for (const phase of phases) {
      const phaseTopics = (topicsByPhase[phase.id] ?? []).filter((t) => t.tier !== 'drop')
      if (phaseTopics.length === 0) {
        result[phase.id] = 0
        continue
      }
      const weight = (t) => (t.tier === 'master' ? 2 : 1)
      const totalWeight = phaseTopics.reduce((sum, t) => sum + weight(t), 0)
      const doneWeight = phaseTopics.reduce((sum, t) => sum + (progress[t.id] === 'done' ? weight(t) : 0), 0)
      result[phase.id] = totalWeight === 0 ? 0 : Math.round((doneWeight / totalWeight) * 100)
    }
    return result
  }, [phases, topicsByPhase, progress])

  const overallProgress = useMemo(() => {
    const values = Object.values(phaseProgress)
    if (values.length === 0) return 0
    return Math.round(values.reduce((a, b) => a + b, 0) / values.length)
  }, [phaseProgress])

  const currentPhaseId = useMemo(() => {
    const firstIncomplete = phases.find((p) => (phaseProgress[p.id] ?? 0) < 100)
    return firstIncomplete?.id ?? phases[phases.length - 1]?.id
  }, [phases, phaseProgress])

  const value = {
    phases,
    topics,
    topicsByPhase,
    parallelTracks,
    progress,
    phaseProgress,
    overallProgress,
    currentPhaseId,
    loading,
    setTopicStatus,
    reload: () => Promise.all([loadCurriculum(), loadProgress()]),
  }

  return <CurriculumContext.Provider value={value}>{children}</CurriculumContext.Provider>
}

export function useCurriculum() {
  const ctx = useContext(CurriculumContext)
  if (!ctx) throw new Error('useCurriculum must be used within CurriculumProvider')
  return ctx
}
