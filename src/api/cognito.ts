import axios from 'axios'

export class CognitoConfigurationError extends Error {}

export class CognitoError extends Error {
  constructor(public readonly code: string | undefined) {
    super('Cognito request failed')
  }
}

type CognitoErrorBody = { __type?: string; code?: string }
type DeliveryResponse = { CodeDeliveryDetails?: { Destination?: string } }
type RefreshResponse = {
  AuthenticationResult?: { AccessToken?: string; ExpiresIn?: number; RefreshToken?: string }
}
type UserResponse = { Username?: string; UserAttributes?: { Name: string; Value?: string }[] }

export type AuthSession = { accessToken: string; expiresAt: number }
export type AuthCredentials = AuthSession & { refreshToken: string }

export function getCognitoClient() {
  const region = import.meta.env.VITE_COGNITO_REGION?.trim()
  const clientId = import.meta.env.VITE_COGNITO_CLIENT_ID?.trim()

  if (!region || !clientId) throw new CognitoConfigurationError()

  return { region, clientId }
}

async function request<T>(operation: string, values: Record<string, unknown>, signal?: AbortSignal, timeout = 15000) {
  const { region } = getCognitoClient()

  try {
    const { data } = await axios.post<T>(
      `https://cognito-idp.${region}.amazonaws.com/`,
      values,
      {
        headers: {
          'Content-Type': 'application/x-amz-json-1.1',
          'X-Amz-Target': `AWSCognitoIdentityProviderService.${operation}`,
        },
        signal,
        timeout,
      },
    )

    return data
  } catch (error) {
    if (!axios.isAxiosError<CognitoErrorBody>(error)) throw new CognitoError(undefined)
    const type = error.response?.data?.__type ?? error.response?.data?.code
    throw new CognitoError(typeof type === 'string' ? type.split('#').at(-1) : undefined)
  }
}

function requestWithClient<T>(operation: string, values: Record<string, unknown>, signal?: AbortSignal, timeout?: number) {
  return request<T>(operation, { ...values, ClientId: getCognitoClient().clientId }, signal, timeout)
}

export async function refreshCognitoSession(refreshToken: string, signal: AbortSignal) {
  const response = await requestWithClient<RefreshResponse>('GetTokensFromRefreshToken', { RefreshToken: refreshToken }, signal)
  const { AccessToken, ExpiresIn, RefreshToken } = response?.AuthenticationResult ?? {}
  if (typeof AccessToken !== 'string' || !AccessToken || typeof ExpiresIn !== 'number' || !Number.isFinite(ExpiresIn) || ExpiresIn <= 0) {
    throw new CognitoError(undefined)
  }

  return {
    accessToken: AccessToken,
    expiresAt: Date.now() + ExpiresIn * 1000,
    refreshToken: typeof RefreshToken === 'string' && RefreshToken ? RefreshToken : undefined,
  }
}

export async function revokeRefreshToken(refreshToken: string) {
  await requestWithClient('RevokeToken', { Token: refreshToken }, undefined, 5000)
}

export async function fetchAccountProfile(accessToken: string, signal: AbortSignal) {
  const profile = await request<UserResponse>('GetUser', { AccessToken: accessToken }, signal)
  return {
    username: profile?.Username,
    email: profile?.UserAttributes?.find(({ Name }) => Name === 'email')?.Value,
  }
}

export async function signUp(username: string, email: string, password: string) {
  const { UserConfirmed } = await requestWithClient<DeliveryResponse & { UserConfirmed: boolean }>('SignUp', {
    Username: username,
    Password: password,
    UserAttributes: [{ Name: 'email', Value: email }],
  })

  if (UserConfirmed) throw new CognitoError('VerificationUnavailable')
}

export async function confirmSignUp(username: string, code: string) {
  await requestWithClient('ConfirmSignUp', { Username: username, ConfirmationCode: code })
}

export async function resendSignUpCode(username: string) {
  await requestWithClient('ResendConfirmationCode', { Username: username })
}

export async function sendResetCode(username: string) {
  try {
    const result = await requestWithClient<DeliveryResponse>('ForgotPassword', { Username: username })
    return result.CodeDeliveryDetails?.Destination
  } catch (error) {
    if (error instanceof CognitoError && error.code === 'UserNotFoundException') return undefined
    throw error
  }
}

export async function confirmPasswordReset(username: string, code: string, password: string) {
  await requestWithClient('ConfirmForgotPassword', {
    Username: username,
    ConfirmationCode: code,
    Password: password,
  })
}
