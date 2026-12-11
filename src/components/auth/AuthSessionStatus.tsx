import { AuthLayout } from '@/components/auth/AuthLayout'
import { Button } from '@/components/ui'

type AuthSessionStatusProps = {
  signingOut: boolean
  unavailable: boolean
  onRetry: () => void
  onSignOut: () => void
}

export function AuthSessionStatus({ signingOut, unavailable, onRetry, onSignOut }: AuthSessionStatusProps) {
  return (
    <AuthLayout title="로그인">
      <div className="grid gap-16px pt-40px text-center">
        {unavailable && !signingOut ? (
          <>
            <p role="alert" className="text-body text-muted-foreground">로그인 상태를 확인할 수 없어요. 연결을 확인하고 다시 시도해 주세요.</p>
            <Button onClick={onRetry}>다시 시도</Button>
            <Button variant="outline" onClick={onSignOut}>로그아웃</Button>
          </>
        ) : (
          <p role="status" className="text-body text-muted-foreground">
            {signingOut ? '로그아웃하고 있어요.' : '로그인 상태를 확인하고 있어요.'}
          </p>
        )}
      </div>
    </AuthLayout>
  )
}
