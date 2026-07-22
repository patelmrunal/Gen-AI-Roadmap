import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Flame } from 'lucide-react'
import { useCurriculum } from '../context/CurriculumContext'
import TopicChecklist from '../components/TopicChecklist'
import NotesPanel from '../components/NotesPanel'
import VideoManager from '../components/VideoManager'
import FileManager from '../components/FileManager'

const TABS = ['Topics', 'Notes', 'Videos', 'Files']

export default function PhaseDetail() {
  const { phaseId } = useParams()
  const id = Number(phaseId)
  const { phases, topicsByPhase, phaseProgress } = useCurriculum()
  const [tab, setTab] = useState('Topics')

  const phase = phases.find((p) => p.id === id)
  const topics = topicsByPhase[id] ?? []

  if (!phase) {
    return <p className="text-paper-500">Loading phase…</p>
  }

  return (
    <div className="pb-16">
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-paper-500 hover:text-paper-100 mb-5 transition-colors">
        <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
        Dashboard
      </Link>

      <div className="flex items-start justify-between gap-4 mb-1">
        <h1 className="font-display text-2xl font-semibold text-paper-100 flex items-center gap-2 min-w-0 break-words">
          Phase {phase.number} · {phase.title}
          {phase.is_critical && <Flame className="w-5 h-5 text-rose-400 shrink-0" strokeWidth={2} />}
        </h1>
        <span className="font-mono text-sm text-amber-400 shrink-0">{phaseProgress[phase.id] ?? 0}%</span>
      </div>
      <p className="text-paper-500 mb-1">{phase.subtitle}</p>
      <p className="font-mono text-xs text-paper-500 mb-6">{phase.week_range}</p>

      <div className="flex gap-1 border-b border-ink-700 mb-6">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px ${
              tab === t ? 'text-amber-400 border-amber-400' : 'text-paper-500 border-transparent hover:text-paper-300'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'Topics' && <TopicChecklist topics={topics} />}
      {tab === 'Notes' && <NotesPanel phaseId={id} />}
      {tab === 'Videos' && <VideoManager phaseId={id} />}
      {tab === 'Files' && <FileManager phaseId={id} />}
    </div>
  )
}
