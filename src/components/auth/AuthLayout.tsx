import type { ReactNode } from 'react'
import { PageHeader } from '@/components/PageHeader'
import { cn } from '@/utils'

type AuthLayoutProps = {
  title: string
  onBack?: () => void
  step?: 1 | 2 | 3 | 4
  children: ReactNode
}

export function AuthLayout({ title, onBack, step, children }: AuthLayoutProps) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col md:my-12 md:min-h-0 md:max-w-lg md:rounded-30 md:border md:border-border md:bg-card md:p-6">
      <PageHeader title={title} onBack={onBack} />
      <main
        className="flex grow flex-col px-24px pb-[max(clamp(2rem,11dvh,5.75rem),env(safe-area-inset-bottom))]"
      >
        {step && (
          <div
            role="progressbar"
            aria-label="회원가입 진행"
            aria-valuemin={0}
            aria-valuemax={4}
            aria-valuenow={step}
            className="mb-40px mt-12px flex items-center gap-8px text-caption text-primary-strong"
          >
            {[1, 2, 3, 4].map((part) => (
              <span key={part} aria-hidden="true" className={cn('h-[5px] w-[25px] rounded-full', part <= step ? 'bg-primary' : 'bg-border')} />
            ))}
            <span aria-hidden="true">0{step} / 04</span>
          </div>
        )}
        {children}
      </main>
    </div>
  )
}
