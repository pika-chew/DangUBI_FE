import { useSearchParams } from 'react-router-dom'
import type { Vehicle } from '@/api'
import vehicleIcon from '@/assets/analysis/vehicle.svg'
import { AnalysisPeriodPicker } from '@/components/customer/AnalysisPeriodPicker'
import { CustomerFeedback } from '@/components/customer/CustomerFeedback'
import { DrivingInsight, EventGroupStats, RecentDrivingEvents } from '@/components/customer/DrivingEvents'
import { ScoreGauge } from '@/components/customer/ScoreGauge'
import { ScoreTrend } from '@/components/customer/ScoreTrend'
import { Card, Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui'
import { analysisPeriods, customerRoutes, type AnalysisPeriod } from '@/constants'
import { useDrivingEvents, useScoreReports, useVehicleScore } from '@/hooks/useCustomer'
import { useKstDay } from '@/hooks/useKstDay'
import { formatAnalysisRange, getAnalysisRange, getPreviousRange, getTrendPoints, summarizeDrivingEvents } from '@/utils/analysis'
import { formatVehicleLabel } from '@/utils/customer'

const scoreChangeFormat = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2, signDisplay: 'exceptZero' })
const tabClass = 'min-h-11 rounded-full data-[state=active]:bg-foreground/10 data-[state=active]:shadow-[inset_0_1px_1px_#ffffff2e]'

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
    <Tabs value={view} onValueChange={(value) => changeSearch('tab', value)} className="grid gap-12px md:grid-cols-2 md:gap-6">
      <TabsList aria-label="운전분석 보기" className="grid grid-cols-2 rounded-full border border-border bg-foreground/5 p-1 backdrop-blur-xl">
        <TabsTrigger value="score" className={tabClass}>안전운전 점수</TabsTrigger>
        <TabsTrigger value="events" className={tabClass}>운전 이벤트</TabsTrigger>
      </TabsList>

      <div className="flex flex-wrap items-center justify-between gap-x-12px gap-y-4px">
        {vehicles.length > 1 ? (
          <label className="flex min-w-0 grow items-center gap-8px">
            <img className="light-icon" src={vehicleIcon} alt="" />
            <span className="sr-only">조회 차량</span>
            <select value={vehicleId} onChange={(event) => onSelectVehicle(event.currentTarget.value)} className="w-0 min-w-24 grow truncate rounded-full border border-border bg-white/5 py-8px text-body focus-visible:outline-2 focus-visible:outline-ring">
              {vehicles.map((vehicle) => <option key={vehicle.vehicleId} value={vehicle.vehicleId}>{formatVehicleLabel(vehicle)}</option>)}
            </select>
          </label>
        ) : (
          <p className="flex min-w-0 items-start gap-8px text-caption text-foreground"><img src={vehicleIcon} alt="" className="light-icon mt-0.5 shrink-0" /><span className="break-all">{formatVehicleLabel(selected)}</span></p>
        )}
      </div>

      <TabsContent value="score" className="grid gap-16px md:col-span-2 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:items-center md:gap-6 focus-visible:outline-2 focus-visible:outline-ring">
        <div className="grid gap-4">
          <ScoreGauge
            score={score.data?.score}
            change={comparison === undefined ? undefined : scoreChangeFormat.format(comparison)}
            emptyLabel={score.isPending ? '확인 중' : score.isError ? '조회 실패' : undefined}
          />
          {score.isError && <CustomerFeedback error={score.error} message="최신 점수를 불러오지 못했어요." onRetry={() => void score.refetch()} />}
        </div>
        <div className="grid min-w-0 gap-4">
          {periodPicker}
          {reports.isPending && <CustomerFeedback message="점수 추이를 불러오고 있어요." />}
          {reports.isError && <CustomerFeedback error={reports.error} message="점수 추이를 불러오지 못했어요." onRetry={() => void reports.refetch()} />}
          {reports.isSuccess && <ScoreTrend key={`${vehicleId}-${period}-${today}`} points={getTrendPoints(reports.data, period, range)} rangeLabel={rangeLabel} />}
        </div>
        <div className="grid gap-4 md:col-span-2 md:gap-6">
          <EventGroupStats compact counts={summary?.counts} previous={priorCounts} />
          {eventFeedback}
          <DrivingInsight counts={summary?.counts} previous={priorCounts} eventsPath={`${customerRoutes.analysis}?${eventsParams}`} />
        </div>
      </TabsContent>

      <TabsContent value="events" className="grid gap-16px md:col-span-2 md:grid-cols-2 md:items-center md:gap-6 focus-visible:outline-2 focus-visible:outline-ring">
        <div className="grid gap-8px">
          <h2 className="text-heading-l">운전 이벤트</h2>
          <p className="text-body text-muted-foreground">{rangeLabel}</p>
        </div>
        {periodPicker}
        <div className="grid self-start gap-4">
          <Card>
            <h3 className="text-heading-m">이벤트별 발생 횟수</h3>
            <EventGroupStats counts={summary?.counts} previous={priorCounts} />
          </Card>
        </div>
        <div className="grid self-start gap-4">
          {eventFeedback}
          {summary && <RecentDrivingEvents key={`${vehicleId}-${period}-${today}`} events={summary.recent} />}
        </div>
        <div className="md:col-span-2"><DrivingInsight counts={summary?.counts} previous={priorCounts} /></div>
      </TabsContent>
    </Tabs>
  )
}
