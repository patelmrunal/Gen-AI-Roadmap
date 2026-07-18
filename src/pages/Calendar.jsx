import { useEffect, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Moon } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { monthGrid, toISO, todayISO, isSunday } from '../utils/dateHelpers'
import NotesPanel from '../components/NotesPanel'

const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export default function CalendarPage() {
  const { user } = useAuth()
  const today = todayISO()
  const [cursor, setCursor] = useState(() => {
    const d = new Date()
    return { year: d.getFullYear(), month: d.getMonth() }
  })
  const [logsByDate, setLogsByDate] = useState({})
  const [selected, setSelected] = useState(today)

  const cells = useMemo(() => monthGrid(cursor.year, cursor.month), [cursor])

  useEffect(() => {
    if (!user) return
    const start = toISO(new Date(cursor.year, cursor.month, 1))
    const end = toISO(new Date(cursor.year, cursor.month + 1, 0))
    supabase
      .from('daily_logs')
      .select('*')
      .eq('user_id', user.id)
      .gte('log_date', start)
      .lte('log_date', end)
      .then(({ data }) => {
        const map = {}
        for (const row of data ?? []) map[row.log_date] = row
        setLogsByDate(map)
      })
  }, [user, cursor])

  const selectedLog = logsByDate[selected]

  async function toggleRest(date) {
    const current = logsByDate[date]
    const next = { is_rest_day: !(current?.is_rest_day ?? false) }
    const { data } = await supabase
      .from('daily_logs')
      .upsert({ user_id: user.id, log_date: date, ...next }, { onConflict: 'user_id,log_date' })
      .select()
      .single()
    if (data) setLogsByDate((prev) => ({ ...prev, [date]: data }))
  }

  function monthLabel() {
    return new Date(cursor.year, cursor.month, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  }

  return (
    <div className="pb-16">
      <h1 className="font-display text-2xl font-semibold text-paper-100 mb-6">Calendar</h1>

      <div className="grid lg:grid-cols-[1fr_320px] gap-6">
        <div className="bg-ink-900 border border-ink-700 rounded-xl p-6">
          <div className="flex items-center justify-between mb-5">
            <button
              onClick={() => setCursor((c) => (c.month === 0 ? { year: c.year - 1, month: 11 } : { ...c, month: c.month - 1 }))}
              className="p-1.5 rounded-lg text-paper-500 hover:text-paper-100 hover:bg-ink-800"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <h2 className="font-display text-sm font-semibold text-paper-100">{monthLabel()}</h2>
            <button
              onClick={() => setCursor((c) => (c.month === 11 ? { year: c.year + 1, month: 0 } : { ...c, month: c.month + 1 }))}
              className="p-1.5 rounded-lg text-paper-500 hover:text-paper-100 hover:bg-ink-800"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1.5 mb-1.5">
            {WEEKDAY_LABELS.map((d) => (
              <div key={d} className="text-center text-[11px] font-mono text-paper-500 py-1">
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {cells.map((date, i) => {
              if (!date) return <div key={i} />
              const log = logsByDate[date]
              const day = Number(date.slice(-2))
              const isToday = date === today
              const isSelected = date === selected
              const sunday = isSunday(date)
              return (
                <button
                  key={date}
                  onClick={() => setSelected(date)}
                  className={`aspect-square rounded-lg text-xs font-mono flex flex-col items-center justify-center gap-0.5 transition-colors relative ${
                    isSelected ? 'ring-2 ring-amber-400' : ''
                  } ${
                    log?.is_rest_day
                      ? 'bg-teal-400/15 text-teal-400'
                      : log
                      ? 'bg-amber-400/15 text-amber-400'
                      : sunday
                      ? 'bg-ink-800/40 text-paper-500'
                      : 'bg-ink-800 text-paper-300 hover:bg-ink-700'
                  } ${isToday ? 'border border-amber-400' : ''}`}
                >
                  {day}
                  {log?.is_rest_day && <Moon className="w-2.5 h-2.5" strokeWidth={2} />}
                </button>
              )
            })}
          </div>
        </div>

        {/* Selected day panel */}
        <div className="bg-ink-900 border border-ink-700 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-sm font-semibold text-paper-100">
              {new Date(selected + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
            </h3>
            <button
              onClick={() => toggleRest(selected)}
              className={`text-xs font-mono px-2.5 py-1 rounded-full border transition-colors ${
                selectedLog?.is_rest_day
                  ? 'bg-teal-400/15 border-teal-400/40 text-teal-400'
                  : 'border-ink-600 text-paper-500 hover:text-paper-300'
              }`}
            >
              {selectedLog?.is_rest_day ? 'Rest day' : 'Mark rest'}
            </button>
          </div>

          {selectedLog ? (
            <div className="space-y-2 text-sm mb-4">
              <p className="text-paper-300">
                <span className="font-mono text-paper-500">DSA:</span> {selectedLog.dsa_minutes ?? 0}m ·{' '}
                <span className="font-mono text-paper-500">Interview:</span> {selectedLog.interview_prep_minutes ?? 0}m
              </p>
              {selectedLog.summary && <p className="text-paper-300 leading-relaxed">{selectedLog.summary}</p>}
            </div>
          ) : (
            <p className="text-sm text-paper-500 mb-4">No log entry for this day.</p>
          )}

          <div className="pt-4 border-t border-ink-700">
            <p className="text-xs font-mono uppercase tracking-wide text-paper-500 mb-3">Journal notes</p>
            <NotesPanel logDate={selected} />
          </div>
        </div>
      </div>
    </div>
  )
}
