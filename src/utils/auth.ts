import { CognitoConfigurationError, CognitoError } from '@/api'
import { verificationCodeLength } from '@/constants'

const errors: Record<string, string> = {
  CodeMismatchException: '인증 코드가 일치하지 않습니다. 이메일의 최신 코드를 확인해 주세요.',
  ExpiredCodeException: '인증 코드가 만료됐습니다. 코드를 다시 보내 주세요.',
  UsernameExistsException: '이미 사용 중인 사용자명입니다. 이전 가입을 계속하려면 로그인 화면으로 이동해 주세요.',
  InvalidPasswordException: '사용할 수 없는 비밀번호입니다. 다른 비밀번호를 입력해 주세요.',
  PasswordHistoryPolicyViolationException: '이전에 사용했던 비밀번호입니다. 다른 비밀번호를 입력해 주세요.',
  InvalidParameterException: '입력한 정보를 다시 확인해 주세요.',
  NotAuthorizedException: '사용자명 또는 비밀번호가 일치하지 않습니다.',
  UserNotFoundException: '사용자명 또는 비밀번호가 일치하지 않습니다.',
  UserNotConfirmedException: '로그인하려면 이메일 인증을 완료해 주세요.',
  PasswordResetRequiredException: '비밀번호를 재설정한 뒤 로그인해 주세요.',
  UnsupportedChallenge: '이 계정은 추가 인증이 필요합니다. 서비스 관리자에게 문의해 주세요.',
  CodeDeliveryFailureException: '이메일 전송에 실패했습니다. 잠시 후 다시 시도해 주세요.',
  LimitExceededException: '요청 횟수를 초과했습니다. 잠시 후 다시 시도해 주세요.',
  TooManyRequestsException: '요청 횟수를 초과했습니다. 잠시 후 다시 시도해 주세요.',
  TooManyFailedAttemptsException: '입력 시도 횟수를 초과했습니다. 잠시 후 다시 시도해 주세요.',
  VerificationUnavailable: '가입 인증을 시작할 수 없습니다. 서비스 관리자에게 문의해 주세요.',
}

export function authErrorMessage(error: unknown) {
  if (error instanceof CognitoConfigurationError) return '인증 서비스 연결 설정이 필요합니다.'
  if (error instanceof CognitoError && error.code && Object.hasOwn(errors, error.code)) return errors[error.code]
  return '요청을 완료하지 못했습니다. 잠시 후 다시 시도해 주세요.'
}

export function isVerificationCode(value: string) {
  return value.length === verificationCodeLength && /^\d+$/.test(value)
}
