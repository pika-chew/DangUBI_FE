import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthSessionStatus } from '@/components/auth'
import { authRoutes } from '@/constants'
import { useAuthSession } from '@/hooks'
import { AuthCallbackPage, LoginPage, MainPage, PasswordResetPage, SignupPage } from '@/pages'

export function App() {
  const { session, isRestoring, isUnavailable, isSigningOut, authenticate, retry, signOut } = useAuthSession()
  const status = (isRestoring || isUnavailable || isSigningOut) && (
    <AuthSessionStatus signingOut={isSigningOut} unavailable={isUnavailable} onRetry={retry} onSignOut={signOut} />
  )

  return (
    <Routes>
      <Route path={authRoutes.main} element={status || (session ? <MainPage onSignOut={signOut} /> : <Navigate to={authRoutes.login} replace />)} />
      <Route path={authRoutes.login} element={status || (session ? <Navigate to={authRoutes.main} replace /> : <LoginPage />)} />
      <Route path={authRoutes.signup} element={<SignupPage />} />
      <Route path={authRoutes.resetPassword} element={<PasswordResetPage />} />
      <Route path={authRoutes.callback} element={<AuthCallbackPage onAuthenticated={authenticate} />} />
      <Route path="*" element={<Navigate to={authRoutes.main} replace />} />
    </Routes>
  )
}
