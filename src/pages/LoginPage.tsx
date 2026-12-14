import type { AuthCredentials } from '@/api'
import { LoginPanel } from '@/components/auth'

export function LoginPage({ onAuthenticated }: { onAuthenticated: (session: AuthCredentials) => void }) {
  return <LoginPanel onAuthenticated={onAuthenticated} />
}
