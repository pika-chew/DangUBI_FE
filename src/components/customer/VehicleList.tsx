import { Link } from 'react-router-dom'
import { CustomerFeedback } from '@/components/customer/CustomerFeedback'
import { VehicleCard } from '@/components/customer/VehicleCard'
import { Button } from '@/components/ui'
import { customerRoutes, vehicleLimit } from '@/constants'
import { useVehicles } from '@/hooks'

export function VehicleList() {
  const vehicles = useVehicles()
  if (vehicles.isPending) return <CustomerFeedback message="등록된 차량을 확인하고 있어요." />
  if (vehicles.isError) return <CustomerFeedback error={vehicles.error} message="차량을 불러오지 못했어요." onRetry={() => void vehicles.refetch()} />

  const atLimit = vehicles.data.length >= vehicleLimit

  return (
    <section className="grid gap-20px">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-8px">
          <h2 className="text-heading-l md:text-heading-m">차량 관리</h2>
          <Button variant="outline" size="sm" disabled={vehicles.isFetching} onClick={() => void vehicles.refetch()}>
            {vehicles.isFetching ? '새로고침 중' : '목록 새로고침'}
          </Button>
        </div>
        <p className="mt-8px text-caption text-muted-foreground">{vehicles.data.length} / {vehicleLimit}대 등록</p>
      </div>
      {vehicles.data.length ? (
        <ul className="grid gap-12px md:grid-cols-2 md:gap-5 xl:grid-cols-3" aria-label="등록된 차량">
          {vehicles.data.map((vehicle) => <li key={vehicle.vehicleId}><VehicleCard vehicle={vehicle} /></li>)}
        </ul>
      ) : <CustomerFeedback message="아직 등록한 차량이 없어요." />}
      {atLimit ? <Button disabled className="w-full md:w-56 md:justify-self-end">차량 등록 한도 도달</Button> : (
        <Button asChild variant="secondary" className="w-full md:w-56 md:justify-self-end"><Link to={customerRoutes.registerVehicle}>+ 차량 등록하기</Link></Button>
      )}
    </section>
  )
}
