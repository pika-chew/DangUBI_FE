import { formatVehicleModel } from '@/utils/vehicleModels'
import { useSyncExternalStore, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { Vehicle } from '@/api'
import eventsIcon from '@/assets/analysis/home-events.svg'
import chevron from '@/assets/customer/chevron.svg'
import scoreChevron from '@/assets/customer/score-chevron.svg'
import scoreRoad from '@/assets/customer/score-road.svg'
import { CustomerFeedback } from '@/components/customer/CustomerFeedback'
import { VehicleRender } from '@/components/customer/VehicleRender'
import { Card } from '@/components/ui'
import { customerRoutes } from '@/constants'
import { useVehicleScore, useVehicleSelection } from '@/hooks'
import { cn } from '@/utils'
import { formatDrivingScore, formatPlateNumber, formatVehicleLabel } from '@/utils/customer'
import { EventGroupStats } from '@/components/customer/DrivingEvents'
import { useDrivingEvents } from '@/hooks/useCustomer'
import { useKstDay } from '@/hooks/useKstDay'
import { getAnalysisRange, summarizeDrivingEvents } from '@/utils/analysis'

const wideScreen = window.matchMedia('(min-width: 48rem)')

function subscribeToWidth(notify: () => void) {
  wideScreen.addEventListener('change', notify)
  return () => wideScreen.removeEventListener('change', notify)
}

function WeeklyEvents({ vehicleId }: { vehicleId: string }) {
  const wide = useSyncExternalStore(subscribeToWidth, () => wideScreen.matches)
  const events = useDrivingEvents(vehicleId, getAnalysisRange('week', useKstDay()), wide)
  if (!wide) return null

  return (
    <div className="w-full">
      <p className="mb-3 text-caption text-muted-foreground">최근 7일</p>
      {events.isError ? <p className="text-body">이벤트를 불러오지 못했어요.</p> : (
        <EventGroupStats compact counts={events.data ? summarizeDrivingEvents(events.data).counts : undefined} />
      )}
    </div>
  )
}

const distanceFormat = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 })

export function VehicleScorePanel({ vehicles, greeting, children }: { vehicles: Vehicle[]; greeting: ReactNode; children?: ReactNode }) {
  const { selected, select } = useVehicleSelection(vehicles)
  const score = useVehicleScore(selected?.vehicleId)
  if (!selected) return null

  const analysisPath = `${customerRoutes.analysis}?${new URLSearchParams({ vehicleId: selected.vehicleId })}`
  const eventsPath = `${customerRoutes.analysis}?${new URLSearchParams({ vehicleId: selected.vehicleId, tab: 'events' })}`
  const value = score.data?.score
  const distance = score.data?.today?.distanceKm
  const cardStyle = 'relative isolate block min-h-[223px] overflow-hidden rounded-30 border border-border vehicle-stage p-20px md:col-span-2 md:flex md:flex-col md:justify-between md:p-8 lg:min-h-[320px] lg:p-10 shadow-[inset_0_1px_1px_#ffffff12] text-hero-foreground'
  const scoreCard = (
    <>
      <img src={scoreRoad} alt="" className="pointer-events-none absolute -right-[6.43%] top-[35%] md:top-0 md:h-[135%] md:w-[85%] -z-10 max-w-none grayscale opacity-40" />
      <img src={scoreChevron} alt="" className="light-icon absolute end-24px top-24px" />
      <h2 className="text-body-strong md:text-heading-m text-hero-muted-foreground">내 안전운전 점수</h2>
      {typeof value === 'number' ? <p className="text-display md:text-[clamp(3.5rem,6vw,5.5rem)] text-primary tracking-[-0.05em]">{formatDrivingScore(value)}점</p> : (
        <p className="mt-12px text-heading-m">{score.isPending ? '점수 확인 중' : score.isError ? '점수를 불러오지 못했어요' : '아직 점수가 없어요'}</p>
      )}
      <div className="mt-1 grid md:mt-6 md:grid-cols-[40%_1fr] grid-cols-[minmax(0,1fr)_63%] items-end gap-8px">
        <div className="wrap-anywhere">
          <p className="text-body-strong md:text-heading-l">{selected.vehicleModel ? formatVehicleModel(selected.vehicleModel) : selected.vehicleId}</p>
          {selected.plateNumber && <p className="mt-1 text-caption md:text-body text-hero-muted-foreground">{formatPlateNumber(selected.plateNumber)}</p>}
        </div>
        <VehicleRender model={selected.vehicleModel} className="md:absolute md:right-[4%] md:bottom-[10%] md:w-[53%] md:max-w-[540px]" />
      </div>
    </>
  )

  return (
    <section className="grid grid-cols-1 gap-12px md:grid-cols-[minmax(0,2fr)_minmax(320px,3fr)] md:gap-5">
      <div className="flex flex-col gap-5 md:col-span-2 md:mb-2 md:flex-row md:items-center md:justify-between">
        {greeting}
        {vehicles.length > 1 && (
          <label className="md:w-[46%] md:max-w-sm md:shrink-0 flex min-w-0 items-center gap-8px text-caption">
            <span className="shrink-0">조회 차량</span>
            <select value={selected.vehicleId} onChange={(event) => select(event.currentTarget.value)} className="w-0 min-w-0 grow truncate rounded-full border border-border bg-white/5 py-8px text-body text-foreground focus-visible:outline-2 focus-visible:outline-ring">
              {vehicles.map((vehicle) => <option key={vehicle.vehicleId} value={vehicle.vehicleId}>{formatVehicleLabel(vehicle)}</option>)}
            </select>
          </label>
        )}
      </div>
      <Link to={analysisPath} className={cn(cardStyle, 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring')}>{scoreCard}</Link>
      {score.isError && <div className="md:col-span-2"><CustomerFeedback error={score.error} message="점수를 불러오지 못했어요." onRetry={() => void score.refetch()} /></div>}
      {children}
      {score.data && typeof distance === 'number' && (
        <Card className="gap-8px md:justify-between md:p-6">
          <h2 className="text-heading-m">리포트 당일 주행거리</h2>
          <div className="flex flex-wrap items-end justify-between gap-8px">
            <p className="text-heading-m md:text-heading-l lg:text-4xl lg:font-bold">{distanceFormat.format(distance)} km</p>
            <time dateTime={score.data.reportDate} className="text-caption text-subtle-foreground">{score.data.reportDate}</time>
          </div>
        </Card>
      )}
      <Link to={eventsPath} className={cn('flex min-h-[62px] items-center gap-12px rounded-20 border border-border bg-white/5 p-12px text-body-strong focus-visible:outline-2 focus-visible:outline-ring md:flex-wrap md:rounded-24 md:p-5 lg:p-6', typeof distance !== 'number' && 'md:col-span-2')}>
        <span className="grid size-[33px] shrink-0 place-items-center rounded-full bg-white/10"><img className="light-icon" src={eventsIcon} alt="" /></span>
        <span className="grow">최근 운전 이벤트 보기</span><img className="light-icon" src={chevron} alt="" />
        <WeeklyEvents vehicleId={selected.vehicleId} />
      </Link>
    </section>
  )
}
