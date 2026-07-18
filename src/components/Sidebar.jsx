import { NavLink } from 'react-router-dom'
import { Compass, LayoutDashboard, CalendarDays, MessagesSquare, Download, LogOut, Flame } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCurriculum } from '../context/CurriculumContext'

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/interview', label: 'Interview prep', icon: MessagesSquare },
  { to: '/export', label: 'Export & share', icon: Download },
]

export default function Sidebar() {
  const { profile, signOut } = useAuth()
  const { phases, phaseProgress, currentPhaseId } = useCurriculum()

  return (
    <aside className="w-72 shrink-0 h-screen sticky top-0 bg-ink-900 border-r border-ink-700 flex flex-col">
      <div className="px-6 pt-6 pb-5 border-b border-ink-700">
        <div className="flex items-center gap-2.5">
          <Compass className="w-5 h-5 text-amber-400" strokeWidth={1.75} />
          <span className="font-display text-base font-semibold tracking-tight text-paper-100">Waypoint</span>
        </div>
        <p className="text-xs text-paper-500 mt-1 font-mono">{profile?.display_name ?? '…'}</p>
      </div>

      <nav className="px-4 py-4 space-y-0.5 border-b border-ink-700">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${
                isActive ? 'bg-ink-800 text-paper-100' : 'text-paper-300 hover:bg-ink-800 hover:text-paper-100'
              }`
            }
          >
            <Icon className="w-4 h-4" strokeWidth={1.75} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Signature element: the Phase Rail — the roadmap itself as navigation */}
      <div className="flex-1 overflow-y-auto px-4 py-5">
        <p className="text-[11px] font-mono uppercase tracking-wider text-paper-500 px-3 mb-3">The Route</p>
        <ol className="relative">
          {phases.map((phase, idx) => {
            const pct = phaseProgress[phase.id] ?? 0
            const isDone = pct >= 100
            const isCurrent = phase.id === currentPhaseId
            const isLast = idx === phases.length - 1

            return (
              <li key={phase.id} className="relative pl-7 pb-5 last:pb-0">
                {!isLast && (
                  <span
                    className="absolute left-[11px] top-6 bottom-0 w-px"
                    style={{
                      background: isDone ? 'var(--color-amber-400)' : 'var(--color-ink-600)',
                    }}
                  />
                )}
                <span
                  className={`absolute left-0 top-0.5 w-[23px] h-[23px] rounded-full border-2 flex items-center justify-center text-[10px] font-mono ${
                    isDone
                      ? 'bg-amber-400 border-amber-400 text-ink-950'
                      : isCurrent
                      ? 'border-amber-400 text-amber-400 bg-ink-900'
                      : 'border-ink-600 text-paper-500 bg-ink-900'
                  }`}
                >
                  {isDone ? '✓' : phase.number}
                  {isCurrent && !isDone && (
                    <span className="absolute inset-0 rounded-full border-2 border-amber-400 animate-ping opacity-40" />
                  )}
                </span>
                <NavLink
                  to={`/phase/${phase.id}`}
                  className={({ isActive }) =>
                    `block group ${isActive ? 'text-paper-100' : ''}`
                  }
                >
                  <p
                    className={`text-[13px] leading-tight font-medium group-hover:text-paper-100 transition-colors ${
                      isCurrent ? 'text-paper-100' : 'text-paper-300'
                    }`}
                  >
                    {phase.title}
                    {phase.is_critical && (
                      <Flame className="inline w-3 h-3 ml-1 mb-0.5 text-rose-400" strokeWidth={2} />
                    )}
                  </p>
                  <p className="text-[11px] font-mono text-paper-500 mt-0.5">{phase.week_range} · {pct}%</p>
                </NavLink>
              </li>
            )
          })}
        </ol>
      </div>

      <div className="px-4 py-4 border-t border-ink-700">
        <button
          onClick={signOut}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-paper-500 hover:text-paper-100 hover:bg-ink-800 transition-colors"
        >
          <LogOut className="w-4 h-4" strokeWidth={1.75} />
          Sign out
        </button>
      </div>
    </aside>
  )
}
