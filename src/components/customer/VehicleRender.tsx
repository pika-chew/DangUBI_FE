import avante from '@/assets/customer/avante.webp'
import genericCar from '@/assets/customer/generic-car.webp'
import genesis from '@/assets/customer/genesis.webp'
import nfSonata from '@/assets/customer/nf-sonata.webp'
import sonata from '@/assets/customer/sonata.webp'

const vehicleImages = new Map([
  ['아반떼', avante],
  ['소나타', sonata],
  ['쏘나타', sonata],
  ['nf소나타', nfSonata],
  ['nf쏘나타', nfSonata],
  ['소나타nf', nfSonata],
  ['쏘나타nf', nfSonata],
  ['제네시스', genesis],
])

type VehicleRenderProps = {
  model?: string
  className?: string
  loading?: 'eager' | 'lazy'
}

export function VehicleRender({ model, className, loading }: VehicleRenderProps) {
  const image = model && vehicleImages.get(model.replace(/\s/g, '').toLowerCase())

  return (
    <figure className={className}>
      <img src={image || genericCar} alt="" loading={loading} className="aspect-[9/4] w-full object-contain object-right-bottom" />
      {!image && <figcaption className="mt-4px text-right text-[10px] opacity-75">예시 이미지</figcaption>}
    </figure>
  )
}
