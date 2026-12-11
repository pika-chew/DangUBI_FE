import { Link } from 'react-router-dom'
import avatarIcon from '@/assets/customer/profile-avatar.svg'
import carIcon from '@/assets/customer/profile-car.svg'
import chevron from '@/assets/customer/chevron.svg'
import lockIcon from '@/assets/customer/profile-lock.svg'
import { CustomerFeedback } from '@/components/customer/CustomerFeedback'
import { Button, Card } from '@/components/ui'
import { authRoutes, customerRoutes } from '@/constants'
import { useAccountProfile, useCustomer, useVehicles } from '@/hooks'

const accountLinks = [
  { path: authRoutes.resetPassword, title: '비밀번호 재설정', icon: lockIcon },
  { path: customerRoutes.vehicles, title: '차량 관리', icon: carIcon },
]

export function ProfilePanel() {
  const profile = useAccountProfile()
  const vehicles = useVehicles()
  const { signOut } = useCustomer()

  return (
    <>
      <Card className="min-h-[104px] flex-row items-center gap-16px">
        <span className="grid size-14 shrink-0 place-items-center rounded-16 bg-secondary"><img src={avatarIcon} alt="" /></span>
        <div className="min-w-0">
          <h2 className="break-all text-heading-m">{profile.data?.username ?? '내 계정'}</h2>
          {profile.data?.email && <p className="mt-4px break-all text-body text-muted-foreground">{profile.data.email}</p>}
          {profile.isPending && <p role="status" className="mt-4px text-caption text-muted-foreground">계정 정보를 확인하고 있어요.</p>}
        </div>
      </Card>
      {profile.isError && <CustomerFeedback error={profile.error} message="계정 정보를 불러오지 못했어요." onRetry={() => void profile.refetch()} />}
      <Card className="divide-y divide-border gap-0 px-12px py-0">
        {accountLinks.map(({ path, title, icon }) => (
          <Link key={path} to={path} className="flex min-h-[54px] items-center gap-12px rounded-10 px-4px text-body hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring">
            <span className="grid size-5 shrink-0 place-items-center"><img src={icon} alt="" /></span>
            <span className="grow">{title}</span>
            {path === customerRoutes.vehicles && vehicles.isSuccess && <span className="text-caption text-muted-foreground">{vehicles.data.length}대 등록</span>}
            <img src={chevron} alt="" />
          </Link>
        ))}
      </Card>
      <Button variant="outline" onClick={signOut}>로그아웃</Button>
    </>
  )
}
