import { useId } from 'react'
import { formatDrivingScore } from '@/utils/customer'

const gaugePath = 'M 24 94 A 50 50 0 1 1 96 94'

export function ScoreGauge({ score, change, emptyLabel = '점수 없음' }: { score: number | null | undefined; change?: string; emptyLabel?: string }) {
  const gradient = useId()
  const progress = typeof score === 'number' ? Math.max(0, Math.min(score, 100)) : undefined
  const label = typeof score === 'number' ? `${formatDrivingScore(score)}점` : emptyLabel

  return (
    <div className="relative mx-auto aspect-[120/102] w-full max-w-[232px] self-center"
      role={progress === undefined ? undefined : 'meter'} aria-label={progress === undefined ? undefined : '내 안전운전 점수'}
      aria-valuemin={progress === undefined ? undefined : 0} aria-valuemax={progress === undefined ? undefined : 100}
      aria-valuenow={progress} aria-valuetext={progress === undefined ? undefined : label}
    >
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 120 102" aria-hidden="true">
        <defs>
          <linearGradient id={gradient} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="var(--color-chart-mint)" />
            <stop offset="52%" stopColor="var(--color-chart-green)" />
            <stop offset="100%" stopColor="var(--color-chart-teal)" />
          </linearGradient>
        </defs>
        <path d={gaugePath} fill="none" className="stroke-muted" strokeWidth="8" strokeLinecap="round" />
        {progress !== undefined && progress > 0 && (
          <path d={gaugePath} fill="none" pathLength="100" stroke={`url(#${gradient})`} strokeWidth="8" strokeLinecap="round" strokeDasharray={`${progress} 100`} />
        )}
      </svg>
      <div className="absolute inset-x-2 top-[36%] text-center" aria-hidden={progress === undefined ? undefined : true}>
        <span className="text-body text-muted-foreground">내 안전운전 점수</span>
        {typeof score === 'number' ? (
          <strong className="mt-1 block text-[42px]/[1.15] tracking-[-0.055em] tabular-nums">
            {formatDrivingScore(score)}<span className="ml-1 text-[20px]">점</span>
          </strong>
        ) : <strong className="mt-2 block text-heading-m">{emptyLabel}</strong>}
      </div>
      {change !== undefined && (
        <p className="absolute inset-x-0 bottom-[7%] text-center text-caption text-primary">
          <span className="sr-only">점수 변화 </span>{change}점
        </p>
      )}
    </div>
  )
}
