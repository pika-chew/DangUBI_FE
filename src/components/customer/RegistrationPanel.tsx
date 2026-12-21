import { useState, type SubmitEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CustomerFrame } from '@/components/customer/CustomerFrame'
import { VehicleArtwork } from '@/components/customer/VehicleArtwork'
import { VehicleFields, type FieldErrors } from '@/components/customer/VehicleFields'
import { Button } from '@/components/ui'
import { customerRoutes, vehicleLimit } from '@/constants'
import { useVehicleRegistration } from '@/hooks'
import { customerErrorMessage } from '@/utils/customer'
import { vehicleRegistrationSchema } from '@/utils/vehicleRegistration'

export function RegistrationPanel() {
  const navigate = useNavigate()
  const { register, atLimit } = useVehicleRegistration()
  const [model, setModel] = useState<string>()
  const [errors, setErrors] = useState<FieldErrors>({})

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (register.isPending || atLimit) return

    const result = vehicleRegistrationSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)))
    if (!result.success) {
      const { vehicleModel, plateNumber } = result.error.flatten().fieldErrors
      setErrors({ vehicleModel: vehicleModel?.[0], plateNumber: plateNumber?.[0] })
      event.currentTarget.querySelector<HTMLElement>(vehicleModel ? '#vehicle-model' : '#plate-number')?.focus()
      return
    }

    setErrors({})
    register.mutate(result.data)
  }

  return (
    <CustomerFrame title="차량 등록" onBack={() => void navigate(customerRoutes.vehicles)}>
      <section className="flex grow flex-col gap-24px md:mx-auto md:w-full md:max-w-[800px] md:grow-0 md:gap-8 pb-[max(2rem,env(safe-area-inset-bottom))]">
        <VehicleArtwork model={model} className="md:h-[clamp(280px,40dvh,400px)]" />
        {register.isSuccess ? (
          <div className="flex flex-col gap-6">
            <div className="grid gap-8px text-center" role="status">
              <h2 className="text-heading-l">등록 요청을 접수했어요</h2>
              <p className="text-body text-muted-foreground">차량 연결이 반영되면 내 차량 목록에서 확인할 수 있어요.</p>
            </div>
            <Button asChild className="mt-auto"><Link to={customerRoutes.vehicles}>내 차량 보기</Link></Button>
          </div>
        ) : (
          <form noValidate onSubmit={submit} className="flex grow flex-col gap-16px">
            <VehicleFields
              onModelChange={setModel}
              disabled={register.isPending}
              errors={errors}
              clearError={(field) => setErrors((current) => ({ ...current, [field]: undefined }))}
            />
            {register.isError && (
              <p role="alert" className="text-body text-destructive">
                {customerErrorMessage(register.error, '등록 요청을 접수했는지 확인하지 못했어요. 입력한 정보로 다시 시도할 수 있어요.')}
              </p>
            )}
            <div className="mt-auto grid gap-8px">
              <Button type="submit" disabled={register.isPending || atLimit}>
                {register.isPending ? '등록 요청 중' : register.isError ? '다시 등록하기' : '등록하기'}
              </Button>
              {atLimit && <p role="status" className="text-center text-caption text-muted-foreground">차량은 최대 {vehicleLimit}대까지 등록할 수 있어요.</p>}
            </div>
          </form>
        )}
      </section>
    </CustomerFrame>
  )
}
