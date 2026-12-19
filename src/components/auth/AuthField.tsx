import type { ComponentProps } from 'react'
import { Input } from '@/components/ui'
import { cn } from '@/utils'

type AuthFieldProps = ComponentProps<'input'> & {
  id: string
  label: string
  icon?: string
  hint?: string
}

export function AuthField({ id, label, icon, hint, className, ...props }: AuthFieldProps) {
  return (
    <div className="grid gap-8px">
      <label htmlFor={id} className="text-body-strong">{label}</label>
      <div className="relative">
        {icon && <img src={icon} alt="" className="light-icon pointer-events-none absolute start-16px top-1/2 max-h-4 max-w-4 -translate-y-1/2" />}
        <Input id={id} aria-describedby={hint ? `${id}-hint` : undefined} className={cn('h-[49px]', icon && 'ps-11', className)} {...props} />
      </div>
      {hint && <p id={`${id}-hint`} className="text-caption text-subtle-foreground">{hint}</p>}
    </div>
  )
}
