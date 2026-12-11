import type { Vehicle } from '@/api'
import carIcon from '@/assets/customer/vehicle-list-car.svg'
import { Card } from '@/components/ui'
import { formatLinkedAt } from '@/utils/customer'

export function VehicleCard({ vehicle }: { vehicle: Vehicle }) {
  return (
    <Card className="min-h-[104px] flex-row items-center gap-16px px-12px">
      <span className="grid size-[54px] shrink-0 place-items-center rounded-16 bg-secondary"><img src={carIcon} alt="" /></span>
      <div className="min-w-0">
        <p className="break-all text-body-strong">{vehicle.vehicleId}</p>
        <p className="mt-8px text-caption text-subtle-foreground">등록 일시 <time dateTime={vehicle.linkedAt}>{formatLinkedAt(vehicle.linkedAt)}</time></p>
      </div>
    </Card>
  )
}
