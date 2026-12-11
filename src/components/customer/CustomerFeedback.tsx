import { Button, Card } from '@/components/ui'
import { customerErrorMessage } from '@/utils/customer'

export function CustomerFeedback({ error, onRetry, message }: { error?: unknown; onRetry?: () => void; message: string }) {
  return (
    <Card className="items-start">
      <p role={error ? 'alert' : 'status'} className="text-body text-muted-foreground">
        {error ? customerErrorMessage(error, message) : message}
      </p>
      {onRetry && <Button variant="outline" size="sm" onClick={onRetry}>다시 시도</Button>}
    </Card>
  )
}
