import { useMutation } from '@tanstack/react-query'
import { type FormEvent, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CognitoError, confirmPasswordReset, sendResetCode } from '@/api'
import lockIcon from '@/assets/auth/lock.svg'
import envelope from '@/assets/auth/mail-large.svg'
import { AuthCodeForm } from '@/components/auth/AuthCodeForm'
import { AuthField } from '@/components/auth/AuthField'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { AuthComplete, AuthError, AuthHeading, AuthIllustration } from '@/components/auth/AuthMessages'
import { Button } from '@/components/ui'
import { authRoutes, customerRoutes, passwordMinLength } from '@/constants'
import { authErrorMessage, isVerificationCode } from '@/utils'

type ResetStep = 'request' | 'code' | 'password' | 'complete'

const titles: Record<ResetStep, string> = {
  request: '비밀번호 찾기',
  code: '이메일 인증',
  password: '새 비밀번호',
  complete: '비밀번호 재설정',
}

export function PasswordResetFlow({ onSignOut }: { onSignOut?: () => void }) {
  const navigate = useNavigate()
  const [step, setStep] = useState<ResetStep>('request')
  const [username, setUsername] = useState('')
  const [destination, setDestination] = useState<string>()
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  function clearPassword() {
    setPassword('')
    setConfirmation('')
  }

  function goBack() {
    setError('')
    setNotice('')
    if (step === 'password') {
      clearPassword()
      setStep('code')
    } else if (step === 'code') {
      setCode('')
      setStep('request')
    } else void navigate(onSignOut ? customerRoutes.profile : authRoutes.login)
  }

  const send = useMutation({
    mutationFn: () => sendResetCode(username.trim()),
    gcTime: 0,
    onSuccess: (address) => {
      setDestination(address)
      setCode('')
      setError('')
      setNotice(step === 'code' ? '인증된 이메일에서 최신 코드를 확인해 주세요.' : '')
      setStep('code')
    },
    onError: (failure) => setError(authErrorMessage(failure)),
  })

  const reset = useMutation({
    mutationFn: () => confirmPasswordReset(username.trim(), code, password),
    gcTime: 0,
    onSuccess: () => {
      clearPassword()
      setCode('')
      setUsername('')
      setDestination(undefined)
      setStep('complete')
    },
    onError: (failure) => {
      if (failure instanceof CognitoError && ['CodeMismatchException', 'ExpiredCodeException'].includes(failure.code ?? '')) {
        setCode('')
        clearPassword()
        setStep('code')
      }
      setError(authErrorMessage(failure))
    },
  })

  function sendCode() {
    if (send.isPending) return
    if (!username.trim()) return setError('사용자명을 입력해 주세요.')
    setError('')
    setNotice('')
    send.mutate()
  }

  function submitPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (reset.isPending) return
    if (!isVerificationCode(code)) {
      setStep('code')
      return setError('인증 코드 6자리를 입력해 주세요.')
    }
    if (password.length < passwordMinLength) return setError(`비밀번호는 최소 ${passwordMinLength}자입니다.`)
    if (password !== confirmation) return setError('비밀번호가 서로 일치하지 않습니다.')
    setError('')
    reset.mutate()
  }

  return (
    <AuthLayout title={titles[step]} onBack={step !== 'complete' && !send.isPending && !reset.isPending ? goBack : undefined}>
      {step === 'request' && (
        <form className="grid gap-40px pt-24px" onSubmit={(event) => { event.preventDefault(); sendCode() }}>
          <AuthHeading title="비밀번호를 잊으셨나요?">가입한 사용자명을 입력하면 인증된 이메일로 코드를 보내드려요.</AuthHeading>
          <div className="grid gap-12px">
            <AuthField id="reset-username" label="가입한 사용자명" required maxLength={128} autoComplete="username" autoCapitalize="none" disabled={send.isPending} placeholder="사용자명을 입력해 주세요" value={username} onChange={(event) => { setUsername(event.currentTarget.value); setError('') }} />
            <AuthError message={error} />
          </div>
          <Button type="submit" className="w-full" disabled={send.isPending}>{send.isPending ? '전송 중' : '인증 코드 보내기'}</Button>
          <div className="mt-32px"><AuthIllustration icon={envelope} /></div>
        </form>
      )}
      {step === 'code' && (
        <AuthCodeForm
          code={code}
          onChange={(value) => { setCode(value); setError('') }}
          onSubmit={() => { setError(''); setNotice(''); setStep('password') }}
          onResend={sendCode}
          description="이메일로 받은 6자리 코드를 입력해 주세요. 코드는 비밀번호를 변경할 때 확인합니다."
          destination={destination}
          error={error}
          notice={notice}
          busy={send.isPending}
          submitLabel="다음"
        />
      )}
      {step === 'password' && (
        <form className="grid gap-32px pt-24px" onSubmit={submitPassword}>
          <AuthHeading title="새 비밀번호를 설정해 주세요">새 비밀번호를 두 번 입력해 주세요.</AuthHeading>
          <div className="grid gap-16px">
            <AuthField id="reset-password" label="새 비밀번호" type="password" required minLength={passwordMinLength} autoComplete="new-password" icon={lockIcon} hint={`최소 ${passwordMinLength}자`} value={password} disabled={reset.isPending} onChange={(event) => { setPassword(event.currentTarget.value); setError('') }} placeholder="새 비밀번호를 입력해 주세요" />
            <AuthField id="reset-confirmation" label="새 비밀번호 확인" type="password" required autoComplete="new-password" icon={lockIcon} value={confirmation} disabled={reset.isPending} onChange={(event) => { setConfirmation(event.currentTarget.value); setError('') }} placeholder="한 번 더 입력해 주세요" />
            <AuthError message={error} />
          </div>
          <Button type="submit" className="w-full" disabled={reset.isPending}>{reset.isPending ? '변경 중' : '비밀번호 변경'}</Button>
        </form>
      )}
      {step === 'complete' && <AuthComplete title="비밀번호가 변경됐어요" description="새 비밀번호로 다시 로그인해 주세요." action="로그인으로 돌아가기" onAction={onSignOut} />}
    </AuthLayout>
  )
}
