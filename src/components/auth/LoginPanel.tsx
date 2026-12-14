import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { CognitoError, signInWithPassword, type AuthCredentials } from '@/api'
import heroRoad from '@/assets/auth/hero-road.svg'
import lock from '@/assets/auth/lock.svg'
import shield from '@/assets/auth/shield.svg'
import { AuthField } from '@/components/auth/AuthField'
import { AuthError } from '@/components/auth/AuthMessages'
import { BrandLogo } from '@/components/BrandLogo'
import { Button } from '@/components/ui'
import { authRoutes } from '@/constants'
import { authErrorMessage } from '@/utils'

export function LoginPanel({ onAuthenticated }: { onAuthenticated: (session: AuthCredentials) => void }) {
  const attempt = useRef<AbortController | null>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [unconfirmedUsername, setUnconfirmedUsername] = useState('')

  useEffect(() => () => attempt.current?.abort(), [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (attempt.current) return

    const fields = event.currentTarget.elements
    const usernameInput = fields.namedItem('username') as HTMLInputElement
    const passwordInput = fields.namedItem('password') as HTMLInputElement
    const username = usernameInput.value.trim()
    if (!username) {
      setError('사용자명을 입력해 주세요.')
      usernameInput.focus()
      return
    }

    const controller = new AbortController()
    attempt.current = controller
    setPending(true)
    setError('')
    setUnconfirmedUsername('')
    const timeout = window.setTimeout(() => controller.abort(), 20000)

    try {
      const auth = signInWithPassword(username, passwordInput.value, controller.signal)
      passwordInput.value = ''
      const credentials = await auth
      if (!controller.signal.aborted) onAuthenticated(credentials)
    } catch (failure) {
      if (failure instanceof CognitoError && failure.code === 'UserNotConfirmedException') setUnconfirmedUsername(username)
      setError(authErrorMessage(failure))
    } finally {
      window.clearTimeout(timeout)
      attempt.current = null
      setPending(false)
    }
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col px-24px pt-[max(2.5rem,env(safe-area-inset-top))] pb-24px">
      <h1 className="mb-24px flex items-center text-heading-l">
        <BrandLogo alt="" className="-ms-8px w-[90px]" />
        당보유
      </h1>

      <section className="relative isolate flex min-h-[136px] items-center overflow-hidden rounded-[22px] bg-hero p-20px text-hero-foreground">
        <img src={heroRoad} alt="" className="pointer-events-none absolute right-0 bottom-0 -z-10" />
        <img src={shield} alt="" className="pointer-events-none absolute end-24px top-1/2 -translate-y-1/2" />
        <div className="grid gap-8px pe-12">
          <h2 className="text-heading-l">안전한 운전이<br />더 큰 혜택으로</h2>
          <p className="text-caption text-hero-muted-foreground">안전운전 점수와 차량을 한곳에서</p>
        </div>
      </section>

      <div className="mt-40px grid gap-16px">
        <p className="text-body text-muted-foreground">가입할 때 정한 사용자명과 비밀번호로 로그인해 주세요.</p>
        <form className="grid gap-16px" onSubmit={submit} aria-busy={pending}>
          <AuthField id="login-username" name="username" label="사용자명" autoComplete="username" autoCapitalize="none" spellCheck={false} required disabled={pending} />
          <AuthField id="login-password" name="password" label="비밀번호" type="password" autoComplete="current-password" icon={lock} required disabled={pending} />
          <AuthError message={error} />
          {unconfirmedUsername && (
            <Link className="w-fit text-body-strong text-primary-strong underline" to={authRoutes.signup} state={{ unconfirmedUsername }}>
              이메일 인증 계속하기
            </Link>
          )}
          <Button type="submit" className="w-full" disabled={pending}>{pending ? '로그인 중' : '로그인'}</Button>
        </form>
        <nav aria-label="계정 메뉴" className="grid grid-cols-2 divide-x divide-border text-center text-body-strong text-primary-strong">
          <Link className="rounded-10 py-12px hover:underline focus-visible:outline-2 focus-visible:outline-ring" to={authRoutes.resetPassword}>비밀번호 찾기</Link>
          <Link className="rounded-10 py-12px hover:underline focus-visible:outline-2 focus-visible:outline-ring" to={authRoutes.signup}>회원가입</Link>
        </nav>
      </div>
    </main>
  )
}
