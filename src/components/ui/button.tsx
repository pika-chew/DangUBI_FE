import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'
import { cn } from '@/utils'

const buttonVariants = cva(
  [
    'inline-flex shrink-0 items-center justify-center gap-8px rounded-full text-body-strong',
    'outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring',
    'focus-visible:ring-offset-2 focus-visible:ring-offset-background',
    'disabled:cursor-not-allowed disabled:bg-muted disabled:text-subtle-foreground disabled:hover:bg-muted disabled:hover:no-underline',
  ],
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary-strong',
        secondary: 'bg-primary text-primary-foreground hover:bg-primary-strong',
        outline: 'border border-border bg-white/6 text-foreground backdrop-blur-xl hover:bg-secondary',
        ghost: 'text-primary-strong hover:bg-secondary',
        link: 'text-primary-strong underline-offset-4 hover:underline',
      },
      size: {
        default: 'min-h-[52px] px-16px',
        sm: 'min-h-10 px-12px text-caption',
        icon: 'size-11 rounded-10',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
)

type ButtonProps = ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }

export function Button({ className, variant, size, type = 'button', asChild, ...props }: ButtonProps) {
  const Component = asChild ? Slot : 'button'

  return (
    <Component
      data-slot="button"
      type={asChild ? undefined : type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
}
