import { useEffect, useRef, useState } from 'react'
import loginLogo from '@/assets/auth/login-logo.webp'
import './LoginLogo.css'

type OrientationAPI = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<'granted' | 'denied'>
}

type MotionAccess = 'automatic' | 'prompt' | 'requesting' | 'granted' | 'denied'

function clampTilt(value: number) {
  return Math.max(-1, Math.min(1, value))
}

export function LoginLogo() {
  const surface = useRef<HTMLDivElement>(null)
  const orientation = window.DeviceOrientationEvent as OrientationAPI | undefined
  const [motionAccess, setMotionAccess] = useState<MotionAccess>(() =>
    window.isSecureContext && orientation?.requestPermission ? 'prompt' : 'automatic',
  )
  const canReadTilt = motionAccess === 'automatic' || motionAccess === 'granted'

  useEffect(() => {
    const element = surface.current
    if (!element) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let restingAngle: { beta: number; gamma: number; screenAngle: number } | undefined
    let hasPointer = false
    let frame = 0
    let x = 0
    let y = 0

    function moveLight(horizontal: number, vertical: number) {
      x = clampTilt(horizontal)
      y = clampTilt(vertical)
      if (frame) return
      frame = window.requestAnimationFrame(() => {
        frame = 0
        element?.style.setProperty('--logo-opacity', hasPointer || x !== 0 || y !== 0 ? '1' : '0')
        element?.style.setProperty('--logo-light-x', `${x * 42}%`)
        element?.style.setProperty('--logo-light-y', `${y * 28}%`)
        element?.style.setProperty('--logo-tilt-x', `${y * -5}deg`)
        element?.style.setProperty('--logo-tilt-y', `${x * 7}deg`)
      })
    }

    function onTilt({ beta, gamma }: DeviceOrientationEvent) {
      if (hasPointer || beta === null || gamma === null || !Number.isFinite(beta) || !Number.isFinite(gamma)) return

      const screenAngle = window.screen.orientation?.angle ?? window.orientation ?? 0
      // Measure from the angle at which the user first held the phone.
      if (!restingAngle || restingAngle.screenAngle !== screenAngle) {
        restingAngle = { beta, gamma, screenAngle }
      }
      const pitch = (((beta - restingAngle.beta + 540) % 360) - 180) / 25
      const roll = (gamma - restingAngle.gamma) / 25
      // Ignore sensor noise within two degrees of the resting position.
      if (Math.hypot(pitch, roll) < 2 / 25) {
        moveLight(0, 0)
        return
      }
      const rotation = (screenAngle * Math.PI) / 180
      moveLight(roll * Math.cos(rotation) + pitch * Math.sin(rotation), pitch * Math.cos(rotation) - roll * Math.sin(rotation))
    }

    function onPointerMove(event: PointerEvent) {
      if (event.pointerType === 'touch' || !element) return
      const bounds = element.getBoundingClientRect()
      if (!bounds.width || !bounds.height) return
      hasPointer = true
      moveLight(2 * (event.clientX - bounds.left) / bounds.width - 1, 2 * (event.clientY - bounds.top) / bounds.height - 1)
    }

    function onPointerLeave(event: PointerEvent) {
      if (event.pointerType === 'touch') return
      hasPointer = false
      moveLight(0, 0)
    }

    function stop() {
      window.removeEventListener('deviceorientation', onTilt)
      element?.removeEventListener('pointerenter', onPointerMove)
      element?.removeEventListener('pointermove', onPointerMove)
      element?.removeEventListener('pointerleave', onPointerLeave)
      window.cancelAnimationFrame(frame)
      frame = 0
      restingAngle = undefined
      hasPointer = false
      element?.removeAttribute('style')
    }

    function syncListeners() {
      stop()
      if (reducedMotion.matches || document.hidden) return
      if (canReadTilt && window.isSecureContext && orientation) window.addEventListener('deviceorientation', onTilt)
      element?.addEventListener('pointerenter', onPointerMove)
      element?.addEventListener('pointermove', onPointerMove)
      element?.addEventListener('pointerleave', onPointerLeave)
    }

    syncListeners()
    reducedMotion.addEventListener('change', syncListeners)
    document.addEventListener('visibilitychange', syncListeners)
    return () => {
      stop()
      reducedMotion.removeEventListener('change', syncListeners)
      document.removeEventListener('visibilitychange', syncListeners)
    }
  }, [canReadTilt, orientation])

  async function requestMotionAccess() {
    setMotionAccess('requesting')
    try {
      const permission = await orientation?.requestPermission?.()
      setMotionAccess(permission === 'granted' ? 'granted' : 'denied')
    } catch {
      setMotionAccess('denied')
    }
  }

  return (
    <div className="grid justify-items-center">
      <div ref={surface} className="login-logo relative w-full max-w-[350px]">
        <div className="login-logo__surface relative isolate">
          <img src={loginLogo} alt="" width={1774} height={887} fetchPriority="high" className="block h-auto w-full" />
          <span
            aria-hidden="true"
            className="login-logo__reflection pointer-events-none absolute inset-0"
            style={{ maskImage: `url(${loginLogo})`, WebkitMaskImage: `url(${loginLogo})` }}
          />
        </div>
      </div>
      {(motionAccess === 'prompt' || motionAccess === 'requesting') && (
        <button
          type="button"
          onClick={requestMotionAccess}
          disabled={motionAccess === 'requesting'}
          className="rounded-full border border-white/25 px-12px py-4px text-caption text-white/85 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-60 motion-reduce:hidden"
        >
          기울기 효과 켜기
        </button>
      )}
      {motionAccess === 'denied' && (
        <span role="status" className="py-4px text-caption text-white/75 motion-reduce:hidden">기울기 효과 권한이 꺼져 있어요.</span>
      )}
    </div>
  )
}
