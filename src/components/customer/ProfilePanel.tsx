import { useState } from 'react'
import { Link } from 'react-router-dom'
import avatarIcon from '@/assets/customer/profile-avatar.svg'
import carIcon from '@/assets/customer/profile-car.svg'
import chevron from '@/assets/customer/chevron.svg'
import lockIcon from '@/assets/customer/profile-lock.svg'
import { CustomerFeedback } from '@/components/customer/CustomerFeedback'
import { Button, Card } from '@/components/ui'
import { authRoutes, customerRoutes } from '@/constants'
import { useAccountProfile, useCustomer, useVehicles } from '@/hooks'
import { saveTheme, type Theme } from '@/utils/theme'

function ThemePicker() {
  const [theme, setTheme] = useState<Theme>(() => document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')
  const [saved, setSaved] = useState(true)

  return (
    <Card>
      <fieldset className="min-w-0">
        <legend className="mb-12px text-body-strong">화면 모드</legend>
        <div className="grid grid-cols-2 gap-1 rounded-full border border-border bg-background/60 p-1">
          {(['dark', 'light'] as const).map((mode) => (
            <label key={mode} className="cursor-pointer">
              <input type="radio" name="theme" value={mode} checked={mode === theme} className="peer sr-only"
                onChange={() => {
                  setTheme(mode)
                  setSaved(saveTheme(mode))
                }}
              />
              <span className="flex min-h-11 items-center justify-center gap-2 rounded-full text-body text-muted-foreground peer-checked:bg-primary peer-checked:font-bold peer-checked:text-primary-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-ring">
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  {mode === 'dark' ? <path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z" /> : (
                    <>
                      <circle cx="12" cy="12" r="4" />
                      <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
                    </>
                  )}
                </svg>
                {mode === 'dark' ? '다크 모드' : '화이트 모드'}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      {!saved && <p role="status" className="text-caption text-destructive">브라우저에 설정을 저장하지 못했어요. 새로고침하면 이전 설정으로 돌아갑니다.</p>}
    </Card>
  )
}

const accountLinks = [
  { path: authRoutes.resetPassword, title: '비밀번호 재설정', icon: lockIcon },
  { path: customerRoutes.vehicles, title: '차량 관리', icon: carIcon },
]

export function ProfilePanel() {
  const profile = useAccountProfile()
  const vehicles = useVehicles()
  const { signOut } = useCustomer()

  return (
    <div className="grid gap-5 md:grid-cols-2 md:items-start">
      <Card className="min-h-[104px] flex-row items-center gap-16px">
        <span className="grid size-14 shrink-0 place-items-center rounded-16 bg-secondary"><img className="light-icon" src={avatarIcon} alt="" /></span>
        <div className="min-w-0">
          <h2 className="break-all text-heading-m">{profile.data?.username ?? '내 계정'}</h2>
          {profile.data?.email && <p className="mt-4px break-all text-body text-muted-foreground">{profile.data.email}</p>}
          {profile.isPending && <p role="status" className="mt-4px text-caption text-muted-foreground">계정 정보를 확인하고 있어요.</p>}
        </div>
      </Card>
      {profile.isError && <CustomerFeedback error={profile.error} message="계정 정보를 불러오지 못했어요." onRetry={() => void profile.refetch()} />}
      <div className="md:col-start-2 md:row-start-1 md:row-span-3"><ThemePicker /></div>
      <Card className="divide-y divide-border gap-0 px-12px py-0">
        {accountLinks.map(({ path, title, icon }) => (
          <Link key={path} to={path} className="flex min-h-[54px] items-center gap-12px rounded-10 px-4px text-body hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring">
            <span className="grid size-5 shrink-0 place-items-center"><img className="light-icon" src={icon} alt="" /></span>
            <span className="grow">{title}</span>
            {path === customerRoutes.vehicles && vehicles.isSuccess && <span className="text-caption text-muted-foreground">{vehicles.data.length}대 등록</span>}
            <img className="light-icon" src={chevron} alt="" />
          </Link>
        ))}
      </Card>
      <Button variant="outline" onClick={signOut}>로그아웃</Button>
    </div>
  )
}
