import type { DrivingEvent, HistoryRange, VehicleScoreReport } from '@/api'
import type { AnalysisPeriod } from '@/constants'

const dayMs = 86_400_000
const kstOffset = 9 * 60 * 60_000
const monthsByPeriod = { month: 1, quarter: 3, halfYear: 6 } as const
const weekdays = ['일', '월', '화', '수', '목', '금', '토']

export const summaryEventTypes = ['ACCEL', 'BRAKE', 'OVERSPEED'] as const
export type SummaryEventType = (typeof summaryEventTypes)[number]
export type EventCounts = Record<SummaryEventType, number>
export type TrendPoint = { start: string; label: string; report?: VehicleScoreReport & { score: number } }

function dayKey(date: Date) {
  return date.toISOString().slice(0, 10)
}

function addDays(day: string, days: number) {
  return dayKey(new Date(Date.parse(day) + days * dayMs))
}

export function getKstDay(now = new Date()) {
  return dayKey(new Date(now.getTime() + kstOffset))
}

export function getAnalysisRange(period: AnalysisPeriod, to: string): HistoryRange {
  if (period === 'week') return { from: addDays(to, -6), to }

  const end = new Date(to)
  const start = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth() - monthsByPeriod[period] + 1, 1))
  return { from: dayKey(start), to }
}

export function getPreviousRange(range: HistoryRange): HistoryRange {
  const days = (Date.parse(range.to) - Date.parse(range.from)) / dayMs + 1
  return { from: addDays(range.from, -days), to: addDays(range.from, -1) }
}

function shortDate(day: string) {
  const date = new Date(day)
  return `${date.getUTCMonth() + 1}. ${date.getUTCDate()}.`
}

export function formatAnalysisRange({ from, to }: HistoryRange) {
  const sharedYear = from.slice(0, 4) === to.slice(0, 4)
  return sharedYear ? `${shortDate(from)} – ${shortDate(to)}` : `${from} – ${to}`
}

function nextBucketStart(period: AnalysisPeriod, start: string) {
  const date = new Date(start)
  if (period === 'week') return addDays(start, 1)
  if (period === 'month') return addDays(start, (8 - date.getUTCDay()) % 7 || 7)
  return dayKey(new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1)))
}

export function getTrendPoints(reports: VehicleScoreReport[], period: AnalysisPeriod, range: HistoryRange): TrendPoint[] {
  const timeline: TrendPoint[] = []
  for (let start = range.from; start <= range.to;) {
    const next = nextBucketStart(period, start)
    const label = period === 'week' ? weekdays[new Date(start).getUTCDay()] :
      period === 'month' ? shortDate(start) : `${new Date(start).getUTCMonth() + 1}월`
    // History is sorted newest-first by the API, including reports on the same date.
    const report = reports.find((item): item is VehicleScoreReport & { score: number } =>
      item.score !== null && item.reportDate >= start && item.reportDate < next && item.reportDate <= range.to,
    )
    timeline.push({ start, label, report })
    start = next
  }
  return timeline
}

export function summarizeDrivingEvents(events: DrivingEvent[]) {
  const counts: EventCounts = { ACCEL: 0, BRAKE: 0, OVERSPEED: 0 }
  const recent: DrivingEvent[] = []
  const seen = new Set<string>()

  for (const event of events) {
    if (seen.has(event.eventId)) continue
    seen.add(event.eventId)
    recent.push(event)
    if (event.type !== 'TURN') counts[event.type]++
  }

  return { counts, recent }
}

export function formatCountChange(current: number, previous: number | undefined) {
  if (previous === undefined || previous === current) return null
  if (previous === 0) return `${current}회 증가`

  const percentage = Math.round(Math.abs((current - previous) / previous) * 100)
  return `${percentage ? `${percentage}%` : '1% 미만'} ${current < previous ? '감소' : '증가'}`
}
