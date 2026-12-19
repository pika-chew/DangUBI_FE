import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { DrivingEvent, DrivingEventType } from '@/api'
import accelerationEvent from '@/assets/analysis/acceleration-event.svg'
import accelerationSummary from '@/assets/analysis/acceleration-summary.svg'
import accelerationTile from '@/assets/analysis/acceleration-tile.svg'
import brakingEvent from '@/assets/analysis/braking-event.svg'
import brakingSummary from '@/assets/analysis/braking-summary.svg'
import brakingTile from '@/assets/analysis/braking-tile.svg'
import insight from '@/assets/analysis/insight.svg'
import overspeedEvent from '@/assets/analysis/overspeed-event.svg'
import overspeedSummary from '@/assets/analysis/overspeed-summary.svg'
import overspeedTile from '@/assets/analysis/overspeed-tile.svg'
import chevron from '@/assets/customer/chevron.svg'
import turn from '@/assets/customer/shortcut-score.svg'
import { Button, Card } from '@/components/ui'
import { cn } from '@/utils'
import { formatCountChange, summaryEventTypes, type EventCounts } from '@/utils/analysis'

const appearances = {
  ACCEL: { label: '가속', background: 'bg-acceleration-background', row: accelerationSummary, tile: accelerationTile, event: accelerationEvent },
  BRAKE: { label: '감속', background: 'bg-braking-background', row: brakingSummary, tile: brakingTile, event: brakingEvent },
  OVERSPEED: { label: '과속', background: 'bg-overspeed-background', row: overspeedSummary, tile: overspeedTile, event: overspeedEvent },
  TURN: { label: '회전', background: 'bg-secondary', row: turn, tile: turn, event: turn },
} as const satisfies Record<DrivingEventType, { label: string; background: string; row: string; tile: string; event: string }>

const iconSizes = { row: 'size-5 rounded-full [&>img]:max-w-3', tile: 'size-[29px] rounded-10', event: 'size-9 rounded-12' } as const

function EventIcon({ type, variant }: { type: DrivingEventType; variant: keyof typeof iconSizes }) {
  const appearance = appearances[type]
  return (
    <span className={cn('grid shrink-0 place-items-center', iconSizes[variant], appearance.background)}>
      <img className={type === 'TURN' ? 'light-icon' : 'event-icon'} src={appearance[variant]} alt="" />
    </span>
  )
}

type EventGroupStatsProps = { counts?: EventCounts; previous?: EventCounts }

export function EventGroupStats({ counts, previous, compact = false }: EventGroupStatsProps & { compact?: boolean }) {
  return (
    <dl aria-label="운전 이벤트 유형별 횟수" className={cn('grid min-w-0', compact ? 'grid-cols-4 divide-x divide-border py-1' : 'grid-cols-2 gap-8px')}>
      {summaryEventTypes.map((type) => {
        const count = counts?.[type]
        const change = count !== undefined ? formatCountChange(count, previous?.[type]) : null

        return (
          <div key={type} className={cn('min-w-0', compact ?
            'grid content-start justify-items-center gap-1' :
            'grid content-start gap-8px rounded-14 bg-background p-12px',
          )}>
            <dt className={cn('flex min-w-0 items-center font-bold', compact ? 'gap-1 text-caption text-muted-foreground' : 'gap-8px text-body')}>
              <EventIcon type={type} variant={compact ? 'row' : 'tile'} />
              {appearances[type].label}
            </dt>
            <dd className={cn('flex min-w-0 flex-wrap items-baseline gap-x-4px gap-y-4px', compact ? 'flex-col items-center text-body-strong' : 'text-body-strong')}>
              <strong>{count === undefined ? '–' : `${count}회`}</strong>
              {change && (
                <span className={cn(compact ? 'text-center text-[10px] font-medium' : 'basis-full text-caption break-keep', change.endsWith('감소') ? 'text-success' : 'text-muted-foreground')}>
                  {compact ? change : `직전 대비 ${change}`}
                </span>
              )}
            </dd>
          </div>
        )
      })}
    </dl>
  )
}

const occurrenceTime = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul', month: 'numeric', day: 'numeric', weekday: 'short',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
})
const distance = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 })

function eventDetails(event: DrivingEvent) {
  if (event.type === 'OVERSPEED' && event.overspeedKm !== undefined && event.overspeedKm > 0) {
    return `과속 구간 ${distance.format(event.overspeedKm)} km`
  }
  const seconds = Math.round((Date.parse(event.endedAt) - Date.parse(event.startedAt)) / 1000)
  if (seconds < 1) return null
  if (seconds < 60) return `지속 시간 ${seconds}초`
  const minutes = Math.floor(seconds / 60)
  const remainder = seconds % 60
  return `지속 시간 ${minutes}분${remainder ? ` ${remainder}초` : ''}`
}

export function RecentDrivingEvents({ events }: { events: DrivingEvent[] }) {
  const [visible, setVisible] = useState(3)

  return (
    <section className="grid gap-12px">
      <div className="flex items-center justify-between gap-8px">
        <h2 className="text-heading-m">최근 이벤트</h2>
        {events.length > 0 && <span className="text-caption text-subtle-foreground">최근 발생순</span>}
      </div>
      {!events.length ? <Card><p className="text-body text-muted-foreground">선택한 기간에 운전 이벤트가 없어요.</p></Card> : (
        <ul className="grid gap-8px">
          {events.slice(0, visible).map((event) => {
            const details = eventDetails(event)
            return (
              <li key={event.eventId}>
                <Card className="min-h-[76px] flex-row items-center gap-12px p-12px">
                  <EventIcon type={event.type} variant="event" />
                  <div className="grid min-w-0 grow gap-4px">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-8px">
                      <h3 className="text-body-strong">{appearances[event.type].label}</h3>
                      <time dateTime={event.startedAt} className="text-[11px] text-subtle-foreground">{occurrenceTime.format(new Date(event.startedAt))}</time>
                    </div>
                    {details && <p className="text-caption text-muted-foreground">{details}</p>}
                  </div>
                </Card>
              </li>
            )
          })}
        </ul>
      )}
      {events.length > visible && <Button variant="outline" onClick={() => setVisible((count) => count + 10)}>이벤트 더 보기</Button>}
    </section>
  )
}

export function DrivingInsight({ counts, previous, eventsPath }: EventGroupStatsProps & { eventsPath?: string }) {
  if (!counts || !previous) return null
  const reductions = summaryEventTypes.map((type) => ({ type, count: previous[type] - counts[type] }))
  const best = reductions.sort((a, b) => b.count - a.count)[0]
  if (best.count <= 0) return null

  const contents = (
    <>
      <span className="grid size-9 shrink-0 place-items-center rounded-12 bg-card"><img className="light-icon" src={insight} alt="" /></span>
      <div className="grow text-start">
        <h2 className="text-body-strong text-primary-strong">운전 인사이트</h2>
        <p className="mt-4px text-caption text-muted-foreground">직전 같은 길이의 기간보다 {appearances[best.type].label}이 {best.count}회 줄었어요.</p>
      </div>
      {eventsPath && <img className="light-icon" src={chevron} alt="" />}
    </>
  )
  const style = 'flex items-center gap-12px rounded-18 bg-secondary p-12px'

  return eventsPath ? (
    <Link to={eventsPath} className={cn(style, 'focus-visible:outline-2 focus-visible:outline-ring')}>{contents}</Link>
  ) : <aside className={style}>{contents}</aside>
}
