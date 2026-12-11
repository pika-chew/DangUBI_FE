import { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { completeLogin, type AuthCredentials } from '@/api'
import { AuthLayout } from '@/components/auth'
import { authRoutes } from '@/constants'

export function AuthCallbackPage({ onAuthenticated }: { onAuthenticated: (session: AuthCredentials) => void }) {
  const { search } = useLocation()
  const navigate = useNavigate()
  const exchange = useRef<Promise<AuthCredentials> | null>(null)

  useEffect(() => {
    let active = true
    exchange.current ??= completeLogin(new URLSearchParams(search))

    void exchange.current
      .then((session) => {
        if (!active) return
        onAuthenticated(session)
        void navigate(authRoutes.main, { replace: true })
      })
      .catch(() => {
        if (active) void navigate(authRoutes.login, { replace: true, state: { loginFailed: true } })
      })

    return () => { active = false }
  }, [navigate, onAuthenticated, search])

  return (
    <AuthLayout title="로그인">
      <p role="status" className="pt-40px text-center text-body text-muted-foreground">로그인을 확인하고 있어요.</p>
    </AuthLayout>
  )
}
