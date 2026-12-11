import { REGEXP_ONLY_DIGITS } from 'input-otp'
import { InputOTP, InputOTPSlot } from '@/components/ui'

const codeLength = 6

type VerificationCodeInputProps = {
  id?: string
  value: string
  onChange: (value: string) => void
  disabled?: boolean
  invalid?: boolean
  describedBy?: string
}

export function VerificationCodeInput({
  id,
  value,
  onChange,
  disabled,
  invalid,
  describedBy,
}: VerificationCodeInputProps) {
  return (
    <InputOTP
      id={id}
      name="verification-code"
      value={value}
      onChange={onChange}
      maxLength={codeLength}
      pattern={REGEXP_ONLY_DIGITS}
      inputMode="numeric"
      autoComplete="one-time-code"
      aria-label="인증 코드 6자리"
      aria-describedby={describedBy}
      aria-invalid={invalid}
      disabled={disabled}
    >
      <div aria-hidden="true" className="grid w-full grid-cols-6 gap-1.5">
        {Array.from({ length: codeLength }, (_, index) => (
          <InputOTPSlot key={index} index={index} invalid={invalid} />
        ))}
      </div>
    </InputOTP>
  )
}
