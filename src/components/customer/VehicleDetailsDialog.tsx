import * as Dialog from '@radix-ui/react-dialog'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState, type SubmitEvent } from 'react'
import { completeVehicleDetails, CustomerApiError, type Vehicle } from '@/api'
import { VehicleFields, type FieldErrors } from '@/components/customer/VehicleFields'
import { Button } from '@/components/ui'
import { useCustomer, vehiclesKey } from '@/hooks/useCustomer'
import { customerErrorMessage, formatVehicleLabel } from '@/utils/customer'
import { vehicleRegistrationSchema, type VehicleRegistration } from '@/utils/vehicleRegistration'

function errorMessage(error: Error) {
  if (error instanceof CustomerApiError) {
    if (error.status === 409) return '이미 저장된 정보가 있어요. 목록을 새로고침해 확인해 주세요.'
    if (error.status === 404) return '연결된 차량을 찾을 수 없어요. 목록을 새로고침해 주세요.'
    if (error.status === 400) return '차종과 차량번호 형식을 확인해 주세요.'
  }
  return customerErrorMessage(error, '저장 결과를 확인하지 못했어요. 목록을 새로고침한 뒤 다시 시도해 주세요.')
}

export function VehicleDetailsDialog({ vehicle }: { vehicle: Vehicle }) {
  const { sessionId, accessToken } = useCustomer()
  const client = useQueryClient()
  const queryKey = vehiclesKey(sessionId)
  const [open, setOpen] = useState(false)
  const [errors, setErrors] = useState<FieldErrors>({})
  const save = useMutation({
    gcTime: 0,
    networkMode: 'always',
    mutationFn: (details: Partial<VehicleRegistration>) => completeVehicleDetails(accessToken, vehicle.vehicleId, details),
    onSuccess: async (_, details) => {
      await client.cancelQueries({ queryKey })
      setOpen(false)
      client.setQueryData<Vehicle[]>(queryKey, (vehicles) => vehicles?.map((item) =>
        item.vehicleId === vehicle.vehicleId ? { ...item, ...details } : item,
      ))
    },
  })
  const refreshRequired = save.error instanceof CustomerApiError && [404, 409].includes(save.error.status ?? 0)

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (save.isPending || refreshRequired) return
    const schema = vehicle.vehicleModel ? vehicleRegistrationSchema.pick({ plateNumber: true })
      : vehicle.plateNumber ? vehicleRegistrationSchema.pick({ vehicleModel: true }) : vehicleRegistrationSchema
    const result = schema.safeParse(Object.fromEntries(new FormData(event.currentTarget)))
    if (!result.success) {
      const fields = result.error.flatten().fieldErrors
      const vehicleModel = 'vehicleModel' in fields ? fields.vehicleModel?.[0] : undefined
      const plateNumber = 'plateNumber' in fields ? fields.plateNumber?.[0] : undefined
      setErrors({ vehicleModel, plateNumber })
      event.currentTarget.querySelector<HTMLElement>(vehicleModel ? '#vehicle-model' : '#plate-number')?.focus()
      return
    }
    save.mutate(result.data)
  }

  function changeOpen(next: boolean) {
    if (save.isPending) return
    if (!next && refreshRequired) void client.invalidateQueries({ queryKey })
    setErrors({})
    save.reset()
    setOpen(next)
  }

  return (
    <Dialog.Root open={open} onOpenChange={changeOpen}>
      <Dialog.Trigger asChild>
        <Button className="mx-4 mb-4" size="sm" variant="outline">
          {vehicle.vehicleModel ? '차량번호 입력' : vehicle.plateNumber ? '차종 입력' : '차량 정보 입력'}
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 grid max-h-[90dvh] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 gap-5 overflow-y-auto rounded-24 border border-border bg-card p-5 shadow-xl">
          <div className="grid gap-2">
            <Dialog.Title className="text-heading-m">차량 정보 입력</Dialog.Title>
            <p className="break-all text-caption text-muted-foreground">{formatVehicleLabel(vehicle)}</p>
            <Dialog.Description className="text-body">저장한 정보는 수정할 수 없어요. 입력 내용을 확인해 주세요.</Dialog.Description>
          </div>
          <form noValidate onSubmit={submit} className="grid gap-4">
            <VehicleFields
              vehicle={vehicle}
              disabled={save.isPending || refreshRequired}
              errors={errors}
              clearError={(field) => setErrors((current) => ({ ...current, [field]: undefined }))}
            />
            {save.error && <p role="alert" className="text-body text-destructive">{errorMessage(save.error)}</p>}
            {refreshRequired ? <Dialog.Close asChild><Button>목록 새로고침</Button></Dialog.Close> : (
              <div className="grid grid-cols-2 gap-2">
                <Dialog.Close asChild><Button variant="outline" disabled={save.isPending}>취소</Button></Dialog.Close>
                <Button type="submit" disabled={save.isPending}>{save.isPending ? '저장 중' : '저장하기'}</Button>
              </div>
            )}
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
