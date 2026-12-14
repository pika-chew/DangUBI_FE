export const authRoutes = {
  main: '/',
  login: '/login',
  signup: '/signup',
  resetPassword: '/reset-password',
} as const

export const passwordMinLength = 6
export const verificationCodeLength = 6
