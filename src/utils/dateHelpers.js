export function todayISO() {
  return toISO(new Date())
}

export function toISO(date) {
  const d = new Date(date)
  const offset = d.getTimezoneOffset()
  const local = new Date(d.getTime() - offset * 60 * 1000)
  return local.toISOString().slice(0, 10)
}

export function isSunday(isoDate) {
  return new Date(isoDate + 'T00:00:00').getDay() === 0
}

export function formatHuman(isoDate) {
  return new Date(isoDate + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

// Returns an array of ISO date strings for the last `count` days, oldest first.
export function lastNDays(count, endDate = new Date()) {
  const days = []
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(endDate)
    d.setDate(d.getDate() - i)
    days.push(toISO(d))
  }
  return days
}

// Full month grid (including leading/trailing days from adjacent months)
// for a classic 7-column calendar view.
export function monthGrid(year, month) {
  const first = new Date(year, month, 1)
  const startOffset = first.getDay() // 0 = Sunday
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells = []

  for (let i = 0; i < startOffset; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(toISO(new Date(year, month, d)))
  }
  while (cells.length % 7 !== 0) cells.push(null)
  return cells
}
