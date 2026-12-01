import { describe, expect, it } from 'vitest'
import { CATEGORIES, listProducts } from './catalog'

describe('listProducts', () => {
  it('lists the ten products of the store', () => {
    expect(listProducts()).toHaveLength(10)
  })

  it('offers products in every category', () => {
    const categories = new Set(listProducts().map((product) => product.category))

    expect(categories).toEqual(new Set(CATEGORIES))
  })

  it('gives every product a unique id', () => {
    const ids = new Set(listProducts().map((product) => product.id))

    expect(ids.size).toBe(listProducts().length)
  })
})
