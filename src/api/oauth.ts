import axios from 'axios'
import { CognitoConfigurationError, getCognitoClient } from '@/api/cognito'
import { authRoutes } from '@/constants'

const transactionKey = 'dangubi.oauth.transaction'

export type AuthSession = { accessToken: string; expiresAt: number }
export type AuthCredentials = AuthSession & { refreshToken: string }

type Transaction = { state: string; verifier: string }
type TokenResponse = { access_token?: string; expires_in?: number; refresh_token?: string }

export class OAuthTokenError extends Error {
  constructor(public readonly invalidGrant: boolean) {
    super('Cognito token request failed')
  }
}

function getOAuthConfig() {
  const { clientId } = getCognitoClient()
  const domain = import.meta.env.VITE_COGNITO_DOMAIN?.trim()
  const scopes = import.meta.env.VITE_COGNITO_SCOPES?.trim() || 'openid customer-scores/read'

  if (!domain) throw new CognitoConfigurationError()

  let url: URL

  try {
    url = new URL(domain)
  } catch {
    throw new CognitoConfigurationError()
  }

  if (url.protocol !== 'https:' || url.username || url.password) {
    throw new CognitoConfigurationError()
  }

  const base = new URL(import.meta.env.BASE_URL, window.location.origin)
  const redirectUri = new URL(authRoutes.callback.slice(1), base).href

  return { origin: url.origin, clientId, redirectUri, logoutUri: base.href, scopes }
}

function base64Url(bytes: Uint8Array) {
  return btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')
}

export async function startLogin() {
  const { origin, clientId, redirectUri, scopes } = getOAuthConfig()
  const state = base64Url(crypto.getRandomValues(new Uint8Array(32)))
  const verifier = base64Url(crypto.getRandomValues(new Uint8Array(32)))
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))
  const challenge = base64Url(new Uint8Array(digest))

  const url = new URL('/oauth2/authorize', origin)
  url.search = new URLSearchParams({
    response_type: 'code',
    client_id: clientId,
    redirect_uri: redirectUri,
    scope: scopes,
    state,
    code_challenge_method: 'S256',
    code_challenge: challenge,
  }).toString()

  sessionStorage.setItem(transactionKey, JSON.stringify({ state, verifier } satisfies Transaction))
  window.location.assign(url.href)
}

async function requestTokens(values: Record<string, string>, signal?: AbortSignal) {
  const { origin, clientId } = getOAuthConfig()
  const body = new URLSearchParams({ client_id: clientId, ...values })

  try {
    const { data } = await axios.post<TokenResponse>(`${origin}/oauth2/token`, body, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      signal,
      timeout: 15000,
    })

    if (typeof data.access_token !== 'string' || !data.access_token ||
        typeof data.expires_in !== 'number' || !Number.isFinite(data.expires_in) || data.expires_in <= 0) {
      throw new OAuthTokenError(false)
    }

    return {
      accessToken: data.access_token,
      expiresAt: Date.now() + data.expires_in * 1000,
      refreshToken: typeof data.refresh_token === 'string' && data.refresh_token ? data.refresh_token : undefined,
    }
  } catch (error) {
    if (!axios.isAxiosError<{ error?: string }>(error)) throw error
    throw new OAuthTokenError(error.response?.data?.error === 'invalid_grant')
  }
}

export async function completeLogin(params: URLSearchParams): Promise<AuthCredentials> {
  const saved = sessionStorage.getItem(transactionKey)
  const authorizationCode = params.get('code')
  const state = params.get('state')

  if (!saved || !state) throw new Error('Missing authorization state')

  const transaction: Partial<Transaction> = JSON.parse(saved)
  if (typeof transaction?.verifier !== 'string' || state !== transaction.state) {
    throw new Error('Invalid authorization state')
  }

  sessionStorage.removeItem(transactionKey)
  if (!authorizationCode || params.has('error')) throw new Error('Authorization rejected')

  const { redirectUri } = getOAuthConfig()
  const { accessToken, expiresAt, refreshToken } = await requestTokens({
    grant_type: 'authorization_code',
    redirect_uri: redirectUri,
    code: authorizationCode,
    code_verifier: transaction.verifier,
  })
  if (!refreshToken) throw new OAuthTokenError(false)

  return { accessToken, expiresAt, refreshToken }
}

export function refreshOAuthSession(refreshToken: string, signal: AbortSignal) {
  return requestTokens({ grant_type: 'refresh_token', refresh_token: refreshToken }, signal)
}

export async function revokeRefreshToken(refreshToken: string) {
  const { origin, clientId } = getOAuthConfig()
  const body = new URLSearchParams({ client_id: clientId, token: refreshToken })

  await axios.post(`${origin}/oauth2/revoke`, body, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    timeout: 5000,
  })
}

export function redirectToLogout() {
  const { origin, clientId, logoutUri } = getOAuthConfig()
  sessionStorage.removeItem(transactionKey)
  const url = new URL('/logout', origin)
  url.search = new URLSearchParams({ client_id: clientId, logout_uri: logoutUri }).toString()
  window.location.replace(url.href)
}

export async function fetchAccountProfile(accessToken: string, signal: AbortSignal) {
  const { origin } = getOAuthConfig()

  try {
    const { data } = await axios.get<{ username?: string; email?: string }>(`${origin}/oauth2/userInfo`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      timeout: 15000,
      signal,
    })

    return {
      username: typeof data?.username === 'string' ? data.username : undefined,
      email: typeof data?.email === 'string' ? data.email : undefined,
    }
  } catch {
    throw new Error('Cognito profile request failed')
  }
}
