import { describe, expect, it } from 'vitest'
import { InvalidCepError, isValidCep, normalizeCep } from './shipping'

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
