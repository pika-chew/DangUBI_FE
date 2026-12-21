import { formatVehicleModel } from '@/utils/vehicleModels'
import type { Vehicle } from '@/api'
import { VehicleDetailsDialog } from '@/components/customer/VehicleDetailsDialog'
import { VehicleRender } from '@/components/customer/VehicleRender'
import { Card } from '@/components/ui'
import { formatLinkedAt, formatPlateNumber } from '@/utils/customer'

export function VehicleCard({ vehicle }: { vehicle: Vehicle }) {
  const { vehicleId, linkedAt, vehicleModel, plateNumber } = vehicle
  const plate = plateNumber ? formatPlateNumber(plateNumber) : undefined

  return (
    <Card className="h-full gap-0 overflow-hidden p-0">
      <div className="grid grow content-between gap-12px vehicle-stage px-16px py-16px">
        <div className="min-w-0">
          <h3 className="break-all text-heading-m">{vehicleModel ? formatVehicleModel(vehicleModel) : plate ?? vehicleId}</h3>
          {vehicleModel && <p className="mt-4px break-all text-body text-muted-foreground">{plate ?? vehicleId}</p>}
        </div>
        <VehicleRender model={vehicleModel} loading="lazy" className="w-full max-w-[324px] justify-self-end" />
      </div>
      <p className="px-16px py-12px text-caption text-muted-foreground">등록 일시 <time dateTime={linkedAt}>{formatLinkedAt(linkedAt)}</time></p>
      {(!vehicleModel || !plateNumber) && <VehicleDetailsDialog vehicle={vehicle} />}
    </Card>
  )
}
