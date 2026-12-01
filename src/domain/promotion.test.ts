import { describe, expect, it } from 'vitest'
import { aProduct } from '../test/builders'
import { Cart } from './cart'

const sock = aProduct({ id: 'sock', price: 2990, stock: 20 })
const shirt = aProduct({ id: 'shirt', price: 4990, stock: 20 })
const jeans = aProduct({ id: 'jeans', price: 15990, stock: 20 })
const emptyCart = Cart.empty([sock, shirt, jeans])

describe('Leve 3, pague 2 promotion', () => {
  it('gives no discount on an empty cart', () => {
    expect(emptyCart.promotionDiscount()).toBe(0)
  })

  it('gives no discount with only two items', () => {
    const cart = emptyCart.add('shirt').add('jeans')

    expect(cart.promotionDiscount()).toBe(0)
  })
})

describe('Leve 3, pague 2 with exactly three items', () => {
  it('gives the cheapest item for free when there are 3 different items', () => {
    const cart = emptyCart.add('jeans').add('sock').add('shirt')

    expect(cart.promotionDiscount()).toBe(2990)
  })

  it('gives one unit for free when there are 3 units of the same product', () => {
    const cart = emptyCart.add('shirt', 3)

    expect(cart.promotionDiscount()).toBe(4990)
  })
})
