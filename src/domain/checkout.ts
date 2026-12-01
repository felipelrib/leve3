import type { Cart } from './cart'
import { systemClock, type Clock } from './clock'
import type { Order, OrderHistory } from './orders'
import { isValidCep, normalizeCep } from './shipping'
import { summarize } from './summary'

export interface Customer {
  name: string
  email: string
  cep: string
}

export type CustomerErrors = Partial<Record<keyof Customer, string>>

function validateName(name: string): string | undefined {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) {
    return 'Informe seu nome.'
  }
  if (words.length < 2) {
    return 'Informe nome e sobrenome.'
  }
  return undefined
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validateEmail(email: string): string | undefined {
  if (email.trim() === '') {
    return 'Informe seu e-mail.'
  }
  return EMAIL_PATTERN.test(email.trim()) ? undefined : 'Informe um e-mail válido.'
}

function validateCepField(cep: string): string | undefined {
  return isValidCep(cep) ? undefined : 'Informe um CEP válido (12345-678).'
}

/** Returns one message per invalid field; an empty object means the customer is valid. */
export function validateCustomer(customer: Customer): CustomerErrors {
  const errors: CustomerErrors = {}
  const nameError = validateName(customer.name)
  if (nameError) {
    errors.name = nameError
  }
  const emailError = validateEmail(customer.email)
  if (emailError) {
    errors.email = emailError
  }
  const cepError = validateCepField(customer.cep)
  if (cepError) {
    errors.cep = cepError
  }
  return errors
}

export class EmptyCartError extends Error {
  constructor() {
    super('Seu carrinho está vazio.')
    this.name = 'EmptyCartError'
  }
}

export class CheckoutValidationError extends Error {
  readonly errors: CustomerErrors

  constructor(errors: CustomerErrors) {
    super('Confira os dados informados.')
    this.name = 'CheckoutValidationError'
    this.errors = errors
  }
}

export function assertCanCheckout(cart: Cart, customer: Customer): void {
  if (cart.isEmpty()) {
    throw new EmptyCartError()
  }
  const errors = validateCustomer(customer)
  if (Object.keys(errors).length > 0) {
    throw new CheckoutValidationError(errors)
  }
}

export interface PlacedOrder {
  order: Order
  /** The cart after checkout: always empty. */
  cart: Cart
  history: OrderHistory
}

export function placeOrder(
  cart: Cart,
  customer: Customer,
  history: OrderHistory,
  clock: Clock = systemClock,
): PlacedOrder {
  assertCanCheckout(cart, customer)
  const order: Order = {
    number: history.nextNumber(),
    placedAt: clock.now().toISOString(),
    customer: {
      name: customer.name.trim(),
      email: customer.email.trim(),
      cep: normalizeCep(customer.cep),
    },
    lines: cart.lines().map(({ product, quantity }) => ({
      productId: product.id,
      name: product.name,
      unitPrice: product.price,
      quantity,
    })),
    couponCode: cart.couponCode,
    summary: summarize(cart, customer.cep),
  }
  return { order, cart: cart.clear(), history: history.record(order) }
}
