import { useState, type SubmitEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CustomerFrame } from '@/components/customer/CustomerFrame'
import { VehicleArtwork } from '@/components/customer/VehicleArtwork'
import { Button, Input } from '@/components/ui'
import { customerRoutes, vehicleLimit } from '@/constants'
import { useVehicleRegistration } from '@/hooks'
import { customerErrorMessage } from '@/utils/customer'
import { vehicleModels, vehicleRegistrationSchema } from '@/utils/vehicleRegistration'

type FieldErrors = Partial<Record<'vehicleModel' | 'plateNumber', string>>

export function RegistrationPanel() {
  const navigate = useNavigate()
  const { register, atLimit } = useVehicleRegistration()
  const [vehicleModel, setVehicleModel] = useState('')
  const [plateNumber, setPlateNumber] = useState('')
  const [errors, setErrors] = useState<FieldErrors>({})

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (register.isPending || atLimit) return

    const result = vehicleRegistrationSchema.safeParse({ vehicleModel, plateNumber })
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
      <section className="flex grow flex-col gap-24px md:grid md:grow-0 md:grid-cols-2 md:items-center md:gap-8 pb-[max(2rem,env(safe-area-inset-bottom))]">
        <VehicleArtwork />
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
            <fieldset disabled={register.isPending} className="grid gap-16px">
              <div className="grid gap-8px">
                <label htmlFor="vehicle-model" className="text-body-strong">차종</label>
                <select
                  id="vehicle-model"
                  required
                  value={vehicleModel}
                  onChange={(event) => {
                    setVehicleModel(event.currentTarget.value)
                    setErrors((current) => ({ ...current, vehicleModel: undefined }))
                  }}
                  aria-invalid={Boolean(errors.vehicleModel)}
                  aria-describedby={errors.vehicleModel ? 'vehicle-model-error' : undefined}
                  className="h-12 w-full rounded-12 border border-input bg-card text-body focus-visible:outline-2 focus-visible:outline-ring aria-invalid:border-destructive"
                >
                  <option value="" disabled>차종을 선택해 주세요</option>
                  {vehicleModels.map((model) => <option key={model}>{model}</option>)}
                </select>
                {errors.vehicleModel && <p id="vehicle-model-error" role="alert" className="text-caption text-destructive">{errors.vehicleModel}</p>}
              </div>
              <div className="grid gap-8px">
                <label htmlFor="plate-number" className="text-body-strong">차량번호</label>
                <Input
                  id="plate-number"
                  required
                  autoComplete="off"
                  placeholder="예) 12가 3456"
                  value={plateNumber}
                  onChange={(event) => {
                    setPlateNumber(event.currentTarget.value)
                    setErrors((current) => ({ ...current, plateNumber: undefined }))
                  }}
                  aria-invalid={Boolean(errors.plateNumber)}
                  aria-describedby={errors.plateNumber ? 'plate-number-error' : undefined}
                />
                {errors.plateNumber && <p id="plate-number-error" role="alert" className="text-caption text-destructive">{errors.plateNumber}</p>}
              </div>
            </fieldset>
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
