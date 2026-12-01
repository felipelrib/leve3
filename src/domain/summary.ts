import type { Cart } from './cart'
import { formatBRL } from './money'
import { isValidCep, shippingCost } from './shipping'

export interface OrderSummary {
  subtotal: number
  promotionDiscount: number
  couponDiscount: number
  /** Null while no valid CEP is known. */
  shipping: number | null
  total: number
}

export function summarize(cart: Cart, cep = ''): OrderSummary {
  const subtotal = cart.subtotal()
  const promotionDiscount = cart.promotionDiscount()
  const couponDiscount = cart.couponDiscount()
  const amountAfterDiscounts = subtotal - promotionDiscount - couponDiscount
  const shipping = isValidCep(cep) ? shippingCost(cep, amountAfterDiscounts) : null
  return {
    subtotal,
    promotionDiscount,
    couponDiscount,
    shipping,
    total: amountAfterDiscounts + (shipping ?? 0),
  }
}

export type FormattedSummary = Record<keyof OrderSummary, string>

export function formatSummary(summary: OrderSummary): FormattedSummary {
  return {
    subtotal: formatBRL(summary.subtotal),
    promotionDiscount: formatBRL(-summary.promotionDiscount),
    couponDiscount: formatBRL(-summary.couponDiscount),
    shipping: formatShipping(summary.shipping),
    total: formatBRL(summary.total),
  }
}

function formatShipping(shipping: number | null): string {
  if (shipping === null) {
    return 'Informe o CEP'
  }
  return shipping === 0 ? 'Grátis' : formatBRL(shipping)
}
