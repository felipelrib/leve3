export interface Coupon {
  code: string
  description: string
  /** Discount in cents for an amount (in cents) already reduced by the promotion. */
  discountFor(amount: number): number
}

const COUPONS: readonly Coupon[] = [
  {
    code: 'DEZ',
    description: '10% de desconto',
    discountFor: (amount) => Math.round(amount / 10),
  },
]

export function findCoupon(code: string): Coupon {
  const coupon = COUPONS.find((candidate) => candidate.code === code)
  if (!coupon) {
    throw new Error(`Cupom inválido: ${code}`)
  }
  return coupon
}
