import sonataEdge from '@/assets/customer/vehicles/sonata-edge.webp'
import avanteNew from '@/assets/customer/vehicles/avante-new.webp'
import grandeur from '@/assets/customer/vehicles/grandeur.webp'
import santafe from '@/assets/customer/vehicles/santafe.webp'
import tucson from '@/assets/customer/vehicles/tucson.webp'
import palisade from '@/assets/customer/vehicles/palisade.webp'
import venue from '@/assets/customer/vehicles/venue.webp'
import kona from '@/assets/customer/vehicles/kona.webp'
import casper from '@/assets/customer/vehicles/casper.webp'
import ioniq6N from '@/assets/customer/vehicles/ioniq6-n.webp'
import ioniq5N from '@/assets/customer/vehicles/ioniq5-n.webp'
import gv90 from '@/assets/customer/vehicles/gv90.webp'
import g90 from '@/assets/customer/vehicles/g90.webp'
import gv80 from '@/assets/customer/vehicles/gv80.webp'
import g80 from '@/assets/customer/vehicles/g80.webp'
import gv70 from '@/assets/customer/vehicles/gv70.webp'
import gv60 from '@/assets/customer/vehicles/gv60.webp'
import g70 from '@/assets/customer/vehicles/g70.webp'

export const vehicleImages = {
  '쏘나타 디 엣지': sonataEdge,
  '더 올 뉴 아반떼': avanteNew,
  '더 뉴 그랜저': grandeur,
  '더 뉴 싼타페': santafe,
  '더 올 뉴 투싼': tucson,
  '팰리세이드': palisade,
  '베뉴': venue,
  '코나': kona,
  '2027 캐스퍼': casper,
  '아이오닉 6 N': ioniq6N,
  '아이오닉 5 N': ioniq5N,
  'GV90': gv90,
  'G90': g90,
  'GV80': gv80,
  'G80': g80,
  'GV70': gv70,
  'GV60': gv60,
  'G70': g70,
} as const

export const vehicleModels = Object.keys(vehicleImages) as (keyof typeof vehicleImages)[]

export function formatVehicleModel(model: string) {
  return /^GV?\d{2}$/.test(model) && Object.hasOwn(vehicleImages, model) ? `제네시스 ${model}` : model
}
