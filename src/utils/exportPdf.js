import { jsPDF } from 'jspdf'

const INK = [15, 22, 32]
const AMBER = [242, 169, 59]
const PAPER = [40, 46, 58]
const MUTED = [120, 130, 148]

export function generateJourneyPdf({ displayName, phases, phaseProgress, overallProgress, stats }) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const pageWidth = doc.internal.pageSize.getWidth()
  const margin = 48
  let y = 64

  // Header band
  doc.setFillColor(...INK)
  doc.rect(0, 0, pageWidth, 96, 'F')
  doc.setTextColor(...AMBER)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(20)
  doc.text('Way to Heaven', margin, 42)
  doc.setTextColor(230, 232, 237)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(11)
  doc.text(`${displayName || 'Learner'} — GenAI Engineer journey`, margin, 62)
  doc.setFontSize(9)
  doc.setTextColor(...MUTED)
  doc.text(`Generated ${new Date().toLocaleDateString()}`, margin, 78)

  y = 130
  doc.setTextColor(...PAPER)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(14)
  doc.text(`Overall progress: ${overallProgress}%`, margin, y)
  y += 10
  doc.setDrawColor(...MUTED)
  doc.setFillColor(...AMBER)
  const barWidth = pageWidth - margin * 2
  doc.setFillColor(235, 235, 235)
  doc.roundedRect(margin, y, barWidth, 8, 4, 4, 'F')
  doc.setFillColor(...AMBER)
  doc.roundedRect(margin, y, Math.max(8, (barWidth * overallProgress) / 100), 8, 4, 4, 'F')
  y += 30

  // Summary stats row
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.setTextColor(...PAPER)
  const statLine = [
    `${stats.daysLogged} days logged`,
    `${stats.restDays} rest days`,
    `${stats.videosCompleted}/${stats.videosTotal} videos completed`,
    `${stats.interviewCount} interview questions practiced`,
    `${stats.notesCount} notes written`,
  ].join('   ·   ')
  doc.text(statLine, margin, y, { maxWidth: barWidth })
  y += 28

  doc.setDrawColor(220, 220, 220)
  doc.line(margin, y, pageWidth - margin, y)
  y += 24

  // Phase-by-phase table
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(13)
  doc.text('Phase-by-phase', margin, y)
  y += 20

  for (const phase of phases) {
    if (y > 760) {
      doc.addPage()
      y = 56
    }
    const pct = phaseProgress[phase.id] ?? 0
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(11)
    doc.setTextColor(...PAPER)
    doc.text(`${phase.number}. ${phase.title}`, margin, y)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(10)
    doc.setTextColor(...MUTED)
    doc.text(`${pct}%`, pageWidth - margin - 30, y)
    y += 8
    doc.setFillColor(230, 230, 230)
    doc.roundedRect(margin, y, barWidth, 5, 2.5, 2.5, 'F')
    doc.setFillColor(...AMBER)
    doc.roundedRect(margin, y, Math.max(5, (barWidth * pct) / 100), 5, 2.5, 2.5, 'F')
    y += 22
  }

  y += 10
  doc.setFont('helvetica', 'italic')
  doc.setFontSize(9)
  doc.setTextColor(...MUTED)
  if (y > 770) {
    doc.addPage()
    y = 56
  }
  doc.text('Built with Way to Heaven — a personal tracker for the GenAI Engineer roadmap.', margin, y)

  doc.save(`way-to-heaven-journey-${new Date().toISOString().slice(0, 10)}.pdf`)
}
