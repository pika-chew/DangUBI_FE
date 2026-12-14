import type { ICognitoStorage } from 'amazon-cognito-identity-js'
import { CognitoConfigurationError, CognitoError, getCognitoClient, type AuthCredentials } from '@/api/cognito'

export async function signInWithPassword(username: string, password: string, signal: AbortSignal): Promise<AuthCredentials> {
  const { region, clientId } = getCognitoClient()
  const userPoolId = import.meta.env.VITE_COGNITO_USER_POOL_ID?.trim()
  if (!userPoolId?.startsWith(`${region}_`)) throw new CognitoConfigurationError()

  // The app owns session persistence. Keep the SDK's token cache in memory for this attempt.
  const values = new Map<string, string>()
  const storage: ICognitoStorage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => { if (!signal.aborted) values.set(key, value) },
    removeItem: (key) => { values.delete(key) },
    clear: () => values.clear(),
  }

  try {
    const { AuthenticationDetails, CognitoUser, CognitoUserPool } = await import('amazon-cognito-identity-js')
    signal.throwIfAborted()
    const pool = new CognitoUserPool({ UserPoolId: userPoolId, ClientId: clientId, Storage: storage, AdvancedSecurityDataCollectionFlag: false })
    const user = new CognitoUser({ Username: username, Pool: pool, Storage: storage })
    user.setAuthenticationFlowType('USER_SRP_AUTH')

    return await new Promise<AuthCredentials>((resolve, reject) => {
      signal.throwIfAborted()

      function finish() {
        signal.removeEventListener('abort', abort)
        storage.clear()
      }

      function fail(code?: string) {
        finish()
        reject(new CognitoError(code))
      }

      function abort() {
        fail()
      }

      const unsupportedChallenge = () => fail('UnsupportedChallenge')
      signal.addEventListener('abort', abort, { once: true })

      try {
        user.authenticateUser(new AuthenticationDetails({ Username: username, Password: password }), {
          onSuccess: (session) => {
            try {
              const token = session.getAccessToken()
              const accessToken = token.getJwtToken()
              const expiresAt = token.getExpiration() * 1000
              const refreshToken = session.getRefreshToken().getToken()
              if (!accessToken || !Number.isFinite(expiresAt) || !refreshToken) return fail()

              finish()
              resolve({ accessToken, expiresAt, refreshToken })
            } catch {
              fail()
            }
          },
          onFailure: (error: { code?: unknown } | undefined) => fail(typeof error?.code === 'string' ? error.code : undefined),
          newPasswordRequired: () => fail('PasswordResetRequiredException'),
          mfaRequired: unsupportedChallenge,
          totpRequired: unsupportedChallenge,
          customChallenge: unsupportedChallenge,
          mfaSetup: unsupportedChallenge,
          selectMFAType: unsupportedChallenge,
        })
      } catch {
        fail()
      }
    })
  } catch (error) {
    throw error instanceof CognitoError ? error : new CognitoError(undefined)
  } finally {
    storage.clear()
  }
}
