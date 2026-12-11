import { NavLink } from 'react-router-dom'
import analysisIcon from '@/assets/navigation/analysis.svg?no-inline'
import homeIcon from '@/assets/navigation/home.svg?no-inline'
import profileIcon from '@/assets/navigation/profile.svg?no-inline'
import vehiclesIcon from '@/assets/navigation/vehicles.svg?no-inline'
import { authRoutes, customerRoutes } from '@/constants'

const items = [
  { path: authRoutes.main, label: '홈', icon: homeIcon },
  { path: customerRoutes.analysis, label: '운전분석', icon: analysisIcon },
  { path: customerRoutes.vehicles, label: '내 차량', icon: vehiclesIcon },
  { path: customerRoutes.profile, label: '내 정보', icon: profileIcon },
] as const

export function BottomNavigation() {
  return (
    <nav
      aria-label="하단 메뉴"
      className="border-t border-border bg-card pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="mx-auto grid max-w-[22.5rem] grid-cols-4 pt-4px">
        {items.map(({ path, label, icon }) => (
          <li key={path}>
            <NavLink
              to={path}
              end
              className="group flex h-14 flex-col items-center justify-start gap-1 rounded-10 pt-1 text-[11px]/[1.4] font-medium text-subtle-foreground focus-visible:outline-2 focus-visible:outline-ring aria-[current=page]:font-bold aria-[current=page]:text-primary-strong"
            >
              <span className="grid h-[26px] w-12 place-items-center rounded-12 group-aria-[current=page]:bg-secondary">
                <span
                  aria-hidden="true"
                  className="size-[18px] bg-current mask-contain mask-center mask-no-repeat"
                  style={{ maskImage: `url(${icon})` }}
                />
              </span>
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
