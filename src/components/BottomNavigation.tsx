import { NavLink } from 'react-router-dom'
import analysisIcon from '@/assets/navigation/analysis.svg?no-inline'
import homeIcon from '@/assets/navigation/home.svg?no-inline'
import profileIcon from '@/assets/navigation/profile.svg?no-inline'
import vehiclesIcon from '@/assets/navigation/vehicles.svg?no-inline'
import { authRoutes, customerRoutes } from '@/constants'
import { BrandLogo } from '@/components/BrandLogo'
import { cn } from '@/utils'

const items = [
  { path: authRoutes.main, label: '홈', icon: homeIcon },
  { path: customerRoutes.analysis, label: '운전분석', icon: analysisIcon },
  { path: customerRoutes.vehicles, label: '내 차량', icon: vehiclesIcon },
  { path: customerRoutes.profile, label: '내 정보', icon: profileIcon },
] as const

export function BottomNavigation({ desktopOnly = false }: { desktopOnly?: boolean }) {
  return (
    <nav aria-label="주 메뉴" className={cn(
      'pointer-events-none sticky bottom-0 z-20 px-20px pb-[max(1rem,env(safe-area-inset-bottom))]',
      'md:pointer-events-auto md:top-0 md:order-first md:h-dvh md:w-24 md:shrink-0 md:self-start md:overflow-y-auto md:border-r md:border-border md:px-0 md:pt-10 md:pr-5 lg:w-52 lg:pr-7',
      desktopOnly && 'hidden md:block',
    )}>
      <div className="mb-10 hidden items-center justify-center text-heading-m md:flex lg:justify-start lg:text-heading-l">
        <BrandLogo alt="당보유" className="w-16 lg:w-20" /><span aria-hidden="true" className="hidden lg:inline">당보유</span>
      </div>
      <ul className="glass-dock pointer-events-auto mx-auto grid max-w-[278px] grid-cols-4 rounded-full p-[5px] md:grid-cols-1 md:gap-3 md:p-0">
        {items.map(({ path, label, icon }) => (
          <li key={path}>
            <NavLink
              to={path}
              end={path !== customerRoutes.vehicles}
              aria-label={label}
              title={label}
              className="flex h-[50px] items-center justify-center md:h-18 md:flex-col md:gap-1.5 md:rounded-2xl lg:h-14 lg:flex-row lg:justify-start lg:gap-3 lg:px-5 rounded-full text-foreground/85 transition-colors hover:bg-foreground/10 focus-visible:outline-2 focus-visible:outline-ring"
            >
              <span
                aria-hidden="true"
                className="size-6 bg-current mask-contain mask-center mask-no-repeat"
                style={{ maskImage: `url(${icon})` }}
              />
              <span className="hidden md:inline md:text-caption lg:text-body-strong">{label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
