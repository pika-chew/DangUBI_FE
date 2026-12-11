import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useSyncExternalStore } from 'react'
import { CustomerApiError, fetchVehicleLinkStatus, requestVehicleRegistration } from '@/api'
import { vehicleLimit } from '@/constants'
import { useCustomer, useVehicles, vehiclesKey } from '@/hooks/useCustomer'
import { changeRegistrationAttempt, readRegistrationAttempt, registrationStorageKey, subscribeToRegistrationAttempt } from '@/utils/vehicleRegistration'

const pollInterval = 3_000
const automaticPollingLimit = 60_000

export function useVehicleRegistration() {
  const { accessToken, sessionId } = useCustomer()
  const queryClient = useQueryClient()
  const vehicles = useVehicles()
  const storageKey = registrationStorageKey(sessionId)
  const snapshot = useSyncExternalStore(subscribeToRegistrationAttempt, () => localStorage.getItem(storageKey))
  const attempt = readRegistrationAttempt(snapshot)

  const register = useMutation({
    gcTime: 0,
    networkMode: 'always',
    mutationFn: async ({ retryFailed }: { retryFailed: boolean }) => {
      async function submit() {
        const current = readRegistrationAttempt(localStorage.getItem(storageKey))
        if (current?.requestId && (!retryFailed || current.requestId !== attempt?.requestId)) return

        const key = current && !current.requestId ? current.key : crypto.randomUUID()
        changeRegistrationAttempt(storageKey, { key })
        const requestId = await requestVehicleRegistration(accessToken, key)
        if (readRegistrationAttempt(localStorage.getItem(storageKey))?.key === key) {
          changeRegistrationAttempt(storageKey, { key, requestId, acceptedAt: Date.now() })
        }
      }

      await (navigator.locks ? navigator.locks.request(storageKey, submit) : submit())
    },
  })

  const status = useQuery({
    queryKey: ['customer', sessionId, 'vehicle-registration', attempt?.requestId],
    queryFn: ({ signal }) => {
      if (!attempt?.requestId) throw new CustomerApiError('INVALID_REQUEST_ID')
      return fetchVehicleLinkStatus(accessToken, attempt.requestId, signal)
    },
    enabled: Boolean(attempt?.requestId),
    retry: false,
    refetchInterval: ({ state }) => {
      if (state.data?.status === 'PROCESSED' || state.data?.status === 'LINK_FAILED' || state.status === 'error') return false
      return attempt?.acceptedAt && Date.now() - attempt.acceptedAt < automaticPollingLimit ? pollInterval : false
    },
  })

  const result = status.data
  const vehicleId = result?.status === 'PROCESSED' ? result.vehicleId : undefined
  const linkedVehicle = vehicles.data?.find((vehicle) => vehicle.vehicleId === vehicleId)

  useEffect(() => {
    if (attempt?.requestId) void queryClient.invalidateQueries({ queryKey: vehiclesKey(sessionId) })
  }, [attempt?.requestId, queryClient, sessionId, status.dataUpdatedAt])

  return {
    attempt,
    register,
    status,
    linkedVehicle,
    atLimit: vehicles.data !== undefined && !vehicles.isError && vehicles.data.length >= vehicleLimit,
    refresh: () => { void status.refetch(); void vehicles.refetch() },
    clear: () => changeRegistrationAttempt(storageKey, null),
  }
}
