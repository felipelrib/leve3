import type { CartLine } from './cart'

/** "Leve 3, pague 2": for every 3 units in the cart, one unit is free. */
export const UNITS_PER_FREE_UNIT = 3

/**
 * Amount discounted by the promotion: the free units are always the cheapest
 * units in the cart, taken across products from the lowest price upwards.
 */
export function promotionDiscount(lines: readonly CartLine[]): number {
  const units = lines.reduce((count, line) => count + line.quantity, 0)
  let freeUnits = Math.floor(units / UNITS_PER_FREE_UNIT)
  let discount = 0
  const cheapestFirst = [...lines].sort((a, b) => a.product.price - b.product.price)
  for (const line of cheapestFirst) {
    const freeFromLine = Math.min(freeUnits, line.quantity)
    discount += freeFromLine * line.product.price
    freeUnits -= freeFromLine
  }
  return discount
}
