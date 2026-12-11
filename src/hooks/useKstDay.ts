import { useEffect, useState } from 'react'
import { getKstDay } from '@/utils/analysis'

export function useKstDay() {
  const [day, setDay] = useState(() => getKstDay())

  useEffect(() => {
    let timer: number

    function schedule() {
      const today = getKstDay()
      const tomorrow = Date.parse(`${today}T00:00:00+09:00`) + 86_400_000
      timer = window.setTimeout(() => {
        setDay(getKstDay())
        schedule()
      }, Math.max(1, tomorrow - Date.now()))
    }

    schedule()
    return () => window.clearTimeout(timer)
  }, [])

  return day
}
