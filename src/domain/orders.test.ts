import { describe, expect, it } from 'vitest'
import { anOrder } from '../test/builders'
import { formatOrderNumber, OrderHistory } from './orders'

describe('formatOrderNumber', () => {
  it('pads the sequence to four digits after a hash', () => {
    expect(formatOrderNumber(7)).toBe('#0007')
  })

  it('keeps sequences longer than four digits', () => {
    expect(formatOrderNumber(12345)).toBe('#12345')
  })
})

describe('OrderHistory', () => {
  const first = anOrder({ number: '#0001' })
  const second = anOrder({ number: '#0002' })

  it('starts without orders', () => {
    expect(OrderHistory.empty().list()).toEqual([])
  })

  it('lists orders from the most recent to the oldest', () => {
    const history = OrderHistory.empty().record(first).record(second)

    expect(history.list()).toEqual([second, first])
  })

  it('finds an order by its number', () => {
    const history = OrderHistory.empty().record(first).record(second)

    expect(history.findByNumber('#0001')).toBe(first)
  })

  it('finds nothing for an unknown number', () => {
    const history = OrderHistory.empty().record(first)

    expect(history.findByNumber('#0099')).toBeUndefined()
  })
})
