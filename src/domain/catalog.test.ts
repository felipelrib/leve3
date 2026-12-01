import { describe, expect, it } from 'vitest'
import { aProduct } from '../test/builders'
import { CATEGORIES, findProductById, listProducts, ProductNotFoundError } from './catalog'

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

describe('findProductById', () => {
  it('finds the product with the given id', () => {
    const shirt = aProduct({ id: 'shirt' })
    const products = [aProduct(), shirt, aProduct()]

    expect(findProductById('shirt', products)).toBe(shirt)
  })

  it('fails with ProductNotFoundError for an unknown id', () => {
    const products = [aProduct({ id: 'shirt' })]

    expect(() => findProductById('hat', products)).toThrow(ProductNotFoundError)
  })

  it('searches the store catalog by default', () => {
    expect(findProductById('bone').name).toBe('Boné Aba Curva')
  })
})
