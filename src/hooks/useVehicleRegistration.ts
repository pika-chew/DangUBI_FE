import { useMutation, useQueryClient } from '@tanstack/react-query'
import { getStoredSessionId, requestVehicleRegistration, SessionEndedError } from '@/api'
import { vehicleLimit } from '@/constants'
import { useCustomer, useVehicles, vehiclesKey } from '@/hooks/useCustomer'
import { readRegistrationAttempt, registrationStorageKey, type VehicleRegistration } from '@/utils/vehicleRegistration'

export function useVehicleRegistration() {
  const { accessToken, sessionId } = useCustomer()
  const queryClient = useQueryClient()
  const vehicles = useVehicles()
  const storageKey = registrationStorageKey(sessionId)

  const register = useMutation({
    gcTime: 0,
    networkMode: 'always',
    mutationFn: async (details: VehicleRegistration) => {
      async function submit() {
        if (getStoredSessionId() !== sessionId) throw new SessionEndedError()

        const attempt = readRegistrationAttempt(localStorage.getItem(storageKey))
        const sameDetails = attempt?.vehicleModel === details.vehicleModel && attempt.plateNumber === details.plateNumber
        const key = sameDetails ? attempt.key : crypto.randomUUID()
        localStorage.setItem(storageKey, JSON.stringify({ ...details, key }))
        await requestVehicleRegistration(accessToken, key, details)
        if (readRegistrationAttempt(localStorage.getItem(storageKey))?.key === key) {
          localStorage.removeItem(storageKey)
        }
      }

      await (navigator.locks ? navigator.locks.request(storageKey, submit) : submit())
    },
    onSuccess: () => { void queryClient.invalidateQueries({ queryKey: vehiclesKey(sessionId) }) },
  })

  return {
    register,
    atLimit: vehicles.isSuccess && vehicles.data.length >= vehicleLimit,
  }
}
