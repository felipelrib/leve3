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
