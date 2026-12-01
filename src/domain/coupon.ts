import { systemClock, type Clock } from './clock'

export interface Coupon {
  code: string
  description: string
  /** First instant at which the coupon is no longer accepted. */
  expiresAt?: Date
  /** Discount in cents for an amount (in cents) already reduced by the promotion. */
  discountFor(amount: number): number
}

export const MENOS20_MINIMUM = 10000
const MENOS20_DISCOUNT = 2000

const COUPONS: readonly Coupon[] = [
  {
    code: 'DEZ',
    description: '10% de desconto',
    discountFor: (amount) => Math.round(amount / 10),
  },
  {
    code: 'MENOS20',
    description: 'R$ 20,00 de desconto em compras a partir de R$ 100,00',
    discountFor: (amount) => (amount >= MENOS20_MINIMUM ? MENOS20_DISCOUNT : 0),
  },
  {
    code: 'VERAO',
    description: '15% de desconto (válido até 28/02/2026)',
    // Expired on 2026-03-01, midnight in Brasília time (UTC-3).
    expiresAt: new Date('2026-03-01T00:00:00-03:00'),
    discountFor: (amount) => Math.round((amount * 15) / 100),
  },
]

export class UnknownCouponError extends Error {
  constructor(code: string) {
    super(`Cupom inválido: ${code.trim()}`)
    this.name = 'UnknownCouponError'
  }
}

export class ExpiredCouponError extends Error {
  constructor(code: string) {
    super(`O cupom ${code} expirou.`)
    this.name = 'ExpiredCouponError'
  }
}

export function findCoupon(code: string, clock: Clock = systemClock): Coupon {
  const normalizedCode = code.trim().toUpperCase()
  const coupon = COUPONS.find((candidate) => candidate.code === normalizedCode)
  if (!coupon) {
    throw new UnknownCouponError(code)
  }
  if (coupon.expiresAt && clock.now() >= coupon.expiresAt) {
    throw new ExpiredCouponError(coupon.code)
  }
  return coupon
}
