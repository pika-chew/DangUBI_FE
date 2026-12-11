export type RegistrationAttempt = { key: string; requestId?: string; acceptedAt?: number }

const changeEvent = 'dangubi:vehicle-registration'

export function registrationStorageKey(sessionId: string) {
  return `dangubi.vehicle-registration.${sessionId}`
}

export function changeRegistrationAttempt(storageKey: string, attempt: RegistrationAttempt | null) {
  if (attempt) localStorage.setItem(storageKey, JSON.stringify(attempt))
  else localStorage.removeItem(storageKey)
  window.dispatchEvent(new Event(changeEvent))
}

export function readRegistrationAttempt(value: string | null): RegistrationAttempt | null {
  if (!value) return null

  try {
    const attempt: Partial<RegistrationAttempt> | null = JSON.parse(value)
    if (typeof attempt?.key !== 'string' || !attempt.key) return null
    const { key, requestId, acceptedAt } = attempt
    return typeof requestId === 'string' && typeof acceptedAt === 'number'
      ? { key, requestId, acceptedAt }
      : { key }
  } catch {
    return null
  }
}

export function subscribeToRegistrationAttempt(listener: () => void) {
  window.addEventListener(changeEvent, listener)
  window.addEventListener('storage', listener)
  return () => {
    window.removeEventListener(changeEvent, listener)
    window.removeEventListener('storage', listener)
  }
}
