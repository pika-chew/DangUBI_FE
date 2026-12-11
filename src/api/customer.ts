import axios, { type AxiosRequestConfig } from 'axios'

export type Vehicle = { vehicleId: string; linkedAt: string }

type VehicleResponse = { publicId: string; linkedAt: string }
type LatestScoreResponse = {
  publicId: string
  reportDate: string
  score: number | null
  scoreChange?: number
  today?: { distanceKm: number }
}

export type LatestScore = Omit<LatestScoreResponse, 'publicId'> & { vehicleId: string }
export type VehicleScoreReport = { reportId: string; reportDate: string; score: number | null }
export type DrivingEventType = 'ACCEL' | 'BRAKE' | 'OVERSPEED' | 'TURN'
export type DrivingEvent = {
  eventId: string
  type: DrivingEventType
  startedAt: string
  endedAt: string
  overspeedKm?: number
}
export type HistoryRange = { from: string; to: string }

type DrivingEventResponse = DrivingEvent & { publicId: string }
type HistoryResponse<Key extends string, Item> = Record<Key, Item[]> & { nextToken?: string }

type LinkFailure = 'NO_AVAILABLE_VEHICLE' | 'VEHICLE_LIMIT_EXCEEDED'

export type VehicleLinkStatus =
  | { status: 'UNPUBLISHED' }
  | { status: 'PENDING' }
  | { status: 'PROCESSED'; vehicleId: string }
  | { status: 'LINK_FAILED'; reason: LinkFailure }

export class CustomerApiError extends Error {
  constructor(public readonly code: string, public readonly status?: number) {
    super('Customer API request failed')
  }
}

async function customerRequest<T>(accessToken: string, config: AxiosRequestConfig) {
  const apiUrl = import.meta.env.VITE_CUSTOMER_API_URL?.trim()
  if (!apiUrl) throw new CustomerApiError('API_NOT_CONFIGURED')

  try {
    const { data } = await axios.request<T>({
      baseURL: apiUrl,
      timeout: 15000,
      ...config,
      headers: { Authorization: `Bearer ${accessToken}`, ...config.headers },
    })
    return data
  } catch (error) {
    if (!axios.isAxiosError<{ code?: string }>(error)) throw error
    const code = error.response?.data?.code
    throw new CustomerApiError(typeof code === 'string' ? code : 'REQUEST_FAILED', error.response?.status)
  }
}

export async function fetchVehicles(accessToken: string, signal: AbortSignal): Promise<Vehicle[]> {
  const data = await customerRequest<{ vehicles: VehicleResponse[] }>(accessToken, { url: '/me/vehicles', signal })
  if (!Array.isArray(data?.vehicles)) throw new CustomerApiError('INVALID_RESPONSE')

  return data.vehicles.map((vehicle) => {
    if (typeof vehicle?.publicId !== 'string' || !vehicle.publicId ||
        typeof vehicle.linkedAt !== 'string' || !Number.isFinite(Date.parse(vehicle.linkedAt))) {
      throw new CustomerApiError('INVALID_RESPONSE')
    }
    return { vehicleId: vehicle.publicId, linkedAt: vehicle.linkedAt }
  }).sort((first, second) => Date.parse(second.linkedAt) - Date.parse(first.linkedAt))
}

export async function fetchLatestScore(accessToken: string, vehicleId: string, signal: AbortSignal): Promise<LatestScore | null> {
  try {
    const data = await customerRequest<LatestScoreResponse>(accessToken, {
      url: `/me/vehicles/${encodeURIComponent(vehicleId)}/score`, signal,
    })
    if (data?.publicId !== vehicleId || typeof data.reportDate !== 'string' ||
        (data.score !== null && !Number.isFinite(data.score))) throw new CustomerApiError('INVALID_RESPONSE')

    const { reportDate, score, scoreChange, today } = data
    return {
      vehicleId, reportDate, score,
      scoreChange: Number.isFinite(scoreChange) ? scoreChange : undefined,
      today: Number.isFinite(today?.distanceKm) ? today : undefined,
    }
  } catch (error) {
    if (error instanceof CustomerApiError && error.code === 'SCORE_NOT_FOUND') return null
    throw error
  }
}

