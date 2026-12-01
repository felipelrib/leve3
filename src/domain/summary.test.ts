import { describe, expect, it } from 'vitest'
import { aProduct } from '../test/builders'
import { Cart } from './cart'
import { formatSummary, summarize } from './summary'

const sock = aProduct({ id: 'sock', price: 2990, stock: 20 })
const shirt = aProduct({ id: 'shirt', price: 4990, stock: 20 })
const dress = aProduct({ id: 'dress', price: 19990, stock: 20 })
const emptyCart = Cart.empty([sock, shirt, dress])

describe('summarize', () => {
  it('combines subtotal, promotion, coupon and shipping into the total', () => {
    const cart = emptyCart.add('sock').add('shirt', 2).applyCoupon('DEZ')

    expect(summarize(cart, '30130-010')).toEqual({
      subtotal: 12970,
      promotionDiscount: 2990,
      couponDiscount: 998,
      shipping: 1500,
      total: 12970 - 2990 - 998 + 1500,
    })
  })

  it('applies free shipping on the amount after promotion and coupon', () => {
    const cart = emptyCart.add('dress').add('shirt', 2)

    expect(summarize(cart, '90010-150').shipping).toBe(0)
  })

  it('charges shipping when the discounts take the amount below R$ 200,00', () => {
    const coat = aProduct({ id: 'coat', price: 20990 })
    const cart = Cart.empty([coat]).add('coat').applyCoupon('MENOS20')

    expect(summarize(cart, '90010-150').shipping).toBe(2000)
  })

  it('leaves shipping out of the total while the CEP is unknown', () => {
    const cart = emptyCart.add('shirt')

    expect(summarize(cart)).toMatchObject({ shipping: null, total: 4990 })
  })
})

describe('formatSummary', () => {
  it('formats every amount in reais and discounts as negative values', () => {
    const summary = { subtotal: 12970, promotionDiscount: 2990, couponDiscount: 998, shipping: 1500, total: 10482 }

    expect(formatSummary(summary)).toEqual({
      subtotal: 'R$ 129,70',
      promotionDiscount: '-R$ 29,90',
      couponDiscount: '-R$ 9,98',
      shipping: 'R$ 15,00',
      total: 'R$ 104,82',
    })
  })

  it('shows free shipping as Grátis', () => {
    const summary = { subtotal: 25000, promotionDiscount: 0, couponDiscount: 0, shipping: 0, total: 25000 }

    expect(formatSummary(summary).shipping).toBe('Grátis')
  })

  it('asks for the CEP while shipping is unknown', () => {
    const summary = { subtotal: 4990, promotionDiscount: 0, couponDiscount: 0, shipping: null, total: 4990 }

    expect(formatSummary(summary).shipping).toBe('Informe o CEP')
  })
})
