import { OTPInput, OTPInputContext } from 'input-otp'
import { type ComponentProps, useContext } from 'react'
import { cn } from '@/utils'

export function InputOTP({ containerClassName, ...props }: ComponentProps<typeof OTPInput>) {
  return (
    <OTPInput
      data-slot="input-otp"
      containerClassName={cn('w-full has-disabled:opacity-50', containerClassName)}
      {...props}
    />
  )
}

type InputOTPSlotProps = {
  index: number
  invalid?: boolean
}

export function InputOTPSlot({ index, invalid }: InputOTPSlotProps) {
  const slot = useContext(OTPInputContext)?.slots[index]

  return (
    <div
      data-slot="input-otp-slot"
      data-active={slot?.isActive}
      data-invalid={invalid}
      className="relative grid h-[58px] min-w-0 place-items-center rounded-12 border border-input bg-card text-body-strong data-[active=true]:border-ring data-[invalid=true]:border-destructive data-[active=true]:data-[invalid=true]:border-destructive"
    >
      {slot?.char ?? (slot?.hasFakeCaret ? null : <span className="text-subtle-foreground">–</span>)}
      {slot?.hasFakeCaret && (
        <span className="pointer-events-none absolute inset-0 grid place-items-center">
          <span className="h-4 w-px bg-foreground motion-safe:animate-caret-blink" />
        </span>
      )}
    </div>
  )
}
