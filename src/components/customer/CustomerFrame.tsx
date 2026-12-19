import type { ReactNode } from 'react'
import { BottomNavigation, BrandLogo, PageHeader } from '@/components'

export function CustomerFrame({ children, title, onBack }: { children: ReactNode; title?: string; onBack?: () => void }) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col md:max-w-[1440px] md:flex-row md:gap-8 md:px-6 lg:gap-12 lg:px-10 xl:gap-16">
      <div className="flex min-w-0 grow flex-col md:py-10">
        {title ? <PageHeader title={title} onBack={onBack} /> : (
          <header className="px-20px pt-[max(1.5rem,env(safe-area-inset-top))] md:sr-only">
            <h1 className="flex items-center text-heading-l"><BrandLogo alt="" className="-ms-8px w-[90px]" />당보유</h1>
          </header>
        )}
        <main className="flex grow flex-col gap-20px px-20px pt-12px pb-24px md:gap-7 md:px-0 md:pt-0">{children}</main>
      </div>
      <BottomNavigation desktopOnly={Boolean(onBack)} />
    </div>
  )
}
