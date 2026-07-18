import { Video } from 'lucide-react'
import { useCurriculum } from '../context/CurriculumContext'

const TIER_META = {
  master: { label: 'Master', dot: 'bg-amber-400', text: 'text-amber-400' },
  moderate: { label: 'Moderate', dot: 'bg-teal-400', text: 'text-teal-400' },
  drop: { label: 'Drop / defer', dot: 'bg-ink-500', text: 'text-paper-500' },
}

function statusOf(progress, id) {
  return progress[id] ?? 'not_started'
}

export default function TopicChecklist({ topics }) {
  const { progress, setTopicStatus } = useCurriculum()

  const groups = ['master', 'moderate', 'drop'].map((tier) => ({
    tier,
    items: topics.filter((t) => t.tier === tier),
  }))

  function cycleStatus(current) {
    if (current === 'not_started') return 'in_progress'
    if (current === 'in_progress') return 'done'
    return 'not_started'
  }

  return (
    <div className="space-y-6">
      {groups.map(({ tier, items }) => {
        if (items.length === 0) return null
        const meta = TIER_META[tier]
        return (
          <div key={tier}>
            <div className="flex items-center gap-2 mb-3">
              <span className={`w-2 h-2 rounded-full ${meta.dot}`} />
              <h3 className={`text-xs font-mono uppercase tracking-wider ${meta.text}`}>{meta.label}</h3>
            </div>
            <ul className="space-y-2.5">
              {items.map((t) => {
                const status = statusOf(progress, t.id)
                return (
                  <li key={t.id} className="flex items-start gap-3 bg-ink-800/60 rounded-lg px-3.5 py-3">
                    <button
                      onClick={() => setTopicStatus(t.id, cycleStatus(status))}
                      className={`mt-0.5 w-4 h-4 rounded-full border shrink-0 transition-colors ${
                        status === 'done'
                          ? 'bg-amber-400 border-amber-400'
                          : status === 'in_progress'
                          ? 'border-teal-400 bg-teal-400/30'
                          : 'border-ink-500 hover:border-paper-300'
                      }`}
                      aria-label={`Mark "${t.title}" — currently ${status.replace('_', ' ')}`}
                      title="Click to cycle: not started → in progress → done"
                    />
                    <div className="min-w-0">
                      <p className={`text-sm ${status === 'done' ? 'text-paper-500 line-through' : 'text-paper-100'}`}>
                        {t.title}
                      </p>
                      {t.note && <p className="text-xs text-paper-500 mt-1">{t.note}</p>}
                      {t.youtube_query && (
                        <p className="text-xs text-teal-400/90 mt-1 flex items-center gap-1.5 font-mono">
                          <Video className="w-3 h-3" strokeWidth={2} />
                          "{t.youtube_query}" — {t.youtube_channel}
                        </p>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>
        )
      })}
    </div>
  )
}
