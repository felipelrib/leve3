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
  const smallOrder = 5000
  const priceFor = (cep: string) => shippingCost(cep, smallOrder)

  it('charges R$ 10,00 for CEPs starting with 0 or 1', () => {
    expect([priceFor('01310-100'), priceFor('13083-970')]).toEqual([1000, 1000])
  })

  it('charges R$ 15,00 for CEPs starting with 2 or 3', () => {
    expect([priceFor('20040-002'), priceFor('30130-010')]).toEqual([1500, 1500])
  })

  it('charges R$ 25,00 for CEPs starting with 4, 5 or 6', () => {
    expect([priceFor('40020-000'), priceFor('50030-230'), priceFor('60060-440')]).toEqual([2500, 2500, 2500])
  })

  it('charges R$ 20,00 for CEPs starting with 7, 8 or 9', () => {
    expect([priceFor('70040-010'), priceFor('80010-000'), priceFor('90010-150')]).toEqual([2000, 2000, 2000])
  })

  it('rejects an invalid CEP', () => {
    expect(() => priceFor('123')).toThrow(InvalidCepError)
  })
})

describe('Free shipping', () => {
  it('ships for free when the amount is exactly R$ 200,00', () => {
    expect(shippingCost('40020-000', 20000)).toBe(0)
  })

  it('ships for free when the amount is above R$ 200,00', () => {
    expect(shippingCost('90010-150', 35000)).toBe(0)
  })

  it('charges shipping one cent below R$ 200,00', () => {
    expect(shippingCost('40020-000', 19999)).toBe(2500)
  })
})
