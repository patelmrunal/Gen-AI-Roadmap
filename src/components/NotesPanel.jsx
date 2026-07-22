import { useEffect, useState } from 'react'
import { Plus, Trash2, NotebookPen } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'

function shortDate(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

// If logDate is provided, notes are scoped to that day (daily journal).
// Otherwise notes are scoped to the phase only (phase reference notes).
//
// Layout uses container queries (@container / @sm:), not viewport breakpoints —
// this panel gets dropped into both a full-width tab and a narrow ~320px
// calendar sidebar, and a viewport-based `sm:` would flip to the two-column
// layout in the narrow spot too, crushing the editor down to nothing.
export default function NotesPanel({ phaseId = null, logDate = null }) {
  const { user } = useAuth()
  const [notes, setNotes] = useState([])
  const [activeId, setActiveId] = useState(null)

  async function load() {
    let query = supabase.from('notes').select('*').eq('user_id', user.id)
    query = phaseId ? query.eq('phase_id', phaseId) : query.is('phase_id', null)
    query = logDate ? query.eq('log_date', logDate) : query.is('log_date', null)
    const { data } = await query.order('updated_at', { ascending: false })
    setNotes(data ?? [])
  }

  useEffect(() => {
    load()
    setActiveId(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phaseId, logDate])

  async function addNote() {
    const { data, error } = await supabase
      .from('notes')
      .insert({ user_id: user.id, phase_id: phaseId, log_date: logDate, title: 'Untitled note', content: '' })
      .select()
      .single()
    if (!error) {
      setNotes((prev) => [data, ...prev])
      setActiveId(data.id)
    }
  }

  async function updateNote(id, patch) {
    const updated_at = new Date().toISOString()
    setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, ...patch, updated_at } : n)))
    await supabase.from('notes').update({ ...patch, updated_at }).eq('id', id)
  }

  async function deleteNote(id) {
    setNotes((prev) => prev.filter((n) => n.id !== id))
    if (activeId === id) setActiveId(null)
    await supabase.from('notes').delete().eq('id', id)
  }

  const active = notes.find((n) => n.id === activeId)

  return (
    <div className="@container">
      <div className="grid @sm:grid-cols-[minmax(0,200px)_minmax(0,1fr)] gap-3 @sm:gap-4">
        <div className="min-w-0">
          <button
            onClick={addNote}
            className="flex items-center gap-1.5 text-sm text-ink-950 font-medium bg-amber-400 hover:bg-amber-500 active:scale-[0.98] rounded-lg px-3 py-1.5 mb-3 transition-all"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
            New note
          </button>
          <ul className="flex @sm:flex-col gap-1.5 overflow-x-auto @sm:overflow-visible -mx-1 px-1 @sm:mx-0 @sm:px-0 pb-1 @sm:pb-0">
            {notes.map((n) => {
              const isActive = activeId === n.id
              return (
                <li key={n.id} className="shrink-0 @sm:shrink @sm:w-full">
                  <button
                    onClick={() => setActiveId(n.id)}
                    className={`block text-left px-3 py-2 rounded-lg border-l-2 transition-colors max-w-[200px] @sm:max-w-none @sm:w-full ${
                      isActive
                        ? 'bg-ink-800 border-amber-400'
                        : 'border-transparent hover:bg-ink-800/60'
                    }`}
                  >
                    <p className={`text-sm truncate ${isActive ? 'text-paper-100' : 'text-paper-300'}`}>
                      {n.title || 'Untitled note'}
                    </p>
                    {n.updated_at && (
                      <p className="text-[10px] font-mono text-paper-500 mt-0.5">{shortDate(n.updated_at)}</p>
                    )}
                  </button>
                </li>
              )
            })}
            {notes.length === 0 && <p className="text-xs text-paper-500 px-1 py-2">No notes yet.</p>}
          </ul>
        </div>

        <div className="bg-ink-800/50 border border-ink-700/60 rounded-xl p-4 min-h-[220px] min-w-0 flex flex-col">
          {active ? (
            <div className="flex-1 flex flex-col gap-3">
              <div className="flex items-start gap-2">
                <input
                  value={active.title}
                  onChange={(e) => updateNote(active.id, { title: e.target.value })}
                  placeholder="Untitled note"
                  className="flex-1 min-w-0 bg-transparent text-paper-100 font-display font-semibold outline-none border-b border-transparent focus:border-amber-400 pb-1"
                />
                <button
                  onClick={() => deleteNote(active.id)}
                  className="text-paper-500 hover:text-rose-400 shrink-0 p-1 -m-1"
                  aria-label="Delete note"
                >
                  <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                </button>
              </div>
              <textarea
                rows={10}
                value={active.content}
                onChange={(e) => updateNote(active.id, { content: e.target.value })}
                placeholder="Write here…"
                className="w-full flex-1 bg-transparent text-sm text-paper-300 placeholder:text-paper-500 outline-none resize-none leading-relaxed break-words whitespace-pre-wrap"
              />
              {active.updated_at && (
                <p className="text-[11px] font-mono text-paper-500 pt-1 border-t border-ink-700/60">
                  Updated {new Date(active.updated_at).toLocaleString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    hour: 'numeric',
                    minute: '2-digit',
                  })}
                </p>
              )}
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center gap-2 py-8">
              <NotebookPen className="w-6 h-6 text-paper-500" strokeWidth={1.5} />
              <p className="text-sm text-paper-500">Select a note, or create a new one.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
