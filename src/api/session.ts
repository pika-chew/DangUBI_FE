import { CognitoError, refreshCognitoSession, type AuthSession } from '@/api/cognito'

const storageKey = 'dangubi.auth.session'
const refreshLock = 'dangubi.auth.refresh'
const listeners = new Set<() => void>()

type StoredSession = { flow: 'srp'; id: string; refreshToken: string }

function readStoredSession(): StoredSession | null {
  try {
    const value = localStorage.getItem(storageKey)
    if (value === null) return null

    const parsed: Partial<StoredSession> | null = JSON.parse(value)
    if (parsed?.flow !== 'srp' || typeof parsed.id !== 'string' || !parsed.id ||
        typeof parsed.refreshToken !== 'string' || !parsed.refreshToken) return null

    return { flow: parsed.flow, id: parsed.id, refreshToken: parsed.refreshToken }
  } catch {
    return null
  }
}

export function getStoredSessionId() {
  return readStoredSession()?.id ?? null
}

export function subscribeToStoredSession(listener: () => void) {
  listeners.add(listener)

  function onStorage(event: StorageEvent) {
    if (event.storageArea === localStorage && (event.key === storageKey || event.key === null)) listener()
  }

  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

function updateStoredSession(session: StoredSession | null) {
  if (session) localStorage.setItem(storageKey, JSON.stringify(session))
  else localStorage.removeItem(storageKey)

  for (const listener of listeners) listener()
}

export function saveStoredSession(id: string, refreshToken: string) {
  updateStoredSession({ flow: 'srp', id, refreshToken })
}

export function clearStoredSession() {
  const previous = readStoredSession()
  updateStoredSession(null)
  return previous
}

export class SessionEndedError extends Error {}

export async function refreshStoredSession(id: string, signal: AbortSignal): Promise<AuthSession> {
  async function refresh() {
    const stored = readStoredSession()
    if (stored?.id !== id) throw new SessionEndedError()

    try {
      const { accessToken, expiresAt, refreshToken } = await refreshCognitoSession(stored.refreshToken, signal)
      signal.throwIfAborted()

      const current = readStoredSession()
      if (current?.id !== id) throw new SessionEndedError()
      if (current.refreshToken !== stored.refreshToken) throw new Error('Refresh token changed')
      if (refreshToken && refreshToken !== stored.refreshToken) saveStoredSession(id, refreshToken)

      return { accessToken, expiresAt }
    } catch (error) {
      const current = readStoredSession()
      if (current?.id === id && current.refreshToken === stored.refreshToken &&
          error instanceof CognitoError && (error.code === 'NotAuthorizedException' || error.code === 'RefreshTokenReuseException')) {
        clearStoredSession()
        throw new SessionEndedError()
      }
      throw error
    }
  }

  return navigator.locks ? navigator.locks.request(refreshLock, { signal }, refresh) : refresh()
}
