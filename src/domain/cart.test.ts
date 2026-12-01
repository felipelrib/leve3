import { describe, expect, it } from 'vitest'
import { aProduct } from '../test/builders'
import { Cart } from './cart'

const shirt = aProduct({ id: 'shirt', price: 4990, stock: 5 })
const jeans = aProduct({ id: 'jeans', price: 15990, stock: 2 })
const catalog = [shirt, jeans]

describe('Cart', () => {
  it('starts empty', () => {
    expect(Cart.empty(catalog).lines()).toEqual([])
  })

  it('adds one unit of a product by default', () => {
    const cart = Cart.empty(catalog).add('shirt')

    expect(cart.lines()).toEqual([{ product: shirt, quantity: 1 }])
  })

  it('adds the requested quantity of a product', () => {
    const cart = Cart.empty(catalog).add('jeans', 2)

    expect(cart.lines()).toEqual([{ product: jeans, quantity: 2 }])
  })

  it('keeps the original cart unchanged when adding', () => {
    const cart = Cart.empty(catalog)

    cart.add('shirt')

    expect(cart.lines()).toEqual([])
  })
})
