import { formatVehicleModel } from '@/utils/vehicleModels'
import { CustomerApiError, type Vehicle } from '@/api'

const dateTime = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
})
const drivingScore = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 })

export function formatLinkedAt(linkedAt: string) {
  return dateTime.format(new Date(linkedAt))
}

export function formatPlateNumber(plateNumber: string) {
  return plateNumber.replace(/^([0-9]{2,3}[가-힣])([0-9]{4})$/, '$1 $2')
}

export function formatVehicleLabel({ vehicleId, vehicleModel, plateNumber }: Vehicle) {
  if (!plateNumber) return vehicleModel ? `${formatVehicleModel(vehicleModel)} · ${vehicleId}` : vehicleId
  const plate = formatPlateNumber(plateNumber)
  return vehicleModel ? `${formatVehicleModel(vehicleModel)} · ${plate}` : plate
}

export function formatDrivingScore(score: number) {
  return drivingScore.format(score < 100 ? Math.min(score, 99.99) : score)
}

export function customerErrorMessage(error: unknown, fallback = '정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.') {
  if (!(error instanceof CustomerApiError)) return fallback
  if (error.code === 'API_NOT_CONFIGURED') return '고객 API 연결 설정이 필요해요.'
  if (error.status === 401 || error.status === 403) return '고객 API에 접근할 수 없어요. 로그인 상태와 접근 권한을 확인해 주세요.'
  return fallback
}
