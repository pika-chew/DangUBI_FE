import { useId } from 'react'
import { analysisPeriods, type AnalysisPeriod } from '@/constants'

export function AnalysisPeriodPicker({ period, onChange }: { period: AnalysisPeriod; onChange: (period: AnalysisPeriod) => void }) {
  const name = useId()

  return (
    <fieldset className="min-w-0 border-0 p-0">
      <legend className="sr-only">조회 기간</legend>
      <div className="grid min-h-[42px] grid-cols-4 gap-4px rounded-full border border-border bg-white/5 backdrop-blur-xl p-4px">
        {analysisPeriods.map(({ value, label }) => (
          <label key={value} className="relative min-w-0 cursor-pointer">
            <input className="peer sr-only" type="radio" name={name} value={value} checked={period === value} onChange={() => onChange(value)} />
            <span className="grid min-h-[34px] place-items-center rounded-full px-4px text-caption text-muted-foreground peer-checked:bg-primary peer-checked:font-bold peer-checked:text-primary-foreground peer-checked:shadow-xs peer-focus-visible:outline-2 peer-focus-visible:outline-ring">{label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
