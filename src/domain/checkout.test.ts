import { describe, expect, it } from 'vitest'
import { aCustomer, aProduct, fixedClock } from '../test/builders'
import { Cart } from './cart'
import {
  assertCanCheckout,
  CheckoutValidationError,
  EmptyCartError,
  placeOrder,
  validateCustomer,
} from './checkout'
import { OrderHistory } from './orders'

describe('validateCustomer name', () => {
  it('accepts a customer with first and last name', () => {
    expect(validateCustomer(aCustomer({ name: 'Maria da Silva' }))).toEqual({})
  })

  it('asks for the name when it is blank', () => {
    expect(validateCustomer(aCustomer({ name: '   ' })).name).toBe('Informe seu nome.')
  })

  it('asks for the last name when only one word is given', () => {
    expect(validateCustomer(aCustomer({ name: 'Maria' })).name).toBe('Informe nome e sobrenome.')
  })
})

describe('validateCustomer e-mail', () => {
  it('asks for the e-mail when it is blank', () => {
    expect(validateCustomer(aCustomer({ email: '' })).email).toBe('Informe seu e-mail.')
  })

  it('rejects an e-mail without @', () => {
    expect(validateCustomer(aCustomer({ email: 'maria.example.com' })).email).toBe('Informe um e-mail válido.')
  })

  it('rejects an e-mail without a domain suffix', () => {
    expect(validateCustomer(aCustomer({ email: 'maria@example' })).email).toBe('Informe um e-mail válido.')
  })
})

describe('validateCustomer CEP', () => {
  it('rejects an invalid CEP', () => {
    expect(validateCustomer(aCustomer({ cep: '123' })).cep).toBe('Informe um CEP válido (12345-678).')
  })

  it('reports every invalid field at once', () => {
    const errors = validateCustomer({ name: '', email: '', cep: '' })

    expect(Object.keys(errors)).toEqual(['name', 'email', 'cep'])
  })
})

describe('assertCanCheckout', () => {
  const shirt = aProduct({ id: 'shirt' })
  const emptyCart = Cart.empty([shirt])

  it('rejects checking out an empty cart', () => {
    expect(() => assertCanCheckout(emptyCart, aCustomer())).toThrow(EmptyCartError)
  })

  it('rejects checking out with an invalid customer', () => {
    const cart = emptyCart.add('shirt')

    expect(() => assertCanCheckout(cart, aCustomer({ email: 'x' }))).toThrow(CheckoutValidationError)
  })

  it('reports the invalid fields on the validation error', () => {
    const cart = emptyCart.add('shirt')

    expect(() => assertCanCheckout(cart, aCustomer({ name: 'Maria' }))).toThrow(
      expect.objectContaining({ errors: { name: 'Informe nome e sobrenome.' } }),
    )
  })

  it('accepts a cart with products and a valid customer', () => {
    const cart = emptyCart.add('shirt')

    expect(() => assertCanCheckout(cart, aCustomer())).not.toThrow()
  })
})

describe('placeOrder', () => {
  const shirt = aProduct({ id: 'shirt', name: 'Camiseta', price: 4990 })
  const cart = Cart.empty([shirt]).add('shirt', 2)
  const clock = fixedClock('2026-12-01T10:00:00-03:00')

  it('numbers the first order #0001', () => {
    const { order } = placeOrder(cart, aCustomer(), OrderHistory.empty(), clock)

    expect(order.number).toBe('#0001')
  })

  it('numbers the next order after the previous one', () => {
    const first = placeOrder(cart, aCustomer(), OrderHistory.empty(), clock)

    const second = placeOrder(cart, aCustomer(), first.history, clock)

    expect(second.order.number).toBe('#0002')
  })

  it('records the products, customer, summary and time of the order', () => {
    const { order } = placeOrder(cart, aCustomer({ cep: '30130-010' }), OrderHistory.empty(), clock)

    expect(order).toMatchObject({
      placedAt: '2026-12-01T13:00:00.000Z',
      customer: { name: 'Maria da Silva', cep: '30130010' },
      lines: [{ productId: 'shirt', name: 'Camiseta', unitPrice: 4990, quantity: 2 }],
      summary: { subtotal: 9980, shipping: 1500, total: 11480 },
    })
  })

  it('empties the cart after the order is placed', () => {
    const result = placeOrder(cart, aCustomer(), OrderHistory.empty(), clock)

    expect(result.cart.isEmpty()).toBe(true)
  })

  it('does not place an order for an empty cart', () => {
    expect(() => placeOrder(Cart.empty([shirt]), aCustomer(), OrderHistory.empty(), clock)).toThrow(EmptyCartError)
  })
})
