import { useId, useState } from 'react'
import { Card, CardHeader, CardTitle } from '@/components/ui'
import type { TrendPoint } from '@/utils/analysis'
import { formatDrivingScore } from '@/utils/customer'

const plot = { left: 34, right: 292, top: 22, bottom: 138 }

type ChartPoint = { x: number; y: number; id: string; score: number; date: string }

function buildPlot(points: TrendPoint[]) {
  const values = points.flatMap(({ report }) => report ? [report.score] : [])
  const min = Math.min(60, Math.floor(Math.min(...values) / 10) * 10)
  const max = Math.max(100, Math.ceil(Math.max(...values) / 10) * 10)
  const xFor = (index: number) => points.length < 2 ? (plot.left + plot.right) / 2 :
    plot.left + index * (plot.right - plot.left) / (points.length - 1)
  const yFor = (value: number) => plot.bottom - (value - min) * (plot.bottom - plot.top) / (max - min)
  const lines: ChartPoint[][] = []
  let line: ChartPoint[] = []

  for (const [index, { report }] of points.entries()) {
    if (report) {
      line.push({ x: xFor(index), y: yFor(report.score), id: report.reportId, score: report.score, date: report.reportDate })
    } else if (line.length) {
      lines.push(line)
      line = []
    }
  }
  if (line.length) lines.push(line)

  const ticks = Array.from({ length: 5 }, (_, index) => {
    const value = max - index * (max - min) / 4
    return { value, y: yFor(value) }
  })
  return { lines, ticks, xFor }
}

export function ScoreTrend({ points, rangeLabel }: { points: TrendPoint[]; rangeLabel: string }) {
  const area = useId()
  const [pickedId, pick] = useState<string>()
  const { lines, ticks, xFor } = buildPlot(points)
  const markers = lines.flat()
  const selected = markers.find((point) => point.id === pickedId) ?? markers.at(-1)
  const tooltipX = selected ? Math.min(Math.max(selected.x - 28, plot.left), 254) : 0
  const tooltipY = selected ? Math.max(0, selected.y - 28) : 0

  return (
    <Card className="gap-12px">
      <CardHeader className="flex flex-wrap items-baseline justify-between gap-4px">
        <CardTitle>안전운전 점수 추이</CardTitle>
        <span className="text-caption text-muted-foreground">{rangeLabel}</span>
      </CardHeader>
      {!selected ? <p className="grid min-h-32 place-items-center text-body text-muted-foreground">선택한 기간에 산출된 점수가 없어요.</p> : (
        <svg className="block w-full overflow-visible" viewBox="0 0 312 164" role="group" aria-label="날짜별 안전운전 점수 그래프">
          <defs>
            <linearGradient id={area} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-chart-green)" stopOpacity="0.25" />
              <stop offset="100%" stopColor="var(--color-chart-green)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <g aria-hidden="true">
            {ticks.map(({ value, y }) => (
              <g key={value}>
                <line x1={plot.left - 5} x2={plot.right + 3} y1={y} y2={y} className="stroke-border" />
                <text x="1" y={y + 3} className="fill-muted-foreground text-[10px]">{value}</text>
              </g>
            ))}
            {points.map(({ start, label }, index) => (
              <text key={start} x={xFor(index)} y="156" textAnchor="middle" className="fill-muted-foreground text-[10px]">{label}</text>
            ))}
            {lines.map((line) => {
              const [first] = line
              const last = line[line.length - 1]
              const trace = line.map(({ x, y }) => `${x},${y}`).join(' L ')
              return (
                <g key={first.id}>
                  <path d={`M ${trace} L ${last.x},${plot.bottom} L ${first.x},${plot.bottom} Z`} fill={`url(#${area})`} />
                  <path d={`M ${trace}`} fill="none" className="stroke-primary" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
                </g>
              )
            })}
            <line x1={selected.x} x2={selected.x} y1={selected.y} y2={plot.bottom} className="stroke-chart-guide" strokeDasharray="3 3" />
          </g>
          {markers.map(({ x, y, id, date, score }) => (
            <g key={id} role="button" tabIndex={0} aria-label={`${date} ${formatDrivingScore(score)}점`} aria-pressed={selected.id === id}
              className="cursor-pointer focus-visible:outline-2 focus-visible:outline-ring"
              onFocus={() => pick(id)} onPointerEnter={() => pick(id)} onClick={() => pick(id)}
              onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); pick(id) } }}
            >
              <circle cx={x} cy={y} r="12" fill="transparent" />
              <circle cx={x} cy={y} r={selected.id === id ? 4.5 : 3.2} className={selected.id === id ? 'fill-primary stroke-primary' : 'fill-card stroke-primary'} strokeWidth="2" />
            </g>
          ))}
          <g aria-hidden="true" className="pointer-events-none">
            <rect x={tooltipX} y={tooltipY} width="56" height="23" rx="9" className="fill-primary" />
            <text x={tooltipX + 28} y={tooltipY + 15} textAnchor="middle" className="fill-primary-foreground text-[11px] font-bold">{formatDrivingScore(selected.score)}점</text>
          </g>
        </svg>
      )}
    </Card>
  )
}
