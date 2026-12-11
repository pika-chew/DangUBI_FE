import type { ComponentProps } from 'react'
import { cn } from '@/utils'

export function Input({ className, ...props }: ComponentProps<'input'>) {
  return (
    <input
      data-slot="input"
      className={cn(
        'h-12 w-full min-w-0 rounded-12 border border-input bg-card px-12px text-body text-foreground',
        'outline-none transition-colors placeholder:text-subtle-foreground',
        'focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring',
        'disabled:cursor-not-allowed disabled:bg-muted aria-invalid:border-destructive aria-invalid:ring-destructive',
        className,
      )}
      {...props}
    />
  )
}
