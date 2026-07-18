import { useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'

// If logDate is provided, notes are scoped to that day (daily journal).
// Otherwise notes are scoped to the phase only (phase reference notes).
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
    setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, ...patch } : n)))
    await supabase.from('notes').update({ ...patch, updated_at: new Date().toISOString() }).eq('id', id)
  }

  async function deleteNote(id) {
    setNotes((prev) => prev.filter((n) => n.id !== id))
    if (activeId === id) setActiveId(null)
    await supabase.from('notes').delete().eq('id', id)
  }

  const active = notes.find((n) => n.id === activeId)

  return (
    <div className="grid sm:grid-cols-[200px_1fr] gap-4">
      <div>
        <button
          onClick={addNote}
          className="flex items-center gap-1.5 text-sm text-ink-950 bg-amber-400 hover:bg-amber-500 rounded-lg px-3 py-1.5 mb-3 transition-colors"
        >
          <Plus className="w-3.5 h-3.5" strokeWidth={2} />
          New note
        </button>
        <ul className="space-y-1">
          {notes.map((n) => (
            <li key={n.id}>
              <button
                onClick={() => setActiveId(n.id)}
                className={`w-full text-left text-sm px-2.5 py-2 rounded-lg truncate transition-colors ${
                  activeId === n.id ? 'bg-ink-800 text-paper-100' : 'text-paper-300 hover:bg-ink-800/60'
                }`}
              >
                {n.title || 'Untitled note'}
              </button>
            </li>
          ))}
          {notes.length === 0 && <p className="text-xs text-paper-500 px-1">No notes yet.</p>}
        </ul>
      </div>

      <div className="bg-ink-800/60 rounded-lg p-4 min-h-[200px]">
        {active ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <input
                value={active.title}
                onChange={(e) => updateNote(active.id, { title: e.target.value })}
                className="flex-1 bg-transparent text-paper-100 font-medium outline-none border-b border-transparent focus:border-amber-400"
              />
              <button onClick={() => deleteNote(active.id)} className="text-paper-500 hover:text-rose-400 shrink-0">
                <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
              </button>
            </div>
            <textarea
              rows={10}
              value={active.content}
              onChange={(e) => updateNote(active.id, { content: e.target.value })}
              placeholder="Write here…"
              className="w-full bg-transparent text-sm text-paper-300 placeholder:text-paper-500 outline-none resize-none leading-relaxed"
            />
          </div>
        ) : (
          <p className="text-sm text-paper-500">Select a note, or create a new one.</p>
        )}
      </div>
    </div>
  )
}
