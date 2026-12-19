import type { ReactNode } from 'react'
import backIcon from '@/assets/navigation/back.svg'

type PageHeaderProps = {
  title: string
  backHref?: string
  onBack?: () => void
  action?: ReactNode
}

const backClassName = 'grid size-11 place-items-center rounded-full border border-border bg-white/5 backdrop-blur-xl focus-visible:outline-2 focus-visible:outline-ring'

export function PageHeader({ title, backHref, onBack, action }: PageHeaderProps) {
  const icon = <img src={backIcon} alt="" className="light-icon h-3.5 w-auto" />

  return (
    <header className="md:mb-6 md:px-0 pt-[env(safe-area-inset-top)] pr-[max(var(--spacing-16px),env(safe-area-inset-right))] pl-[max(var(--spacing-16px),env(safe-area-inset-left))]">
      <div className="grid min-h-14 md:flex md:gap-3 md:[&>div:empty]:hidden grid-cols-[2.75rem_minmax(0,1fr)_2.75rem] items-center">
        <div>
          {onBack ? (
            <button type="button" onClick={onBack} aria-label="뒤로" className={backClassName}>
              {icon}
            </button>
          ) : backHref && (
            <a href={backHref} aria-label="뒤로" className={backClassName}>{icon}</a>
          )}
        </div>
        <h1 className="px-4px text-center text-heading-m md:px-0 md:text-heading-l">{title}</h1>
        <div className="justify-self-end">{action}</div>
      </div>
    </header>
  )
}
