import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import checkIcon from '@/assets/auth/check.svg'
import { Button } from '@/components/ui'
import { authRoutes } from '@/constants'

export function AuthHeading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="grid gap-12px">
      <h2 className="text-heading-l">{title}</h2>
      {children && <div className="text-body text-muted-foreground">{children}</div>}
    </div>
  )
}

export function AuthError({ message, id }: { message: string; id?: string }) {
  return message && <p id={id} role="alert" className="text-body text-destructive">{message}</p>
}

export function AuthIllustration({ icon }: { icon: string }) {
  return (
    <div aria-hidden="true" className="mx-auto grid h-36 w-[150px] place-items-center rounded-[45px] bg-secondary">
      <div className="grid h-[92px] w-24 place-items-center rounded-30 bg-card">
        <img src={icon} alt="" className="light-icon max-h-[50px] max-w-[54px]" />
      </div>
    </div>
  )
}

type AuthCompleteProps = {
  title: string
  description: string
  action: string
  onAction?: () => void
}

export function AuthComplete({ title, description, action, onAction }: AuthCompleteProps) {
  return (
    <div className="flex grow flex-col gap-32px text-center">
      <div className="mt-[clamp(2rem,11dvh,6rem)] grid gap-24px">
        <AuthIllustration icon={checkIcon} />
        <AuthHeading title={title}>{description}</AuthHeading>
      </div>
      {onAction ? <Button onClick={onAction} className="mt-auto w-full">{action}</Button> : (
        <Button asChild className="mt-auto w-full"><Link to={authRoutes.login} replace>{action}</Link></Button>
      )}
    </div>
  )
}
