export {
  CognitoConfigurationError,
  CognitoError,
  confirmPasswordReset,
  confirmSignUp,
  fetchAccountProfile,
  resendSignUpCode,
  revokeRefreshToken,
  sendResetCode,
  signUp,
  type AuthCredentials,
  type AuthSession,
} from '@/api/cognito'
export { signInWithPassword } from '@/api/signIn'
export {
  CustomerApiError, completeVehicleDetails, fetchDrivingEvents, fetchLatestScore, fetchScoreReports, fetchVehicles, requestVehicleRegistration,
  type DrivingEvent, type DrivingEventType, type HistoryRange, type LatestScore, type Vehicle, type VehicleScoreReport,
} from '@/api/customer'
export {
  clearStoredSession,
  getStoredSessionId,
  refreshStoredSession,
  saveStoredSession,
  SessionEndedError,
  subscribeToStoredSession,
} from '@/api/session'
