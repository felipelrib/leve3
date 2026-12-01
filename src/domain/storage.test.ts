import { describe, expect, it } from 'vitest'
import { aProduct } from '../test/builders'
import { MemoryStorage } from '../test/memoryStorage'
import { Cart } from './cart'
import { loadCart, saveCart } from './storage'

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
