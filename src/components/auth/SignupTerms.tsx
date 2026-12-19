import type { FormEvent } from 'react'
import check from '@/assets/auth/check-small.svg'
import { AuthHeading } from '@/components/auth/AuthMessages'
import { Button, Card } from '@/components/ui'

export type RequiredConsent = { terms: boolean; privacy: boolean }

type SignupTermsProps = {
  consent: RequiredConsent
  onChange: (consent: RequiredConsent) => void
  onNext: () => void
}

type ConsentRowProps = {
  label: string
  checked: boolean
  mixed?: boolean
  onChange: (checked: boolean) => void
  url?: string
}

function ConsentRow({ label, checked, mixed, onChange, url }: ConsentRowProps) {
  return (
    <div className="flex min-h-[52px] items-center gap-8px">
      <label className="flex grow cursor-pointer items-center gap-12px py-12px text-body">
        <span className="relative size-[22px] shrink-0">
          <input
            type="checkbox"
            checked={checked}
            onChange={(event) => onChange(event.currentTarget.checked)}
            ref={(element) => { if (element) element.indeterminate = Boolean(mixed) }}
            className="peer size-full appearance-none rounded-[6px] border border-border-strong bg-card checked:border-primary checked:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring indeterminate:border-primary indeterminate:bg-primary"
          />
          <img src={check} alt="" className="pointer-events-none absolute inset-0 m-auto hidden primary-icon peer-checked:block" />
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 m-auto hidden h-px w-2 bg-card peer-indeterminate:block" />
        </span>
        {label}
      </label>
      {url && <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`${label} 보기`} className="rounded-10 px-8px py-12px text-caption text-primary-strong underline">보기</a>}
    </div>
  )
}

export function SignupTerms({ consent, onChange, onNext }: SignupTermsProps) {
  const allAccepted = consent.terms && consent.privacy

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (allAccepted) onNext()
  }

  return (
    <form className="flex grow flex-col gap-32px" onSubmit={submit}>
      <AuthHeading title="이용약관에 동의해 주세요">서비스 이용에 필요한 항목을 확인해 주세요.</AuthHeading>
      <Card className="divide-y divide-border gap-0 p-12px py-0">
        <ConsentRow label="전체 동의하기" checked={allAccepted} mixed={consent.terms !== consent.privacy} onChange={(accepted) => onChange({ terms: accepted, privacy: accepted })} />
        <ConsentRow label="[필수] 서비스 이용약관" checked={consent.terms} onChange={(terms) => onChange({ ...consent, terms })} url={import.meta.env.VITE_TERMS_URL} />
        <ConsentRow label="[필수] 개인정보 수집 및 이용 동의" checked={consent.privacy} onChange={(privacy) => onChange({ ...consent, privacy })} url={import.meta.env.VITE_PRIVACY_URL} />
      </Card>
      <Button type="submit" className="mt-auto w-full" disabled={!allAccepted}>다음</Button>
    </form>
  )
}
