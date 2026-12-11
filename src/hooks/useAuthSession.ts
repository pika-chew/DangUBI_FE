import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback, useSyncExternalStore } from 'react'
import {
  SessionEndedError,
  clearStoredSession,
  getStoredSessionId,
  redirectToLogout,
  refreshStoredSession,
  revokeRefreshToken,
  saveStoredSession,
  subscribeToStoredSession,
  type AuthCredentials,
  type AuthSession,
} from '@/api'
import { changeRegistrationAttempt, registrationStorageKey } from '@/utils/vehicleRegistration'

const sessionKey = (id: string | null) => ['auth-session', id] as const
const refreshLead = 60_000

function getRefreshTime(session: AuthSession, updatedAt: number) {
  return session.expiresAt - Math.min(refreshLead, (session.expiresAt - updatedAt) / 2)
}

export function useAuthSession() {
  const sessionId = useSyncExternalStore(subscribeToStoredSession, getStoredSessionId)
  const queryClient = useQueryClient()

  const session = useQuery({
    queryKey: sessionKey(sessionId),
    queryFn: ({ queryKey: [, id], signal }) => {
      if (id === null) throw new SessionEndedError()
      return refreshStoredSession(id, signal)
    },
    enabled: sessionId !== null,
    gcTime: 0,
    networkMode: 'always',
    staleTime: ({ state }) => state.data ? Math.max(0, getRefreshTime(state.data, state.dataUpdatedAt) - state.dataUpdatedAt) : 0,
    refetchInterval: ({ state }) => {
      if (state.status === 'error') return state.error instanceof SessionEndedError ? false : 30_000
      return state.data ? Math.max(1_000, getRefreshTime(state.data, state.dataUpdatedAt) - Date.now()) : false
    },
    retry: (failureCount, error) => !(error instanceof SessionEndedError) && failureCount < 1,
  })

  const authenticate = useCallback(({ accessToken, expiresAt, refreshToken }: AuthCredentials) => {
    const id = crypto.randomUUID()
    saveStoredSession(id, refreshToken)
    queryClient.setQueryData<AuthSession>(sessionKey(id), { accessToken, expiresAt })
  }, [queryClient])

  const logout = useMutation({
    networkMode: 'always',
    gcTime: 0,
    mutationFn: async () => {
      const previous = clearStoredSession()

      if (previous) {
        changeRegistrationAttempt(registrationStorageKey(previous.id), null)
        const filters = { queryKey: sessionKey(previous.id), exact: true }
        await queryClient.cancelQueries(filters)
        queryClient.removeQueries(filters)
        queryClient.removeQueries({ queryKey: ['customer', previous.id] })

        try {
          await revokeRefreshToken(previous.refreshToken)
        } catch {
          // Still clear the Cognito browser session if revocation fails.
        }
      }

      if (!getStoredSessionId()) redirectToLogout()
    },
  })

  return {
    sessionId,
    session: sessionId !== null && session.isSuccess ? session.data : null,
    isRestoring: sessionId !== null && (session.isPending || (session.isError && session.isFetching)),
    isUnavailable: sessionId !== null && session.isError && !session.isFetching,
    isSigningOut: logout.isPending,
    authenticate,
    retry: () => void session.refetch(),
    signOut: () => logout.mutate(),
  }
}
