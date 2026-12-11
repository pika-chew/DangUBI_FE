import { Link, useNavigate } from 'react-router-dom'
import { CustomerFrame } from '@/components/customer/CustomerFrame'
import { VehicleArtwork } from '@/components/customer/VehicleArtwork'
import { VehicleCard } from '@/components/customer/VehicleCard'
import { Button } from '@/components/ui'
import { customerRoutes, vehicleLimit } from '@/constants'
import { useVehicleRegistration } from '@/hooks'
import { customerErrorMessage } from '@/utils/customer'

export function RegistrationPanel() {
  const navigate = useNavigate()
  const { attempt, register, status, linkedVehicle, atLimit, refresh, clear } = useVehicleRegistration()
  const result = status.data
  const isAccepted = Boolean(attempt?.requestId)
  const failed = result?.status === 'LINK_FAILED'
  const completed = result?.status === 'PROCESSED'
  const canSubmit = !isAccepted || failed

  function goToVehicles() {
    if (failed || linkedVehicle) clear()
    void navigate(customerRoutes.vehicles)
  }

  return (
    <CustomerFrame title="차량 등록" onBack={goToVehicles}>
      <section className="flex grow flex-col gap-24px pb-[max(2rem,env(safe-area-inset-bottom))]">
        <VehicleArtwork />
        <div className="grid gap-12px text-center" role="status">
          <h2 className="text-heading-l">
            {completed ? '차량 등록이 완료됐어요' : failed ? '차량을 등록하지 못했어요' : isAccepted ? '등록 요청을 접수했어요' : '차량을 등록해 주세요'}
          </h2>
          {failed ? (
            <p className="text-body text-muted-foreground">
              {result.reason === 'VEHICLE_LIMIT_EXCEEDED' ? `차량은 최대 ${vehicleLimit}대까지 등록할 수 있어요.` : '현재 등록할 수 있는 차량이 없어요. 잠시 후 다시 시도해 주세요.'}
            </p>
          ) : completed ? (
            linkedVehicle ? <VehicleCard vehicle={linkedVehicle} /> : (
              <div className="grid gap-4px">
                <p className="break-all text-body-strong">{result.vehicleId}</p>
                <p className="text-body text-muted-foreground">등록 일시를 확인하고 있어요.</p>
              </div>
            )
          ) : (
            <p className="text-body text-muted-foreground">
              {isAccepted ? '연결된 차량은 등록 결과가 반영되면 내 차량에서도 볼 수 있어요.' : '등록한 차량은 내 차량에서 확인할 수 있어요.'}
            </p>
          )}
        </div>

        {register.isError && <p role="alert" className="text-body text-destructive">{customerErrorMessage(register.error, '등록 요청 결과를 확인하지 못했어요. 같은 요청을 다시 보낼 수 있어요.')}</p>}
        {status.isError && <p role="alert" className="text-body text-destructive">{customerErrorMessage(status.error, '등록 결과를 확인하지 못했어요. 잠시 후 상태를 다시 확인해 주세요.')}</p>}

        <div className="mt-auto grid gap-8px">
          {canSubmit ? (
            <>
              <Button onClick={() => register.mutate({ retryFailed: failed })} disabled={register.isPending || atLimit || (failed && result.reason === 'VEHICLE_LIMIT_EXCEEDED')}>
                {register.isPending ? '등록 요청 중' : failed || register.isError ? '다시 등록하기' : '등록하기'}
              </Button>
              {atLimit && <p className="text-center text-caption text-muted-foreground">차량은 최대 {vehicleLimit}대까지 등록할 수 있어요.</p>}
            </>
          ) : !linkedVehicle && (
            <Button onClick={refresh} disabled={status.isFetching}>{status.isFetching ? '상태 확인 중' : '등록 상태 확인'}</Button>
          )}
          {isAccepted && (
            <Button asChild variant={linkedVehicle ? 'default' : 'link'}>
              <Link to={customerRoutes.vehicles} onClick={failed || linkedVehicle ? clear : undefined}>내 차량 보기</Link>
            </Button>
          )}
        </div>
      </section>
    </CustomerFrame>
  )
}
