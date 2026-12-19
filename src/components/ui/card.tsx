import type { ComponentProps } from 'react'
import { cn } from '@/utils'

export function Card({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="card"
      className={cn('flex flex-col gap-12px rounded-24 border border-border bg-white/[0.055] shadow-[inset_0_1px_0_#ffffff09] backdrop-blur-xl p-16px text-card-foreground', className)}
      {...props}
    />
  )
}

export function CardHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="card-header" className={cn('grid gap-4px', className)} {...props} />
}

export function CardTitle({ className, ...props }: ComponentProps<'h2'>) {
  return <h2 data-slot="card-title" className={cn('text-heading-m', className)} {...props} />
}

export function CardDescription({ className, ...props }: ComponentProps<'p'>) {
  return <p data-slot="card-description" className={cn('text-body text-muted-foreground', className)} {...props} />
}

export function CardContent(props: ComponentProps<'div'>) {
  return <div data-slot="card-content" {...props} />
}
