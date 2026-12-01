const CEP_PATTERN = /^(\d{5})-?(\d{3})$/

export class InvalidCepError extends Error {
  constructor(cep: string) {
    super(`CEP inválido: "${cep}". Use o formato 12345-678.`)
    this.name = 'InvalidCepError'
  }
}

/** Returns the CEP as 8 digits, accepting both "12345-678" and "12345678". */
export function normalizeCep(cep: string): string {
  const match = CEP_PATTERN.exec(cep.trim())
  if (!match) {
    throw new InvalidCepError(cep)
  }
  return match[1] + match[2]
}

export function isValidCep(cep: string): boolean {
  return CEP_PATTERN.test(cep.trim())
}

/** Shipping price in cents by the first digit of the CEP (the postal region). */
const PRICE_BY_FIRST_DIGIT: Readonly<Record<string, number>> = {
  '0': 1000,
  '1': 1000,
  '2': 1500,
  '3': 1500,
  '4': 2500,
  '5': 2500,
  '6': 2500,
  '7': 2000,
  '8': 2000,
  '9': 2000,
}

export const FREE_SHIPPING_MINIMUM = 20000

/**
 * Shipping price in cents for an order whose amount (after promotion and coupon)
 * is given in cents. Orders from R$ 200,00 ship for free.
 */
export function shippingCost(cep: string, amount: number): number {
  const price = PRICE_BY_FIRST_DIGIT[normalizeCep(cep)[0]]
  return amount >= FREE_SHIPPING_MINIMUM ? 0 : price
}
