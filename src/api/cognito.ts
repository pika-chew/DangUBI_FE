import axios from 'axios'

export class CognitoConfigurationError extends Error {}

export class CognitoError extends Error {
  constructor(public readonly code: string | undefined) {
    super('Cognito request failed')
  }
}

type CognitoErrorBody = { __type?: string; code?: string }
type DeliveryResponse = { CodeDeliveryDetails?: { Destination?: string } }

export function getCognitoClient() {
  const region = import.meta.env.VITE_COGNITO_REGION?.trim()
  const clientId = import.meta.env.VITE_COGNITO_CLIENT_ID?.trim()

  if (!region || !clientId) throw new CognitoConfigurationError()

  return { region, clientId }
}

async function request<T>(operation: string, values: Record<string, unknown>) {
  const { region, clientId } = getCognitoClient()

  try {
    const { data } = await axios.post<T>(
      `https://cognito-idp.${region}.amazonaws.com/`,
      { ClientId: clientId, ...values },
      {
        headers: {
          'Content-Type': 'application/x-amz-json-1.1',
          'X-Amz-Target': `AWSCognitoIdentityProviderService.${operation}`,
        },
        timeout: 15000,
      },
    )

    return data
  } catch (error) {
    if (!axios.isAxiosError<CognitoErrorBody>(error)) throw error
    const type = error.response?.data?.__type ?? error.response?.data?.code
    throw new CognitoError(typeof type === 'string' ? type.split('#').at(-1) : undefined)
  }
}

export async function signUp(username: string, email: string, password: string) {
  const { UserConfirmed } = await request<DeliveryResponse & { UserConfirmed: boolean }>('SignUp', {
    Username: username,
    Password: password,
    UserAttributes: [{ Name: 'email', Value: email }],
  })

  if (UserConfirmed) throw new CognitoError('VerificationUnavailable')
}

export async function confirmSignUp(username: string, code: string) {
  await request('ConfirmSignUp', { Username: username, ConfirmationCode: code })
}

export async function resendSignUpCode(username: string) {
  await request('ResendConfirmationCode', { Username: username })
}

export async function sendResetCode(username: string) {
  try {
    const result = await request<DeliveryResponse>('ForgotPassword', { Username: username })
    return result.CodeDeliveryDetails?.Destination
  } catch (error) {
    if (error instanceof CognitoError && error.code === 'UserNotFoundException') return undefined
    throw error
  }
}

export async function confirmPasswordReset(username: string, code: string, password: string) {
  await request('ConfirmForgotPassword', {
    Username: username,
    ConfirmationCode: code,
    Password: password,
  })
}