async function fetchHistory<Key extends string, Item>(
  accessToken: string,
  url: string,
  key: Key,
  range: HistoryRange,
  signal: AbortSignal,
) {
  const items: Item[] = []
  const cursors = new Set<string>()
  let nextToken: string | undefined

  do {
    signal.throwIfAborted()
    const data = await customerRequest<HistoryResponse<Key, Item>>(accessToken, {
      url, params: { ...range, limit: 100, nextToken }, signal,
    })
    const page = data?.[key]
    nextToken = data?.nextToken
    if (!Array.isArray(page) || (nextToken !== undefined && typeof nextToken !== 'string')) {
      throw new CustomerApiError('INVALID_RESPONSE')
    }
    items.push(...page)
    if (nextToken) {
      if (cursors.has(nextToken)) throw new CustomerApiError('INVALID_RESPONSE')
      cursors.add(nextToken)
    }
  } while (nextToken)

  return items
}

export async function fetchScoreReports(accessToken: string, vehicleId: string, range: HistoryRange, signal: AbortSignal) {
  const reports = await fetchHistory<'reports', VehicleScoreReport>(accessToken, `/me/vehicles/${encodeURIComponent(vehicleId)}/score-reports`, 'reports', range, signal)

  for (const report of reports) {
    if (typeof report?.reportId !== 'string' || !report.reportId ||
        typeof report.reportDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(report.reportDate) ||
        !Number.isFinite(Date.parse(report.reportDate)) ||
        (report.score !== null && !Number.isFinite(report.score))) throw new CustomerApiError('INVALID_RESPONSE')
  }

  return reports
}

export async function fetchDrivingEvents(accessToken: string, vehicleId: string, range: HistoryRange, signal: AbortSignal): Promise<DrivingEvent[]> {
  const events = await fetchHistory<'events', DrivingEventResponse>(accessToken, `/me/vehicles/${encodeURIComponent(vehicleId)}/events`, 'events', range, signal)

  return events.map((event) => {
    if (event?.publicId !== vehicleId || typeof event.eventId !== 'string' || !event.eventId ||
        !['ACCEL', 'BRAKE', 'OVERSPEED', 'TURN'].includes(event.type) ||
        !Number.isFinite(Date.parse(event.startedAt)) || !Number.isFinite(Date.parse(event.endedAt)) ||
        Date.parse(event.endedAt) < Date.parse(event.startedAt)) throw new CustomerApiError('INVALID_RESPONSE')

    const { eventId, type, startedAt, endedAt, overspeedKm } = event
    return { eventId, type, startedAt, endedAt, overspeedKm: Number.isFinite(overspeedKm) ? overspeedKm : undefined }
  })
}

export async function requestVehicleRegistration(accessToken: string, idempotencyKey: string) {
  const data = await customerRequest<{ requestId: string }>(accessToken, {
    method: 'POST',
    url: '/me/vehicles',
    headers: { 'Idempotency-Key': idempotencyKey },
  })
  if (typeof data?.requestId !== 'string' || !data.requestId) throw new CustomerApiError('INVALID_RESPONSE')
  return data.requestId
}

export async function fetchVehicleLinkStatus(accessToken: string, requestId: string, signal: AbortSignal): Promise<VehicleLinkStatus> {
  try {
    const data = await customerRequest<{ requestId: string; status: string; publicId?: string; failureReason?: string }>(accessToken, {
      url: `/me/vehicle-link-requests/${encodeURIComponent(requestId)}`, signal,
    })
    if (data?.requestId !== requestId) throw new CustomerApiError('INVALID_RESPONSE')
    if (data.status === 'PENDING') return { status: 'PENDING' }
    if (data.status === 'PROCESSED' && typeof data.publicId === 'string' && data.publicId) {
      return { status: 'PROCESSED', vehicleId: data.publicId }
    }
    if (data.status === 'LINK_FAILED' && (data.failureReason === 'NO_AVAILABLE_VEHICLE' || data.failureReason === 'VEHICLE_LIMIT_EXCEEDED')) {
      return { status: 'LINK_FAILED', reason: data.failureReason }
    }
    throw new CustomerApiError('INVALID_RESPONSE')
  } catch (error) {
    if (error instanceof CustomerApiError && error.code === 'REQUEST_NOT_FOUND') return { status: 'UNPUBLISHED' }
    throw error
  }
}
