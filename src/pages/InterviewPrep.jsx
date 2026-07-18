import { useEffect, useState } from 'react'
import { Plus, Trash2, Star } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { formatHuman } from '../utils/dateHelpers'

export default function InterviewPrep() {
  const { user } = useAuth()
  const [logs, setLogs] = useState([])
  const [question, setQuestion] = useState('')
  const [notes, setNotes] = useState('')
  const [rating, setRating] = useState(3)

  async function load() {
    const { data } = await supabase
      .from('interview_logs')
      .select('*')
      .eq('user_id', user.id)
      .order('log_date', { ascending: false })
    setLogs(data ?? [])
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function addLog(e) {
    e.preventDefault()
    if (!question.trim()) return
    const { error } = await supabase.from('interview_logs').insert({
      user_id: user.id,
      question: question.trim(),
      notes: notes.trim(),
      self_rating: rating,
    })
    if (!error) {
      setQuestion('')
      setNotes('')
      setRating(3)
      load()
    }
  }

  async function deleteLog(id) {
    setLogs((prev) => prev.filter((l) => l.id !== id))
    await supabase.from('interview_logs').delete().eq('id', id)
  }

  const avgRating = logs.length ? (logs.reduce((s, l) => s + (l.self_rating ?? 0), 0) / logs.length).toFixed(1) : '—'

  return (
    <div className="pb-16">
      <div className="flex items-end justify-between mb-6">
        <h1 className="font-display text-2xl font-semibold text-paper-100">Interview prep</h1>
        <p className="text-sm text-paper-500 font-mono">
          {logs.length} questions logged · avg self-rating {avgRating}
        </p>
      </div>

      <form onSubmit={addLog} className="bg-ink-900 border border-ink-700 rounded-xl p-6 mb-6 space-y-3">
        <div>
          <label className="block text-xs font-mono uppercase tracking-wide text-paper-500 mb-1.5">
            Question or prompt you practiced
          </label>
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="e.g. Why does attention use a dot product instead of Euclidean distance?"
            className="w-full bg-ink-800 border border-ink-600 rounded-lg px-3.5 py-2.5 text-paper-100 placeholder:text-paper-500 focus:border-amber-400 outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-mono uppercase tracking-wide text-paper-500 mb-1.5">
            Your answer / notes on what to improve
          </label>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full bg-ink-800 border border-ink-600 rounded-lg px-3.5 py-2.5 text-paper-100 placeholder:text-paper-500 focus:border-amber-400 outline-none resize-none"
          />
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <span className="text-xs font-mono text-paper-500 mr-2">Confidence</span>
            {[1, 2, 3, 4, 5].map((n) => (
              <button type="button" key={n} onClick={() => setRating(n)}>
                <Star
                  className={`w-4 h-4 ${n <= rating ? 'text-amber-400 fill-amber-400' : 'text-ink-600'}`}
                  strokeWidth={1.5}
                />
              </button>
            ))}
          </div>
          <button
            type="submit"
            className="flex items-center gap-1.5 text-sm text-ink-950 bg-amber-400 hover:bg-amber-500 rounded-lg px-3.5 py-2 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2} />
            Log it
          </button>
        </div>
      </form>

      <ul className="space-y-3">
        {logs.map((l) => (
          <li key={l.id} className="bg-ink-900 border border-ink-700 rounded-xl p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm text-paper-100 font-medium">{l.question}</p>
                {l.notes && <p className="text-sm text-paper-500 mt-1.5 leading-relaxed">{l.notes}</p>}
                <div className="flex items-center gap-3 mt-2.5">
                  <span className="text-[11px] font-mono text-paper-500">{formatHuman(l.log_date)}</span>
                  <span className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3 h-3 ${i < (l.self_rating ?? 0) ? 'text-amber-400 fill-amber-400' : 'text-ink-600'}`}
                        strokeWidth={1.5}
                      />
                    ))}
                  </span>
                </div>
              </div>
              <button onClick={() => deleteLog(l.id)} className="text-paper-500 hover:text-rose-400 shrink-0">
                <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
              </button>
            </div>
          </li>
        ))}
        {logs.length === 0 && <p className="text-sm text-paper-500">No interview practice logged yet.</p>}
      </ul>
    </div>
  )
}
