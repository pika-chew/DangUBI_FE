import logo from '@/assets/dangubi-logo.png'
import { cn } from '@/utils'

type BrandLogoProps = {
  alt?: string
  className?: string
}

export function BrandLogo({ alt = '당보유', className }: BrandLogoProps) {
  return <img src={logo} alt={alt} width={1672} height={941} className={cn('h-auto w-[186px]', className)} />
}
