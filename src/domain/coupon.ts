export interface Coupon {
  code: string
  description: string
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
]

export class UnknownCouponError extends Error {
  constructor(code: string) {
    super(`Cupom inválido: ${code.trim()}`)
    this.name = 'UnknownCouponError'
  }
}

export function findCoupon(code: string): Coupon {
  const normalizedCode = code.trim().toUpperCase()
  const coupon = COUPONS.find((candidate) => candidate.code === normalizedCode)
  if (!coupon) {
    throw new UnknownCouponError(code)
  }
  return coupon
}
