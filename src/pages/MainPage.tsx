import { BrandLogo, Button } from '@/components'

export function MainPage({ onSignOut }: { onSignOut: () => void }) {
  return (
    <main className="grid min-h-dvh place-content-center justify-items-center px-24px">
      <BrandLogo alt="" />
      <h1 className="text-heading-l">당보유</h1>
      <Button variant="outline" className="mt-24px" onClick={onSignOut}>로그아웃</Button>
    </main>
  )
}
