import type { ReactNode } from 'react'
import backIcon from '@/assets/navigation/back.svg'

type PageHeaderProps = {
  title: string
  backHref?: string
  onBack?: () => void
  action?: ReactNode
}

const backClassName = 'grid size-11 place-items-center rounded-10 focus-visible:outline-2 focus-visible:outline-ring'

export function PageHeader({ title, backHref, onBack, action }: PageHeaderProps) {
  const icon = <img src={backIcon} alt="" className="h-3.5 w-auto" />

  return (
    <header className="pt-[env(safe-area-inset-top)] pr-[max(var(--spacing-16px),env(safe-area-inset-right))] pl-[max(var(--spacing-16px),env(safe-area-inset-left))]">
      <div className="grid min-h-14 grid-cols-[2.75rem_minmax(0,1fr)_2.75rem] items-center">
        <div>
          {onBack ? (
            <button type="button" onClick={onBack} aria-label="뒤로" className={backClassName}>
              {icon}
            </button>
          ) : backHref && (
            <a href={backHref} aria-label="뒤로" className={backClassName}>{icon}</a>
          )}
        </div>
        <h1 className="px-4px text-center text-heading-m">{title}</h1>
        <div className="justify-self-end">{action}</div>
      </div>
    </header>
  )
}
