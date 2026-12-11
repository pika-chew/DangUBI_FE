import type { ReactNode } from 'react'
import backIcon from '@/assets/navigation/back.svg'

type PageHeaderProps = {
  title: string
  backHref?: string
  action?: ReactNode
}

export function PageHeader({ title, backHref, action }: PageHeaderProps) {
  return (
    <header className="pt-[env(safe-area-inset-top)] pr-[max(var(--spacing-16px),env(safe-area-inset-right))] pl-[max(var(--spacing-16px),env(safe-area-inset-left))]">
      <div className="grid min-h-14 grid-cols-[2.75rem_minmax(0,1fr)_2.75rem] items-center">
        <div>
          {backHref && (
            <a
              href={backHref}
              aria-label="뒤로"
              className="grid size-11 place-items-center rounded-10 focus-visible:outline-2 focus-visible:outline-ring"
            >
              <img src={backIcon} alt="" className="h-3.5 w-auto" />
            </a>
          )}
        </div>
        <h1 className="px-4px text-center text-heading-m">{title}</h1>
        <div className="justify-self-end">{action}</div>
      </div>
    </header>
  )
}
