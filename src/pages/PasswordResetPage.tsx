import { PasswordResetFlow } from '@/components/auth'

export function PasswordResetPage({ onSignOut }: { onSignOut?: () => void }) {
  return <PasswordResetFlow onSignOut={onSignOut} />
}
