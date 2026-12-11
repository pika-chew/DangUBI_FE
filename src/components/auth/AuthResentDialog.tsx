import * as Dialog from '@radix-ui/react-dialog'
import { Button } from '@/components/ui'

type AuthResentDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AuthResentDialog({ open, onOpenChange }: AuthResentDialogProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-foreground/40" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 grid w-[calc(100%_-_3rem)] max-w-[318px] -translate-x-1/2 -translate-y-1/2 gap-16px rounded-20 border border-border bg-card px-16px py-24px text-center">
          <Dialog.Title className="text-heading-m">인증 코드를 다시 보냈어요</Dialog.Title>
          <Dialog.Description className="text-body text-muted-foreground">이메일에서 최신 코드를 확인해 주세요.</Dialog.Description>
          <Dialog.Close asChild><Button className="mt-8px min-h-[46px]">확인</Button></Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
