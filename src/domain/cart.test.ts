import { describe, expect, it } from 'vitest'
import { aProduct } from '../test/builders'
import { ProductNotFoundError } from './catalog'
import { Cart, InsufficientStockError, InvalidQuantityError, ProductNotInCartError } from './cart'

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

  it('increments the quantity when the same product is added again', () => {
    const cart = Cart.empty(catalog).add('shirt').add('shirt', 2)

    expect(cart.lines()).toEqual([{ product: shirt, quantity: 3 }])
  })

  it('keeps a single line per product', () => {
    const cart = Cart.empty(catalog).add('shirt').add('jeans').add('shirt')

    expect(cart.lines()).toEqual([
      { product: shirt, quantity: 2 },
      { product: jeans, quantity: 1 },
    ])
  })
})

describe('Cart with an unknown product', () => {
  it('rejects adding a product that is not in the catalog', () => {
    const cart = Cart.empty(catalog)

    expect(() => cart.add('hat')).toThrow(ProductNotFoundError)
  })
})

describe('Cart stock limit', () => {
  it('accepts a quantity equal to the available stock', () => {
    const cart = Cart.empty(catalog).add('jeans', 2)

    expect(cart.quantityOf('jeans')).toBe(2)
  })

  it('rejects adding more units than the stock', () => {
    const cart = Cart.empty(catalog)

    expect(() => cart.add('jeans', 3)).toThrow(InsufficientStockError)
  })

  it('counts the units already in the cart against the stock', () => {
    const cart = Cart.empty(catalog).add('jeans', 2)

    expect(() => cart.add('jeans')).toThrow(InsufficientStockError)
  })
})

describe('Cart.changeQuantity', () => {
  it('replaces the quantity of a product in the cart', () => {
    const cart = Cart.empty(catalog).add('shirt', 3).changeQuantity('shirt', 1)

    expect(cart.quantityOf('shirt')).toBe(1)
  })

  it('rejects a new quantity above the stock', () => {
    const cart = Cart.empty(catalog).add('jeans')

    expect(() => cart.changeQuantity('jeans', 3)).toThrow(InsufficientStockError)
  })

  it('rejects changing a product that is not in the cart', () => {
    const cart = Cart.empty(catalog)

    expect(() => cart.changeQuantity('shirt', 2)).toThrow(ProductNotInCartError)
  })
})

describe('Cart quantity validation', () => {
  it('rejects adding zero units', () => {
    const cart = Cart.empty(catalog)

    expect(() => cart.add('shirt', 0)).toThrow(InvalidQuantityError)
  })

  it('rejects changing the quantity to a negative number', () => {
    const cart = Cart.empty(catalog).add('shirt')

    expect(() => cart.changeQuantity('shirt', -1)).toThrow(InvalidQuantityError)
  })

  it('rejects a fractional quantity', () => {
    const cart = Cart.empty(catalog)

    expect(() => cart.add('shirt', 1.5)).toThrow(InvalidQuantityError)
  })
})

describe('Cart.remove', () => {
  it('removes every unit of the product from the cart', () => {
    const cart = Cart.empty(catalog).add('shirt', 2).add('jeans').remove('shirt')

    expect(cart.lines()).toEqual([{ product: jeans, quantity: 1 }])
  })

  it('leaves the cart unchanged when the product is not in it', () => {
    const cart = Cart.empty(catalog).add('jeans').remove('shirt')

    expect(cart.lines()).toEqual([{ product: jeans, quantity: 1 }])
  })
})

describe('Cart.clear', () => {
  it('empties a cart with products', () => {
    const cart = Cart.empty(catalog).add('shirt').add('jeans').clear()

    expect(cart.isEmpty()).toBe(true)
  })

  it('reports a cart with products as not empty', () => {
    const cart = Cart.empty(catalog).add('shirt')

    expect(cart.isEmpty()).toBe(false)
  })
})

describe('Cart totals', () => {
  it('counts every unit of every product', () => {
    const cart = Cart.empty(catalog).add('shirt', 3).add('jeans', 2)

    expect(cart.itemCount()).toBe(5)
  })

  it('sums price times quantity for the subtotal', () => {
    const cart = Cart.empty(catalog).add('shirt', 2).add('jeans')

    expect(cart.subtotal()).toBe(2 * 4990 + 15990)
  })

  it('has a zero subtotal and item count when empty', () => {
    const cart = Cart.empty(catalog)

    expect([cart.itemCount(), cart.subtotal()]).toEqual([0, 0])
  })
})
