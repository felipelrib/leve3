import type { CartLine } from './cart'

/** "Leve 3, pague 2": for every 3 units in the cart, one unit is free. */
export const UNITS_PER_FREE_UNIT = 3

export function promotionDiscount(lines: readonly CartLine[]): number {
  const units = lines.reduce((count, line) => count + line.quantity, 0)
  const freeUnits = Math.floor(units / UNITS_PER_FREE_UNIT)
  if (freeUnits === 0) {
    return 0
  }
  return freeUnits * Math.min(...lines.map((line) => line.product.price))
}
