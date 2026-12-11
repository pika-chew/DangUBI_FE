import type { FormEvent } from 'react'
import lockIcon from '@/assets/auth/lock.svg'
import mailIcon from '@/assets/auth/mail.svg'
import { AuthField } from '@/components/auth/AuthField'
import { AuthError, AuthHeading } from '@/components/auth/AuthMessages'
import { Button } from '@/components/ui'
import { passwordMinLength } from '@/constants'

export type SignupDraft = { username: string; email: string; password: string; confirmation: string }

type SignupDetailsProps = {
  draft: SignupDraft
  onChange: (draft: SignupDraft) => void
  onSubmit: () => void
  onResume?: () => void
  error: string
  busy: boolean
}

export function SignupDetails({ draft, onChange, onSubmit, onResume, error, busy }: SignupDetailsProps) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!busy) onSubmit()
  }

  return (
    <form onSubmit={submit} className="flex grow flex-col gap-24px">
      <AuthHeading title="회원 정보를 입력해 주세요" />
      <div className="grid gap-16px">
        <AuthField id="signup-username" label="사용자명" required maxLength={128} autoComplete="username" autoCapitalize="none" value={draft.username} onChange={(event) => onChange({ ...draft, username: event.currentTarget.value })} placeholder="로그인에 사용할 사용자명" />
        <AuthField id="signup-email" label="이메일" type="email" required autoComplete="email" icon={mailIcon} value={draft.email} onChange={(event) => onChange({ ...draft, email: event.currentTarget.value })} placeholder="인증 코드를 받을 이메일" />
        <AuthField id="signup-password" label="비밀번호" type="password" required minLength={passwordMinLength} autoComplete="new-password" icon={lockIcon} hint={`최소 ${passwordMinLength}자`} value={draft.password} onChange={(event) => onChange({ ...draft, password: event.currentTarget.value })} placeholder="비밀번호를 입력해 주세요" />
        <AuthField id="signup-confirmation" label="비밀번호 확인" type="password" required autoComplete="new-password" icon={lockIcon} value={draft.confirmation} onChange={(event) => onChange({ ...draft, confirmation: event.currentTarget.value })} placeholder="한 번 더 입력해 주세요" />
        <AuthError message={error} />
        {onResume && <Button variant="link" size="sm" onClick={onResume} disabled={busy}>인증 코드 입력으로 돌아가기</Button>}
      </div>
      <Button type="submit" className="mt-auto w-full" disabled={busy}>{busy ? '전송 중' : '인증 코드 보내기'}</Button>
    </form>
  )
}
