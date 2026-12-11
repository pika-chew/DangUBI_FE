import axios, { type AxiosRequestConfig } from 'axios'

export type Vehicle = { vehicleId: string; linkedAt: string }

type VehicleResponse = { publicId: string; linkedAt: string }
type LatestScoreResponse = {
  publicId: string
  reportDate: string
  score: number | null
  today?: { distanceKm: number }
}

export type LatestScore = Omit<LatestScoreResponse, 'publicId'> & { vehicleId: string }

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

    const { reportDate, score, today } = data
    return { vehicleId, reportDate, score, today: Number.isFinite(today?.distanceKm) ? today : undefined }
  } catch (error) {
    if (error instanceof CustomerApiError && error.code === 'SCORE_NOT_FOUND') return null
    throw error
  }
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
