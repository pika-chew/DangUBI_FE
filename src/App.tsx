import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { AuthSessionStatus } from '@/components/auth'
import { authRoutes, customerRoutes } from '@/constants'
import { useAuthSession, type CustomerContext } from '@/hooks'
import { AnalysisPage, AuthCallbackPage, LoginPage, MainPage, PasswordResetPage, ProfilePage, SignupPage, VehicleRegisterPage, VehiclesPage } from '@/pages'

export function App() {
  const { sessionId, session, isRestoring, isUnavailable, isSigningOut, authenticate, retry, signOut } = useAuthSession()
  const status = (isRestoring || isUnavailable || isSigningOut) && (
    <AuthSessionStatus signingOut={isSigningOut} unavailable={isUnavailable} onRetry={retry} onSignOut={signOut} />
  )
  const customer = session && sessionId ? { sessionId, accessToken: session.accessToken, signOut } satisfies CustomerContext : null

  return (
    <Routes>
      <Route element={status || (customer ? <Outlet context={customer} /> : <Navigate to={authRoutes.login} replace />)}>
        <Route path={authRoutes.main} element={<MainPage />} />
        <Route path={customerRoutes.analysis} element={<AnalysisPage />} />
        <Route path={customerRoutes.vehicles} element={<VehiclesPage />} />
        <Route path={customerRoutes.registerVehicle} element={<VehicleRegisterPage />} />
        <Route path={customerRoutes.profile} element={<ProfilePage />} />
      </Route>
      <Route path={authRoutes.login} element={status || (session ? <Navigate to={authRoutes.main} replace /> : <LoginPage />)} />
      <Route path={authRoutes.signup} element={<SignupPage />} />
      <Route path={authRoutes.resetPassword} element={status || <PasswordResetPage onSignOut={session ? signOut : undefined} />} />
      <Route path={authRoutes.callback} element={<AuthCallbackPage onAuthenticated={authenticate} />} />
      <Route path="*" element={<Navigate to={authRoutes.main} replace />} />
    </Routes>
  )
}
