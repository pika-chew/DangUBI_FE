export const analysisPeriods = [
  { value: 'week', label: '주간' },
  { value: 'month', label: '월간' },
  { value: 'quarter', label: '3개월' },
  { value: 'halfYear', label: '6개월' },
] as const

export type AnalysisPeriod = (typeof analysisPeriods)[number]['value']
