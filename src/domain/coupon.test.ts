import { describe, expect, it } from 'vitest'
import { aProduct, fixedClock } from '../test/builders'
import { Cart, CouponAlreadyAppliedError } from './cart'
import { ExpiredCouponError, UnknownCouponError } from './coupon'

const sock = aProduct({ id: 'sock', price: 2990, stock: 20 })
const shirt = aProduct({ id: 'shirt', price: 4990, stock: 20 })
const jeans = aProduct({ id: 'jeans', price: 15990, stock: 20 })
const emptyCart = Cart.empty([sock, shirt, jeans])

describe('DEZ coupon', () => {
  it('takes 10% off the subtotal after the promotion', () => {
    const cart = emptyCart.add('sock').add('shirt').add('jeans').applyCoupon('DEZ')

    expect(cart.couponDiscount()).toBe((2990 + 4990 + 15990 - 2990) / 10)
  })

  it('rounds the discount to the nearest cent', () => {
    const cart = emptyCart.add('sock').applyCoupon('DEZ')

    expect(cart.couponDiscount()).toBe(299)
  })

  it('records the applied coupon code on the cart', () => {
    const cart = emptyCart.add('sock').applyCoupon('DEZ')

    expect(cart.couponCode).toBe('DEZ')
  })
})

describe('Cart without a coupon', () => {
  it('has no coupon discount', () => {
    const cart = emptyCart.add('jeans')

    expect([cart.couponCode, cart.couponDiscount()]).toEqual([null, 0])
  })
})

describe('MENOS20 coupon', () => {
  it('takes R$ 20,00 off when the amount after the promotion is at least R$ 100,00', () => {
    const cart = emptyCart.add('jeans').applyCoupon('MENOS20')

    expect(cart.couponDiscount()).toBe(2000)
  })

  it('gives no discount below R$ 100,00', () => {
    const cart = emptyCart.add('shirt').applyCoupon('MENOS20')

    expect(cart.couponDiscount()).toBe(0)
  })

  it('checks the minimum against the amount after the promotion', () => {
    const tShirt = aProduct({ id: 't-shirt', price: 5000 })
    const cart = Cart.empty([tShirt]).add('t-shirt', 3).applyCoupon('MENOS20')

    expect(cart.couponDiscount()).toBe(2000)
  })

  it('gives no discount when the promotion takes the amount below the minimum', () => {
    const tShirt = aProduct({ id: 't-shirt', price: 4000 })
    const cart = Cart.empty([tShirt]).add('t-shirt', 3).applyCoupon('MENOS20')

    expect(cart.couponDiscount()).toBe(0)
  })
})

describe('Coupon codes', () => {
  it('accepts a code typed in lower case', () => {
    const cart = emptyCart.add('jeans').applyCoupon('menos20')

    expect(cart.couponCode).toBe('MENOS20')
  })

  it('accepts a code typed in mixed case with surrounding spaces', () => {
    const cart = emptyCart.add('jeans').applyCoupon('  Dez ')

    expect(cart.couponCode).toBe('DEZ')
  })
})

describe('Unknown coupon', () => {
  it('rejects a code that does not exist', () => {
    const cart = emptyCart.add('jeans')

    expect(() => cart.applyCoupon('GRATIS')).toThrow(UnknownCouponError)
  })

  it('rejects an empty code', () => {
    const cart = emptyCart.add('jeans')

    expect(() => cart.applyCoupon('')).toThrow(UnknownCouponError)
  })
})

describe('VERAO coupon, which expired on 2026-03-01', () => {
  const catalog = [sock, shirt, jeans]

  it('is rejected as expired after the expiry date', () => {
    const cart = Cart.empty(catalog, fixedClock('2026-12-01T10:00:00-03:00')).add('jeans')

    expect(() => cart.applyCoupon('VERAO')).toThrow(ExpiredCouponError)
  })

  it('is rejected as expired from midnight of 2026-03-01 in Brasília', () => {
    const cart = Cart.empty(catalog, fixedClock('2026-03-01T00:00:00-03:00')).add('jeans')

    expect(() => cart.applyCoupon('VERAO')).toThrow(ExpiredCouponError)
  })

  it('was still accepted on the last minute of 2026-02-28 in Brasília', () => {
    const cart = Cart.empty(catalog, fixedClock('2026-02-28T23:59:00-03:00')).add('jeans')

    expect(cart.applyCoupon('VERAO').couponDiscount()).toBe(2399)
  })
})

describe('One coupon per cart', () => {
  it('rejects a second coupon while one is applied', () => {
    const cart = emptyCart.add('jeans').applyCoupon('DEZ')

    expect(() => cart.applyCoupon('MENOS20')).toThrow(CouponAlreadyAppliedError)
  })

  it('removes the applied coupon and its discount', () => {
    const cart = emptyCart.add('jeans').applyCoupon('DEZ').removeCoupon()

    expect([cart.couponCode, cart.couponDiscount()]).toEqual([null, 0])
  })

  it('accepts another coupon after the first one is removed', () => {
    const cart = emptyCart.add('jeans').applyCoupon('DEZ').removeCoupon().applyCoupon('MENOS20')

    expect(cart.couponCode).toBe('MENOS20')
  })

  it('drops the coupon when the cart is emptied', () => {
    const cart = emptyCart.add('jeans').applyCoupon('DEZ').clear()

    expect(cart.couponCode).toBeNull()
  })
})
