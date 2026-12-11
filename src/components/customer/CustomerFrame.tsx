import type { ReactNode } from 'react'
import { BottomNavigation, BrandLogo, PageHeader } from '@/components'

export function CustomerFrame({ children, title, onBack }: { children: ReactNode; title?: string; onBack?: () => void }) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col">
      {title ? <PageHeader title={title} onBack={onBack} /> : (
        <header className="px-24px pt-[max(1.5rem,env(safe-area-inset-top))]">
          <h1 className="flex items-center text-heading-l"><BrandLogo alt="" className="-ms-8px w-[90px]" />당보유</h1>
        </header>
      )}
      <main className="flex grow flex-col gap-20px px-24px pt-16px pb-24px">{children}</main>
      {!onBack && <div className="sticky bottom-0 z-20"><BottomNavigation /></div>}
    </div>
  )
}
