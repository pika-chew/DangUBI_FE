import type { ReactNode } from 'react'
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
import { formatDrivingScore, formatVehicleLabel } from '@/utils/customer'

const distanceFormat = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 })

export function VehicleScorePanel({ vehicles, children }: { vehicles: Vehicle[]; children?: ReactNode }) {
  const { selected, select } = useVehicleSelection(vehicles)
  const score = useVehicleScore(selected?.vehicleId)
  if (!selected) return null

  const analysisPath = `${customerRoutes.analysis}?${new URLSearchParams({ vehicleId: selected.vehicleId })}`
  const eventsPath = `${customerRoutes.analysis}?${new URLSearchParams({ vehicleId: selected.vehicleId, tab: 'events' })}`
  const value = score.data?.score
  const distance = score.data?.today?.distanceKm
  const cardStyle = 'relative isolate block min-h-[223px] overflow-hidden rounded-24 bg-hero p-20px text-hero-foreground'
  const scoreCard = (
    <>
      <img src={scoreRoad} alt="" className="pointer-events-none absolute -right-[6.43%] top-[24%] -z-10 max-w-none" />
      <img src={scoreChevron} alt="" className="absolute end-24px top-24px" />
      <h2 className="text-body-strong text-hero-muted-foreground">내 안전운전 점수</h2>
      {typeof value === 'number' ? <p className="text-display">{formatDrivingScore(value)}점</p> : (
        <p className="mt-12px text-heading-m">{score.isPending ? '점수 확인 중' : score.isError ? '점수를 불러오지 못했어요' : '아직 점수가 없어요'}</p>
      )}
      <div className="mt-16px grid grid-cols-[minmax(0,1fr)_46%] items-center gap-8px">
        <p className="break-words text-body-strong">{formatVehicleLabel(selected)}</p>
        <VehicleRender model={selected.vehicleModel} />
      </div>
    </>
  )

  return (
    <section className="grid gap-12px">
      {vehicles.length > 1 && (
        <label className="flex min-w-0 items-center gap-8px text-caption">
          <span className="shrink-0">조회 차량</span>
          <select value={selected.vehicleId} onChange={(event) => select(event.currentTarget.value)} className="min-w-0 grow truncate rounded-10 border border-input bg-card px-8px py-8px text-body text-foreground focus-visible:outline-2 focus-visible:outline-ring">
            {vehicles.map((vehicle) => <option key={vehicle.vehicleId} value={vehicle.vehicleId}>{formatVehicleLabel(vehicle)}</option>)}
          </select>
        </label>
      )}
      <Link to={analysisPath} className={cn(cardStyle, 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring')}>{scoreCard}</Link>
      {score.isError && <CustomerFeedback error={score.error} message="점수를 불러오지 못했어요." onRetry={() => void score.refetch()} />}
      {children}
      {score.data && typeof distance === 'number' && (
        <Card className="mt-12px">
          <h2 className="text-heading-m">리포트 당일 주행거리</h2>
          <div className="flex flex-wrap items-end justify-between gap-8px">
            <p className="text-heading-m">{distanceFormat.format(distance)} km</p>
            <time dateTime={score.data.reportDate} className="text-caption text-subtle-foreground">{score.data.reportDate}</time>
          </div>
        </Card>
      )}
      <Link to={eventsPath} className="flex min-h-[62px] items-center gap-12px rounded-14 bg-secondary p-12px text-body-strong text-primary-strong focus-visible:outline-2 focus-visible:outline-ring">
        <span className="grid size-[33px] shrink-0 place-items-center rounded-10 bg-card"><img src={eventsIcon} alt="" /></span>
        <span className="grow">최근 운전 이벤트 보기</span><img src={chevron} alt="" />
      </Link>
    </section>
  )
}
