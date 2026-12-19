import { Link } from 'react-router-dom'
import scoreIcon from '@/assets/customer/first-score.svg'
import carIcon from '@/assets/customer/shortcut-car.svg'
import { VehicleArtwork } from '@/components/customer/VehicleArtwork'
import { Button } from '@/components/ui'
import { customerRoutes, vehicleLimit } from '@/constants'

export function FirstVehicle() {
  return (
    <section className="grid gap-24px md:grid-cols-2 md:items-center md:[&>div:first-child]:row-span-3">
      <VehicleArtwork />
      <div className="grid gap-12px text-center">
        <h2 className="text-heading-l">첫 차량을 등록해 주세요</h2>
        <p className="text-body text-muted-foreground">차량을 등록하면 안전운전 점수와 주행 이벤트를 확인할 수 있어요.</p>
      </div>
      <dl className="grid gap-12px">
        <div className="flex items-center gap-12px">
          <span className="grid size-[42px] shrink-0 place-items-center rounded-[13px] bg-secondary"><img className="light-icon" src={scoreIcon} alt="" /></span>
          <div><dt className="text-body-strong">운전 습관 확인</dt><dd className="text-caption text-muted-foreground">안전운전 점수와 차량별 운전 기록을 확인해요.</dd></div>
        </div>
        <div className="flex items-center gap-12px">
          <span className="grid size-[42px] shrink-0 place-items-center rounded-[13px] bg-secondary"><img className="light-icon" src={carIcon} alt="" /></span>
          <div><dt className="text-body-strong">최대 {vehicleLimit}대까지 등록</dt><dd className="text-caption text-muted-foreground">등록한 차량은 내 차량에서 확인할 수 있어요.</dd></div>
        </div>
      </dl>
      <Button asChild className="w-full"><Link to={customerRoutes.registerVehicle}>내 차량 등록하기</Link></Button>
    </section>
  )
}
