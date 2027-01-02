import type { StudentClass } from '../classes/classSelection'
import type { DeadlinePreview } from './types'

export const academicTimeZone = 'Asia/Kolkata'
const dayMs = 86_400_000
const istOffsetMs = 330 * 60_000
const dateParts = new Intl.DateTimeFormat('en-CA', {
  timeZone: academicTimeZone, year: 'numeric', month: '2-digit', day: '2-digit',
})
const dateDisplay = new Intl.DateTimeFormat('en-IN', {
  timeZone: academicTimeZone, day: 'numeric', month: 'short', year: 'numeric',
})

function calendarDay(year: number, month: number, day: number): number | null {
  if (year < 1000 || year > 9999) return null
  const value = Date.UTC(year, month - 1, day)
  const date = new Date(value)
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
    ? value : null
}

function todayInIndia(now: number): number | null {
  if (!Number.isFinite(now) || !Number.isFinite(new Date(now).getTime())) return null
  const parts = dateParts.formatToParts(now)
  const part = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((item) => item.type === type)?.value)
  return calendarDay(part('year'), part('month'), part('day'))
}

// Academic dates use YYYY-MM-DD and optional HH:mm in modern India time.
export function parseDeadlineDate(dueDate?: string, dueTime?: string) {
  const match = dueDate && /^(\d{4})-(\d{2})-(\d{2})$/.exec(dueDate)
  if (!match) return null
  const day = calendarDay(Number(match[1]), Number(match[2]), Number(match[3]))
  if (day === null) return null
  if (dueTime === undefined || dueTime === '') {
    return { day, dueAt: day + dayMs - istOffsetMs, timed: false }
  }
  const time = /^(\d{2}):(\d{2})$/.exec(dueTime)
  if (!time || Number(time[1]) > 23 || Number(time[2]) > 59) return null
  return { day, dueAt: day - istOffsetMs + (Number(time[1]) * 60 + Number(time[2])) * 60_000, timed: true }
}

export function deadlineStatus(dueDate: string | undefined, dueTime: string | undefined, now: number) {
  const due = parseDeadlineDate(dueDate, dueTime)
  const today = todayInIndia(now)
  if (!due || today === null) return { label: 'Date unavailable', tone: 'neutral' } as const
  if (now >= due.dueAt) return { label: 'Overdue', tone: 'critical' } as const
  const days = Math.round((due.day - today) / dayMs)
  if (days === 0) return { label: 'Due today', tone: 'attention' } as const
  if (days === 1) return { label: 'Due tomorrow', tone: 'attention' } as const
  return { label: `${days} days left`, tone: 'neutral' } as const
}

export function formatDeadlineDate(dueDate?: string, dueTime?: string): string | null {
  const due = parseDeadlineDate(dueDate, dueTime)
  if (!due) return null
  const date = dateDisplay.format(due.day + 12 * 60 * 60_000)
  if (!due.timed) return date
  return `${date} · ${dueTime} IST`
}

export function deadlinesForClass(deadlines: readonly DeadlinePreview[], classId: StudentClass, now: number): DeadlinePreview[] {
  return deadlines.filter((deadline) => deadline.targetClasses.includes(classId)).sort((a, b) => {
    const aDate = parseDeadlineDate(a.dueDate, a.dueTime)
    const bDate = parseDeadlineDate(b.dueDate, b.dueTime)
    // Upcoming first, then overdue, then records with unavailable dates.
    const group = (due: ReturnType<typeof parseDeadlineDate>) => due === null ? 2 : due.dueAt <= now ? 1 : 0
    const difference = group(aDate) - group(bDate)
    if (difference) return difference
    const aDue = aDate?.dueAt ?? Infinity
    const bDue = bDate?.dueAt ?? Infinity
    if (aDue !== bDue) return aDue < bDue ? -1 : 1
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0
  })
}
