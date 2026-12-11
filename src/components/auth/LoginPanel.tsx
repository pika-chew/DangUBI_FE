import { useMutation } from '@tanstack/react-query'
import { Link, useLocation } from 'react-router-dom'
import { startLogin } from '@/api'
import heroRoad from '@/assets/auth/hero-road.svg'
import shield from '@/assets/auth/shield.svg'
import { AuthError } from '@/components/auth/AuthMessages'
import { BrandLogo } from '@/components/BrandLogo'
import { Button } from '@/components/ui'
import { authRoutes } from '@/constants'
import { authErrorMessage } from '@/utils'

export function LoginPanel() {
  const login = useMutation({ mutationFn: startLogin, gcTime: 0 })
  const { state } = useLocation()
  const callbackFailed = state?.loginFailed === true && login.isIdle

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
        {callbackFailed && <AuthError message="로그인을 완료하지 못했어요. 다시 시도해 주세요." />}
        {login.isError && <AuthError message={authErrorMessage(login.error)} />}
        <Button className="w-full" onClick={() => login.mutate()} disabled={login.isPending}>
          {login.isPending ? '로그인 화면으로 이동 중' : '로그인'}
        </Button>
        <nav aria-label="계정 메뉴" className="grid grid-cols-2 divide-x divide-border text-center text-body-strong text-primary-strong">
          <Link className="rounded-10 py-12px hover:underline focus-visible:outline-2 focus-visible:outline-ring" to={authRoutes.resetPassword}>비밀번호 찾기</Link>
          <Link className="rounded-10 py-12px hover:underline focus-visible:outline-2 focus-visible:outline-ring" to={authRoutes.signup}>회원가입</Link>
        </nav>
      </div>
    </main>
  )
}
