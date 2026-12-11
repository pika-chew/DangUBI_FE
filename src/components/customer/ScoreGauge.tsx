import { useId } from 'react'
import { formatDrivingScore } from '@/utils/customer'

const gaugePath = 'M 21 98 A 48 48 0 1 1 99 98'

export function ScoreGauge({ score, emptyLabel = '점수 없음' }: { score: number | null | undefined; emptyLabel?: string }) {
  const gradient = useId()
  const progress = typeof score === 'number' ? Math.max(0, Math.min(score, 100)) : undefined
  const label = typeof score === 'number' ? `${formatDrivingScore(score)}점` : emptyLabel

  return (
    <div className="relative mx-auto aspect-[120/112] w-full max-w-[124px] self-center"
      role={progress === undefined ? undefined : 'meter'} aria-label={progress === undefined ? undefined : '내 안전운전 점수'}
      aria-valuemin={progress === undefined ? undefined : 0} aria-valuemax={progress === undefined ? undefined : 100}
      aria-valuenow={progress} aria-valuetext={progress === undefined ? undefined : label}
    >
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 120 112" aria-hidden="true">
        <defs>
          <linearGradient id={gradient} x1="0" x2="1" y1="1" y2="0">
            <stop offset="0%" stopColor="var(--color-chart-mint)" />
            <stop offset="55%" stopColor="var(--color-primary)" />
            <stop offset="100%" stopColor="var(--color-chart-teal)" />
          </linearGradient>
        </defs>
        <path d={gaugePath} fill="none" className="stroke-muted" strokeWidth="10" strokeLinecap="round" />
        {progress !== undefined && progress > 0 && (
          <path d={gaugePath} fill="none" pathLength="100" stroke={`url(#${gradient})`} strokeWidth="10" strokeLinecap="round" strokeDasharray={`${progress} 100`} />
        )}
      </svg>
      <div className="absolute inset-x-2 top-[34%] text-center" aria-hidden={progress === undefined ? undefined : true}>
        <span className="block text-[11px] text-muted-foreground">내 점수</span>
        <strong className={typeof score === 'number' ? 'block text-[clamp(1.125rem,5.5vw,1.75rem)] leading-[1.4]' : 'block text-caption text-muted-foreground'}>{label}</strong>
      </div>
    </div>
  )
}
