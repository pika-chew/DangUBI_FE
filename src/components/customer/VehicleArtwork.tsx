import car from '@/assets/customer/register-car.svg'
import plus from '@/assets/customer/register-plus.svg'
import road from '@/assets/customer/register-road.svg'

export function VehicleArtwork() {
  return (
    <div aria-hidden="true" className="relative h-[215px] overflow-hidden rounded-24 vehicle-stage">
      <img src={road} alt="" className="pointer-events-none absolute -right-[6.43%] top-[24%] opacity-20 max-w-none" />
      <div className="absolute top-[37px] left-1/2 grid size-[120px] -translate-x-1/2 place-items-center rounded-[38px] bg-card">
        <img className="light-icon" src={car} alt="" />
        <span className="absolute -top-8px -right-[23px] grid size-[33px] place-items-center rounded-10 bg-primary">
          <img className="primary-icon" src={plus} alt="" />
        </span>
      </div>
    </div>
  )
}
