import { describe, expect, it } from 'vitest'
import { aCustomer, aProduct } from '../test/builders'
import { Cart } from './cart'
import {
  assertCanCheckout,
  CheckoutValidationError,
  EmptyCartError,
  validateCustomer,
} from './checkout'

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
