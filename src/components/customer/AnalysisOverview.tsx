import { CustomerFeedback } from '@/components/customer/CustomerFeedback'
import { FirstVehicle } from '@/components/customer/FirstVehicle'
import { VehicleScorePanel } from '@/components/customer/VehicleScorePanel'
import { useVehicles } from '@/hooks'

export function AnalysisOverview() {
  const vehicles = useVehicles()

  if (vehicles.isPending) return <CustomerFeedback message="등록된 차량을 확인하고 있어요." />
  if (vehicles.isError) return <CustomerFeedback error={vehicles.error} message="차량을 불러오지 못했어요." onRetry={() => void vehicles.refetch()} />
  if (!vehicles.data.length) return <FirstVehicle />

  return <VehicleScorePanel vehicles={vehicles.data} />
}
