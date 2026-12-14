import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { confirmSignUp, resendSignUpCode, signUp } from '@/api'
import { AuthCodeForm } from '@/components/auth/AuthCodeForm'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { AuthComplete } from '@/components/auth/AuthMessages'
import { AuthResentDialog } from '@/components/auth/AuthResentDialog'
import { SignupDetails, type SignupDraft } from '@/components/auth/SignupDetails'
import { SignupTerms, type RequiredConsent } from '@/components/auth/SignupTerms'
import { authRoutes, passwordMinLength } from '@/constants'
import { authErrorMessage } from '@/utils'

type Step = 1 | 2 | 3 | 4
type PendingAccount = { username: string; email?: string }

export function SignupFlow() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const unconfirmedUsername = typeof state?.unconfirmedUsername === 'string' ? state.unconfirmedUsername : ''
  const [step, setStep] = useState<Step>(unconfirmedUsername ? 3 : 1)
  const [consent, setConsent] = useState<RequiredConsent>({ terms: false, privacy: false })
  const [draft, setDraft] = useState<SignupDraft>({ username: '', email: '', password: '', confirmation: '' })
  const [account, setAccount] = useState<PendingAccount | undefined>(unconfirmedUsername ? { username: unconfirmedUsername } : undefined)
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [showResent, setShowResent] = useState(false)

  function goTo(next: Step) {
    setError('')
    setStep(next)
  }

  function goBack() {
    if (step === 3 && account?.email) goTo(2)
    else if (step === 2) goTo(1)
    else void navigate(authRoutes.login)
  }

  const send = useMutation({
    mutationFn: async () => {
      const username = draft.username.trim()
      const email = draft.email.trim()
      await signUp(username, email, draft.password)
      return { username, email }
    },
    gcTime: 0,
    onSuccess: (pending) => {
      setAccount(pending)
      setDraft({ ...pending, password: '', confirmation: '' })
      setCode('')
      goTo(3)
    },
    onError: (failure) => setError(authErrorMessage(failure)),
  })

  const verify = useMutation({
    mutationFn: () => {
      if (!account) throw new Error('Missing pending account')
      return confirmSignUp(account.username, code)
    },
    gcTime: 0,
    onSuccess: () => {
      setAccount(undefined)
      setDraft({ username: '', email: '', password: '', confirmation: '' })
      setCode('')
      goTo(4)
    },
    onError: (failure) => setError(authErrorMessage(failure)),
  })

  const resend = useMutation({
    mutationFn: () => {
      if (!account) throw new Error('Missing pending account')
      return resendSignUpCode(account.username)
    },
    gcTime: 0,
    onSuccess: () => {
      setCode('')
      setError('')
      setShowResent(true)
    },
    onError: (failure) => setError(authErrorMessage(failure)),
  })

  function sendCode() {
    if (!consent.terms || !consent.privacy) return goTo(1)
    if (!draft.username.trim()) return setError('사용자명을 입력해 주세요.')
    if (draft.password.length < passwordMinLength) return setError(`비밀번호는 최소 ${passwordMinLength}자입니다.`)
    if (draft.password !== draft.confirmation) return setError('비밀번호가 서로 일치하지 않습니다.')
    setError('')
    send.mutate()
  }

  const busy = send.isPending || verify.isPending || resend.isPending

  return (
    <AuthLayout title="회원가입" step={step} onBack={step < 4 && !busy ? goBack : undefined}>
      {step === 1 && <SignupTerms consent={consent} onChange={setConsent} onNext={() => goTo(2)} />}
      {step === 2 && (
        <SignupDetails
          draft={draft}
          onChange={(value) => { setDraft(value); setError('') }}
          onSubmit={sendCode}
          onResume={account ? () => goTo(3) : undefined}
          error={error}
          busy={busy}
        />
      )}
      {step === 3 && account && (
        <AuthCodeForm
          signup
          code={code}
          onChange={(value) => { setCode(value); setError('') }}
          onSubmit={() => { setError(''); verify.mutate() }}
          onResend={() => { setError(''); resend.mutate() }}
          description="이메일로 보낸 6자리 코드를 입력해 주세요."
          destination={account.email}
          error={error}
          busy={busy}
          submitLabel={verify.isPending ? '인증 중' : '인증하고 가입하기'}
        />
      )}
      {step === 4 && <AuthComplete title="회원가입이 완료됐어요!" description="차량을 등록하고 내 안전운전 점수를 확인해 보세요." action="시작하기" />}
      <AuthResentDialog open={showResent} onOpenChange={setShowResent} />
    </AuthLayout>
  )
}
