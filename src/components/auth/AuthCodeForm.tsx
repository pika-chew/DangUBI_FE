import type { FormEvent } from 'react'
import { AuthError, AuthHeading } from '@/components/auth/AuthMessages'
import { VerificationCodeInput } from '@/components/VerificationCodeInput'
import { Button } from '@/components/ui'
import { cn, isVerificationCode } from '@/utils'

type AuthCodeFormProps = {
  code: string
  onChange: (code: string) => void
  onSubmit: () => void
  onResend: () => void
  description: string
  destination?: string
  error: string
  notice?: string
  busy: boolean
  submitLabel: string
  signup?: boolean
}

export function AuthCodeForm({ code, onChange, onSubmit, onResend, description, destination, error, notice, busy, submitLabel, signup }: AuthCodeFormProps) {
  const errorId = 'verification-code-error'

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!busy && isVerificationCode(code)) onSubmit()
  }

  return (
    <form className={cn('flex grow flex-col gap-32px', !signup && 'pt-24px')} onSubmit={submit}>
      <div className="grid gap-16px">
        {signup && <span className="w-fit rounded-10 bg-secondary px-16px py-8px text-caption text-primary-strong">이메일 인증</span>}
        <AuthHeading title="인증 코드를 입력해 주세요">
          {destination && <p className="mb-4px break-all text-body-strong">{destination}</p>}
          <p>{description}</p>
        </AuthHeading>
      </div>

      <div className="grid gap-12px">
        <VerificationCodeInput value={code} onChange={onChange} disabled={busy} invalid={Boolean(error)} describedBy={error ? errorId : undefined} />
        <AuthError id={errorId} message={error} />
        <div className="flex items-center justify-end gap-12px">
          {notice && <p role="status" className="me-auto text-caption text-muted-foreground">{notice}</p>}
          <Button variant="link" size="sm" className="px-0" onClick={onResend} disabled={busy}>코드 재전송</Button>
        </div>
      </div>

      <Button type="submit" className={cn('w-full', signup && 'mt-auto')} disabled={busy || !isVerificationCode(code)}>
        {submitLabel}
      </Button>
    </form>
  )
}
