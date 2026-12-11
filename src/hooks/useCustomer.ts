import { useQuery } from '@tanstack/react-query'
import { useOutletContext, useSearchParams } from 'react-router-dom'
import { CustomerApiError, fetchAccountProfile, fetchDrivingEvents, fetchLatestScore, fetchScoreReports, fetchVehicles, type HistoryRange, type Vehicle } from '@/api'

export type CustomerContext = { accessToken: string; sessionId: string; signOut: () => void }

export function useCustomer() {
  return useOutletContext<CustomerContext>()
}

export const vehiclesKey = (sessionId: string) => ['customer', sessionId, 'vehicles'] as const

function shouldRetry(failureCount: number, error: Error) {
  return failureCount < 1 && error instanceof CustomerApiError &&
    error.code === 'REQUEST_FAILED' && (error.status === undefined || error.status >= 500)
}

export function useVehicles() {
  const { sessionId, accessToken } = useCustomer()
  return useQuery({
    queryKey: vehiclesKey(sessionId),
    queryFn: ({ signal }) => fetchVehicles(accessToken, signal),
    retry: shouldRetry,
  })
}

export function useAccountProfile() {
  const { sessionId, accessToken } = useCustomer()
  return useQuery({
    queryKey: ['customer', sessionId, 'profile'],
    queryFn: ({ signal }) => fetchAccountProfile(accessToken, signal),
    staleTime: 60_000,
    retry: false,
  })
}

export function useVehicleScore(vehicleId: string | undefined) {
  const { sessionId, accessToken } = useCustomer()
  return useQuery({
    queryKey: ['customer', sessionId, 'score', vehicleId],
    queryFn: ({ signal }) => {
      if (!vehicleId) throw new CustomerApiError('INVALID_VEHICLE_ID')
      return fetchLatestScore(accessToken, vehicleId, signal)
    },
    enabled: Boolean(vehicleId),
    retry: shouldRetry,
  })
}

export function useScoreReports(vehicleId: string, range: HistoryRange, enabled = true) {
  const { sessionId, accessToken } = useCustomer()
  return useQuery({
    queryKey: ['customer', sessionId, 'score-reports', vehicleId, range.from, range.to],
    queryFn: ({ signal }) => fetchScoreReports(accessToken, vehicleId, range, signal),
    enabled,
    staleTime: 60_000,
    retry: shouldRetry,
  })
}

export function useDrivingEvents(vehicleId: string, range: HistoryRange, enabled = true) {
  const { sessionId, accessToken } = useCustomer()
  return useQuery({
    queryKey: ['customer', sessionId, 'events', vehicleId, range.from, range.to],
    queryFn: ({ signal }) => fetchDrivingEvents(accessToken, vehicleId, range, signal),
    enabled,
    staleTime: 60_000,
    retry: shouldRetry,
  })
}

export function useVehicleSelection(vehicles: Vehicle[]) {
  const [params, setParams] = useSearchParams()
  const published = vehicles.find(({ vehicleId }) => vehicleId === params.get('vehicleId'))
  return {
    selected: published ?? vehicles[0],
    select: (vehicleId: string) => setParams((current) => {
      const next = new URLSearchParams(current)
      next.set('vehicleId', vehicleId)
      return next
    }, { replace: true }),
  }
}
