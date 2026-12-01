import { describe, expect, it } from 'vitest'
import { InvalidCepError, isValidCep, normalizeCep, shippingCost } from './shipping'

describe('normalizeCep', () => {
  it('removes the hyphen from a CEP written as 12345-678', () => {
    expect(normalizeCep('30130-010')).toBe('30130010')
  })

  it('accepts a CEP written with eight digits only', () => {
    expect(normalizeCep('30130010')).toBe('30130010')
  })

  it('ignores surrounding spaces', () => {
    expect(normalizeCep(' 30130-010 ')).toBe('30130010')
  })

  it('rejects a CEP with fewer than eight digits', () => {
    expect(() => normalizeCep('3013-010')).toThrow(InvalidCepError)
  })

  it('rejects a CEP containing letters', () => {
    expect(() => normalizeCep('3013A-010')).toThrow(InvalidCepError)
  })
})

describe('isValidCep', () => {
  it('accepts a well-formed CEP', () => {
    expect(isValidCep('01310-100')).toBe(true)
  })

  it('rejects an empty CEP', () => {
    expect(isValidCep('')).toBe(false)
  })
})

describe('shippingCost by region', () => {
  it('charges R$ 10,00 for CEPs starting with 0 or 1', () => {
    expect([shippingCost('01310-100'), shippingCost('13083-970')]).toEqual([1000, 1000])
  })

  it('charges R$ 15,00 for CEPs starting with 2 or 3', () => {
    expect([shippingCost('20040-002'), shippingCost('30130-010')]).toEqual([1500, 1500])
  })

  it('charges R$ 25,00 for CEPs starting with 4, 5 or 6', () => {
    expect([shippingCost('40020-000'), shippingCost('50030-230'), shippingCost('60060-440')]).toEqual([
      2500, 2500, 2500,
    ])
  })

  it('charges R$ 20,00 for CEPs starting with 7, 8 or 9', () => {
    expect([shippingCost('70040-010'), shippingCost('80010-000'), shippingCost('90010-150')]).toEqual([
      2000, 2000, 2000,
    ])
  })

  it('rejects an invalid CEP', () => {
    expect(() => shippingCost('123')).toThrow(InvalidCepError)
  })
})
