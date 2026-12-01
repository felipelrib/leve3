import { describe, expect, it } from 'vitest'
import { anOrder, aProduct, fixedClock } from '../test/builders'
import { MemoryStorage } from '../test/memoryStorage'
import { Cart } from './cart'
import { OrderHistory } from './orders'
import { CART_KEY, loadCart, loadOrderHistory, ORDERS_KEY, saveCart, saveOrderHistory } from './storage'

const shirt = aProduct({ id: 'shirt', stock: 10 })
const jeans = aProduct({ id: 'jeans', stock: 10 })
const catalog = [shirt, jeans]

describe('cart persistence', () => {
  it('loads an empty cart when nothing was saved', () => {
    expect(loadCart(new MemoryStorage(), catalog).isEmpty()).toBe(true)
  })

  it('restores the saved products and quantities', () => {
    const storage = new MemoryStorage()
    saveCart(storage, Cart.empty(catalog).add('shirt', 2).add('jeans'))

    const restored = loadCart(storage, catalog)

    expect(restored.items).toEqual([
      { productId: 'shirt', quantity: 2 },
      { productId: 'jeans', quantity: 1 },
    ])
  })

  it('restores the applied coupon', () => {
    const storage = new MemoryStorage()
    saveCart(storage, Cart.empty(catalog).add('shirt').applyCoupon('DEZ'))

    expect(loadCart(storage, catalog).couponCode).toBe('DEZ')
  })

  it('replaces the previously saved cart', () => {
    const storage = new MemoryStorage()
    saveCart(storage, Cart.empty(catalog).add('shirt'))
    saveCart(storage, Cart.empty(catalog))

    expect(loadCart(storage, catalog).isEmpty()).toBe(true)
  })
})

describe('order history persistence', () => {
  it('loads an empty history when nothing was saved', () => {
    expect(loadOrderHistory(new MemoryStorage()).list()).toEqual([])
  })

  it('restores the saved orders', () => {
    const storage = new MemoryStorage()
    const order = anOrder({ number: '#0001' })
    saveOrderHistory(storage, OrderHistory.empty().record(order))

    expect(loadOrderHistory(storage).list()).toEqual([order])
  })

  it('continues the order numbering after a reload', () => {
    const storage = new MemoryStorage()
    saveOrderHistory(storage, OrderHistory.empty().record(anOrder({ number: '#0001' })))

    expect(loadOrderHistory(storage).nextNumber()).toBe('#0002')
  })
})

describe('corrupted storage', () => {
  it('falls back to an empty cart when the saved cart is not valid JSON', () => {
    const storage = new MemoryStorage()
    storage.setItem(CART_KEY, '{not json')

    expect(loadCart(storage, catalog).isEmpty()).toBe(true)
  })

  it('falls back to an empty cart when it refers to a product no longer sold', () => {
    const storage = new MemoryStorage()
    storage.setItem(CART_KEY, JSON.stringify({ items: [{ productId: 'gone', quantity: 1 }], couponCode: null }))

    expect(loadCart(storage, catalog).isEmpty()).toBe(true)
  })

  it('keeps the products but drops a saved coupon that has expired since', () => {
    const storage = new MemoryStorage()
    storage.setItem(CART_KEY, JSON.stringify({ items: [{ productId: 'shirt', quantity: 1 }], couponCode: 'VERAO' }))

    const cart = loadCart(storage, catalog, fixedClock('2026-12-01T10:00:00-03:00'))

    expect([cart.itemCount(), cart.couponCode]).toEqual([1, null])
  })

  it('falls back to an empty history when the saved orders are not valid JSON', () => {
    const storage = new MemoryStorage()
    storage.setItem(ORDERS_KEY, 'oops')

    expect(loadOrderHistory(storage).list()).toEqual([])
  })

  it('falls back to an empty history when the saved orders are not a list', () => {
    const storage = new MemoryStorage()
    storage.setItem(ORDERS_KEY, '{"number":"#0001"}')

    expect(loadOrderHistory(storage).list()).toEqual([])
  })
})
