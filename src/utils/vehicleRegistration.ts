import { z } from 'zod'

export const vehicleModels = ['아반떼', '소나타', '제네시스'] as const

export const vehicleRegistrationSchema = z.object({
  vehicleModel: z.enum(vehicleModels, { error: '차종을 선택해 주세요.' }),
  plateNumber: z.string().regex(/^[0-9]{2,3}[가-힣] [0-9]{4}$/, '차량번호를 12가 3456 또는 123가 4567 형식으로 입력해 주세요.'),
})

export type VehicleRegistration = z.infer<typeof vehicleRegistrationSchema>

const registrationAttemptSchema = vehicleRegistrationSchema.extend({ key: z.uuid() })

export function registrationStorageKey(sessionId: string) {
  return `dangubi.vehicle-registration.${sessionId}`
}

export function readRegistrationAttempt(value: string | null) {
  if (!value) return null
  try {
    const result = registrationAttemptSchema.safeParse(JSON.parse(value))
    return result.success ? result.data : null
  } catch {
    return null
  }
}
