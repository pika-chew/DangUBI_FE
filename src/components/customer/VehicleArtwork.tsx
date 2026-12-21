import car from '@/assets/customer/register-car.svg'
import plus from '@/assets/customer/register-plus.svg'
import road from '@/assets/customer/register-road.svg'
import { VehicleRender } from '@/components/customer/VehicleRender'
import { cn } from '@/utils'

export function VehicleArtwork({ model, className }: { model?: string; className?: string }) {
  return (
    <div aria-hidden="true" className={cn('relative h-[215px] overflow-hidden rounded-24 vehicle-stage', className)}>
      <img src={road} alt="" className="pointer-events-none absolute -right-[6.43%] top-[24%] opacity-20 max-w-none" />
      {model ? (
        <VehicleRender model={model} preview className="relative mx-auto flex h-full w-[90%] max-w-[400px] items-center justify-center py-4 md:max-w-[680px] md:py-6" />
      ) : (
        <div className="absolute top-1/2 left-1/2 -translate-y-1/2 grid size-[120px] -translate-x-1/2 place-items-center rounded-[38px] bg-card">
          <img className="light-icon" src={car} alt="" />
          <span className="absolute -top-8px -right-[23px] grid size-[33px] place-items-center rounded-10 bg-primary">
            <img className="primary-icon" src={plus} alt="" />
          </span>
        </div>
      )}
    </div>
  )
}
