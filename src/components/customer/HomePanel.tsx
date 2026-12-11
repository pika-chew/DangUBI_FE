import { Link } from 'react-router-dom'
import carIcon from '@/assets/customer/shortcut-car.svg'
import gaugeIcon from '@/assets/customer/shortcut-score.svg'
import personIcon from '@/assets/customer/shortcut-profile.svg'
import { CustomerFeedback } from '@/components/customer/CustomerFeedback'
import { FirstVehicle } from '@/components/customer/FirstVehicle'
import { VehicleScorePanel } from '@/components/customer/VehicleScorePanel'
import { customerRoutes } from '@/constants'
import { useAccountProfile, useVehicles } from '@/hooks'

const shortcuts = [
  { path: customerRoutes.analysis, title: '운전분석', icon: gaugeIcon },
  { path: customerRoutes.vehicles, title: '내 차량', icon: carIcon },
  { path: customerRoutes.profile, title: '내 정보', icon: personIcon },
]

function HomeShortcuts() {
  return (
    <nav aria-label="바로가기" className="grid grid-cols-3 gap-8px">
      {shortcuts.map(({ path, title, icon }) => (
        <Link key={path} to={path} className="flex h-[76px] flex-col items-center justify-center gap-8px rounded-14 border border-border bg-card text-caption text-foreground hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring">
          <img src={icon} alt="" />{title}
        </Link>
      ))}
    </nav>
  )
}

export function HomePanel() {
  const vehicles = useVehicles()
  const profile = useAccountProfile()

  if (vehicles.isSuccess && !vehicles.data.length) return <FirstVehicle />

  return (
    <>
      <div className="grid gap-8px">
        <h2 className="break-all text-heading-l">{profile.data?.username ? `${profile.data.username}님, 안녕하세요` : '안녕하세요'}</h2>
        <p className="text-body text-muted-foreground">오늘도 안전운전 점수를 확인해 보세요.</p>
      </div>
      {vehicles.isPending && <CustomerFeedback message="등록된 차량을 확인하고 있어요." />}
      {vehicles.isError && <CustomerFeedback error={vehicles.error} message="차량을 불러오지 못했어요." onRetry={() => void vehicles.refetch()} />}
      {vehicles.isSuccess ? (
        <VehicleScorePanel vehicles={vehicles.data} linkToAnalysis><HomeShortcuts /></VehicleScorePanel>
      ) : <HomeShortcuts />}
    </>
  )
}
