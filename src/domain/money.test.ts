import { describe, expect, it } from 'vitest'
import { formatBRL, InvalidAmountError, toCents } from './money'

describe('formatBRL', () => {
  it('formats cents as reais with a comma before the cents', () => {
    expect(formatBRL(4990)).toBe('R$ 49,90')
  })

  it('pads cents below ten with a leading zero', () => {
    expect(formatBRL(1005)).toBe('R$ 10,05')
  })

  it('formats zero as R$ 0,00', () => {
    expect(formatBRL(0)).toBe('R$ 0,00')
  })

  it('separates thousands with a dot', () => {
    expect(formatBRL(123456)).toBe('R$ 1.234,56')
  })

  it('separates millions with dots', () => {
    expect(formatBRL(123456789)).toBe('R$ 1.234.567,89')
  })

  it('prefixes negative amounts with a minus sign', () => {
    expect(formatBRL(-2000)).toBe('-R$ 20,00')
  })
})

describe('toCents', () => {
  it('accepts a non-negative integer amount of cents', () => {
    expect(toCents(4990)).toBe(4990)
  })

  it('accepts zero cents', () => {
    expect(toCents(0)).toBe(0)
  })

  it('rejects a negative amount', () => {
    expect(() => toCents(-1)).toThrow(InvalidAmountError)
  })

  it('rejects a fractional amount of cents', () => {
    expect(() => toCents(49.9)).toThrow(InvalidAmountError)
  })

  it('rejects a value that is not a number', () => {
    expect(() => toCents(Number.NaN)).toThrow(InvalidAmountError)
  })
})
