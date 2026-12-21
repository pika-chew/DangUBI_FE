import genericCar from '@/assets/customer/generic-car.webp'
import nfSonata from '@/assets/customer/nf-sonata.webp'
import { vehicleImages } from '@/utils/vehicleModels'

const images = new Map(Object.entries(vehicleImages).map(([name, image]) => [normalize(name), image]))
for (const alias of ['nf소나타', 'nf쏘나타', '소나타nf', '쏘나타nf']) images.set(alias, nfSonata)

function normalize(name: string) {
  return name.replace(/\s/g, '').toLowerCase()
}

type VehicleRenderProps = {
  model?: string
  className?: string
  preview?: boolean
  loading?: 'eager' | 'lazy'
}

export function VehicleRender({ model, className, preview, loading }: VehicleRenderProps) {
  const image = model && images.get(normalize(model))

  return (
    <figure className={className}>
      <img
        src={image || genericCar}
        alt=""
        loading={loading}
        className={preview ? 'h-auto max-h-full w-auto max-w-full object-contain' : 'aspect-[9/4] w-full object-contain object-right-bottom'}
      />
      {!image && <figcaption className="mt-4px text-right text-[10px] opacity-75">예시 이미지</figcaption>}
    </figure>
  )
}
