import { useMemo } from 'react'
import { lastNDays, isSunday } from '../utils/dateHelpers'

// logsByDate: { [isoDate]: { is_rest_day, dsa_minutes, interview_prep_minutes, summary } }
// Note: interview_prep_minutes now holds YouTube watch *hours* (column kept as-is to avoid a schema change).
export default function Heatmap({ logsByDate, days = 105 }) {
  const dates = useMemo(() => lastNDays(days), [days])

  // Pad the front so the grid starts on a Sunday, matching GitHub's layout.
  const padded = useMemo(() => {
    const first = new Date(dates[0] + 'T00:00:00')
    const padCount = first.getDay()
    return [...Array(padCount).fill(null), ...dates]
  }, [dates])

  const weeks = useMemo(() => {
    const cols = []
    for (let i = 0; i < padded.length; i += 7) cols.push(padded.slice(i, i + 7))
    return cols
  }, [padded])

  function levelFor(date) {
    if (!date) return null
    const log = logsByDate[date]
    if (!log) return { level: 0, rest: false }
    if (log.is_rest_day) return { level: -1, rest: true }
    const minutes = (log.dsa_minutes ?? 0) + (log.interview_prep_minutes ?? 0) * 60 + (log.summary ? 20 : 0)
    if (minutes === 0) return { level: 0, rest: false }
    if (minutes < 30) return { level: 1, rest: false }
    if (minutes < 60) return { level: 2, rest: false }
    if (minutes < 120) return { level: 3, rest: false }
    return { level: 4, rest: false }
  }

  const levelColor = {
    0: 'var(--color-ink-700)',
    1: '#4A3416',
    2: '#7A551F',
    3: '#B47D26',
    4: 'var(--color-amber-400)',
  }

  return (
    <div className="overflow-x-auto">
      <div className="inline-flex gap-[3px]">
        {weeks.map((week, wi) => (
          <div key={wi} className="flex flex-col gap-[3px]">
            {week.map((date, di) => {
              const info = levelFor(date)
              const isEmpty = date === null
              const isSun = date && isSunday(date)
              return (
                <div
                  key={di}
                  title={date ? `${date}${info?.rest ? ' · rest day' : ''}` : ''}
                  className="w-[11px] h-[11px] rounded-[3px]"
                  style={{
                    background: isEmpty
                      ? 'transparent'
                      : info.rest
                      ? 'var(--color-teal-400)'
                      : levelColor[info.level],
                    opacity: isEmpty ? 0 : info.rest ? 0.35 : isSun && info.level === 0 ? 0.4 : 1,
                  }}
                />
              )
            })}
          </div>
        ))}
      </div>
      <div className="flex items-center gap-2 mt-3 text-[11px] text-paper-500 font-mono">
        <span>Less</span>
        {[0, 1, 2, 3, 4].map((l) => (
          <span key={l} className="w-[11px] h-[11px] rounded-[3px]" style={{ background: levelColor[l] }} />
        ))}
        <span>More</span>
        <span className="w-[11px] h-[11px] rounded-[3px] ml-3" style={{ background: 'var(--color-teal-400)', opacity: 0.35 }} />
        <span>Rest day</span>
      </div>
    </div>
  )
}
