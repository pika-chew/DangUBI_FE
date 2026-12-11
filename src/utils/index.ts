import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

const merge = extendTailwindMerge({
  extend: {
    theme: {
      text: ['display', 'heading-l', 'heading-m', 'body', 'body-strong', 'caption'],
      spacing: ['4px', '8px', '12px', '16px', '20px', '24px', '32px', '40px'],
      radius: ['10', '12', '14', '16', '18', '20', '24', '30'],
    },
  },
})

export function cn(...values: ClassValue[]) {
  return merge(clsx(values))
}

export { authErrorMessage, isVerificationCode } from '@/utils/auth'
