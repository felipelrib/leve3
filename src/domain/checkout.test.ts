import { describe, expect, it } from 'vitest'
import { aCustomer } from '../test/builders'
import { validateCustomer } from './checkout'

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
