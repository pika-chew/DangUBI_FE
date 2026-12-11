import * as TabsPrimitive from '@radix-ui/react-tabs'
import type { ComponentProps } from 'react'
import { cn } from '@/utils'

export const Tabs = TabsPrimitive.Root
export const TabsList = TabsPrimitive.List
export const TabsContent = TabsPrimitive.Content

export function TabsTrigger({ className, ...props }: ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      className={cn('min-w-0 text-body text-subtle-foreground focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-ring data-[state=active]:font-bold data-[state=active]:text-primary-strong', className)}
      {...props}
    />
  )
}
