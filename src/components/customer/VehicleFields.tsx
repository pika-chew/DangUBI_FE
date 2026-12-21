import type { Vehicle } from '@/api'
import { Input } from '@/components/ui'
import { formatVehicleModel, vehicleModels } from '@/utils/vehicleModels'
import type { VehicleRegistration } from '@/utils/vehicleRegistration'

export type FieldErrors = Partial<Record<keyof VehicleRegistration, string>>

type VehicleFieldsProps = {
  vehicle?: Vehicle
  onModelChange?: (model: string) => void
  disabled: boolean
  errors: FieldErrors
  clearError: (field: keyof VehicleRegistration) => void
}

export function VehicleFields({ vehicle, disabled, errors, clearError, onModelChange }: VehicleFieldsProps) {
  return (
    <fieldset disabled={disabled} className="grid gap-16px">
      {!vehicle?.vehicleModel && (
        <div className="grid gap-8px">
          <label htmlFor="vehicle-model" className="text-body-strong">차종</label>
          <select
            id="vehicle-model"
            required
            name="vehicleModel" defaultValue=""
            onChange={(event) => {
              onModelChange?.(event.currentTarget.value)
              clearError('vehicleModel')
            }}
            aria-invalid={Boolean(errors.vehicleModel)}
            aria-describedby={errors.vehicleModel ? 'vehicle-model-error' : undefined}
            className="h-12 w-full rounded-12 border border-input bg-card text-body focus-visible:outline-2 focus-visible:outline-ring aria-invalid:border-destructive"
          >
            <option value="" disabled>차종을 선택해 주세요</option>
            {vehicleModels.map((model) => <option key={model} value={model}>{formatVehicleModel(model)}</option>)}
          </select>
          {errors.vehicleModel && <p id="vehicle-model-error" role="alert" className="text-caption text-destructive">{errors.vehicleModel}</p>}
        </div>
      )}
      {!vehicle?.plateNumber && (
        <div className="grid gap-8px">
          <label htmlFor="plate-number" className="text-body-strong">차량번호</label>
          <Input
            id="plate-number"
            required
            autoComplete="off"
            placeholder="예) 12가 3456"
            name="plateNumber"
            onChange={() => clearError('plateNumber')}
            aria-invalid={Boolean(errors.plateNumber)}
            aria-describedby={errors.plateNumber ? 'plate-number-error' : undefined}
          />
          {errors.plateNumber && <p id="plate-number-error" role="alert" className="text-caption text-destructive">{errors.plateNumber}</p>}
        </div>
      )}
    </fieldset>
  )
}
