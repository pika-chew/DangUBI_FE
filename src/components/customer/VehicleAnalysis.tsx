import { useSearchParams } from 'react-router-dom'
import type { Vehicle } from '@/api'
import vehicleIcon from '@/assets/analysis/vehicle.svg'
import { AnalysisPeriodPicker } from '@/components/customer/AnalysisPeriodPicker'
import { CustomerFeedback } from '@/components/customer/CustomerFeedback'
import { DrivingInsight, EventGroupStats, RecentDrivingEvents } from '@/components/customer/DrivingEvents'
import { ScoreGauge } from '@/components/customer/ScoreGauge'
import { ScoreTrend } from '@/components/customer/ScoreTrend'
import { Card, CardHeader, CardTitle, Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui'
import { analysisPeriods, customerRoutes, type AnalysisPeriod } from '@/constants'
import { useDrivingEvents, useScoreReports, useVehicleScore } from '@/hooks/useCustomer'
import { useKstDay } from '@/hooks/useKstDay'
import { formatAnalysisRange, getAnalysisRange, getPreviousRange, getTrendPoints, summarizeDrivingEvents } from '@/utils/analysis'
import { formatVehicleLabel } from '@/utils/customer'

const scoreChangeFormat = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2, signDisplay: 'exceptZero' })
const tabClass = 'min-h-[38px] border-b-2 border-border data-[state=active]:border-primary'

type VehicleAnalysisProps = {
  vehicles: Vehicle[]
  selected: Vehicle
  onSelectVehicle: (vehicleId: string) => void
}

export function VehicleAnalysis({ vehicles, selected, onSelectVehicle }: VehicleAnalysisProps) {
  const [params, setParams] = useSearchParams()
  const view = params.get('tab') === 'events' ? 'events' : 'score'
  const period = analysisPeriods.find(({ value }) => value === params.get('period'))?.value ?? 'week'
  const today = useKstDay()
  const { vehicleId } = selected
  const range = getAnalysisRange(period, today)
  const rangeLabel = formatAnalysisRange(range)
  const score = useVehicleScore(vehicleId)
  const reports = useScoreReports(vehicleId, range, view === 'score')
  const events = useDrivingEvents(vehicleId, range)
  const previous = useDrivingEvents(vehicleId, getPreviousRange(range), events.isSuccess)
  const summary = events.isSuccess ? summarizeDrivingEvents(events.data) : undefined
  const priorCounts = previous.isSuccess ? summarizeDrivingEvents(previous.data).counts : undefined
  const eventsParams = new URLSearchParams({ vehicleId, period, tab: 'events' })
  const comparison = score.data?.scoreChange

  function changeSearch(key: 'tab' | 'period', value: string) {
    setParams((current) => {
      const next = new URLSearchParams(current)
      next.set(key, value)
      return next
    }, { replace: true })
  }

  const periodPicker = <AnalysisPeriodPicker period={period} onChange={(value: AnalysisPeriod) => changeSearch('period', value)} />
  const eventFeedback = events.isPending ? <CustomerFeedback message="운전 이벤트를 불러오고 있어요." /> : events.isError ? (
    <CustomerFeedback error={events.error} message="운전 이벤트를 불러오지 못했어요." onRetry={() => void events.refetch()} />
  ) : null

  return (
    <Tabs value={view} onValueChange={(value) => changeSearch('tab', value)} className="grid gap-12px">
      <TabsList aria-label="운전분석 보기" className="grid grid-cols-2">
        <TabsTrigger value="score" className={tabClass}>안전운전 점수</TabsTrigger>
        <TabsTrigger value="events" className={tabClass}>운전 이벤트</TabsTrigger>
      </TabsList>

      <div className="flex flex-wrap items-center justify-between gap-x-12px gap-y-4px">
        {vehicles.length > 1 ? (
          <label className="flex min-w-0 grow items-center gap-8px">
            <img src={vehicleIcon} alt="" />
            <span className="sr-only">조회 차량</span>
            <select value={vehicleId} onChange={(event) => onSelectVehicle(event.currentTarget.value)} className="w-0 min-w-24 grow truncate rounded-10 border border-input bg-card px-8px py-4px text-caption focus-visible:outline-2 focus-visible:outline-ring">
              {vehicles.map((vehicle) => <option key={vehicle.vehicleId} value={vehicle.vehicleId}>{formatVehicleLabel(vehicle)}</option>)}
            </select>
          </label>
        ) : (
          <p className="flex min-w-0 items-start gap-8px text-caption text-foreground"><img src={vehicleIcon} alt="" className="mt-0.5 shrink-0" /><span className="break-all">{formatVehicleLabel(selected)}</span></p>
        )}
        {view === 'score' && <span className="ms-auto text-caption text-muted-foreground">{rangeLabel}</span>}
      </div>

      <TabsContent value="score" className="grid gap-16px focus-visible:outline-2 focus-visible:outline-ring">
        <Card className="gap-8px">
          <CardHeader className="flex flex-wrap items-baseline justify-between gap-4px">
            <CardTitle className="text-body-strong">안전운전 점수</CardTitle>
            {comparison !== undefined && <span className="text-caption text-primary-strong">점수 변화 {scoreChangeFormat.format(comparison)}점</span>}
          </CardHeader>
          <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center gap-8px">
            <ScoreGauge score={score.data?.score} emptyLabel={score.isPending ? '확인 중' : score.isError ? '조회 실패' : undefined} />
            <EventGroupStats compact counts={summary?.counts} previous={priorCounts} />
          </div>
        </Card>
        {score.isError && <CustomerFeedback error={score.error} message="최신 점수를 불러오지 못했어요." onRetry={() => void score.refetch()} />}
        {periodPicker}
        {reports.isPending && <CustomerFeedback message="점수 추이를 불러오고 있어요." />}
        {reports.isError && <CustomerFeedback error={reports.error} message="점수 추이를 불러오지 못했어요." onRetry={() => void reports.refetch()} />}
        {reports.isSuccess && <ScoreTrend key={`${vehicleId}-${period}-${today}`} points={getTrendPoints(reports.data, period, range)} rangeLabel={rangeLabel} />}
        {eventFeedback}
        <DrivingInsight counts={summary?.counts} previous={priorCounts} eventsPath={`${customerRoutes.analysis}?${eventsParams}`} />
      </TabsContent>

      <TabsContent value="events" className="grid gap-16px focus-visible:outline-2 focus-visible:outline-ring">
        <div className="grid gap-8px">
          <h2 className="text-heading-l">운전 이벤트</h2>
          <p className="text-body text-muted-foreground">{rangeLabel}</p>
        </div>
        {periodPicker}
        <Card>
          <h3 className="text-heading-m">이벤트별 발생 횟수</h3>
          <EventGroupStats counts={summary?.counts} previous={priorCounts} />
        </Card>
        {eventFeedback}
        {summary && <RecentDrivingEvents key={`${vehicleId}-${period}-${today}`} events={summary.recent} />}
        <DrivingInsight counts={summary?.counts} previous={priorCounts} />
      </TabsContent>
    </Tabs>
  )
}
