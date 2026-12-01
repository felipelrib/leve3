import { describe, expect, it } from 'vitest'
import { aProduct } from '../test/builders'
import {
  CATEGORIES,
  filterByCategory,
  findProductById,
  listProducts,
  ProductNotFoundError,
  searchByName,
  sortByPrice,
} from './catalog'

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

describe('searchByName', () => {
  const blueShirt = aProduct({ name: 'Camiseta Azul' })
  const redShirt = aProduct({ name: 'Camiseta Vermelha' })
  const jeans = aProduct({ name: 'Calça Jeans' })
  const products = [blueShirt, redShirt, jeans]

  it('returns the products whose name contains the query', () => {
    expect(searchByName('camiseta', products)).toEqual([blueShirt, redShirt])
  })

  it('ignores letter case in the query and in the names', () => {
    expect(searchByName('JEANS', products)).toEqual([jeans])
  })

  it('returns every product for a blank query', () => {
    expect(searchByName('  ', products)).toEqual(products)
  })

  it('returns no products when nothing matches', () => {
    expect(searchByName('vestido', products)).toEqual([])
  })
})

describe('searchByName with accents', () => {
  const pants = aProduct({ name: 'Calça de Linho' })
  const cap = aProduct({ name: 'Boné Aba Curva' })
  const products = [pants, cap]

  it('finds an accented name from a query typed without accents', () => {
    expect(searchByName('calca', products)).toEqual([pants])
  })

  it('finds an unaccented name from a query typed with accents', () => {
    expect(searchByName('LÍNHO', products)).toEqual([pants])
  })
})

describe('filterByCategory', () => {
  const tShirt = aProduct({ category: 'Camisetas' })
  const dress = aProduct({ category: 'Vestidos' })
  const otherDress = aProduct({ category: 'Vestidos' })
  const products = [tShirt, dress, otherDress]

  it('keeps only the products of the chosen category', () => {
    expect(filterByCategory('Vestidos', products)).toEqual([dress, otherDress])
  })

  it('returns no products for a category without products', () => {
    expect(filterByCategory('Calças', products)).toEqual([])
  })
})

describe('sortByPrice', () => {
  const cheap = aProduct({ price: 2990 })
  const expensive = aProduct({ price: 19990 })
  const middle = aProduct({ price: 8990 })
  const products = [middle, expensive, cheap]

  it('orders products from the cheapest to the most expensive', () => {
    expect(sortByPrice('asc', products)).toEqual([cheap, middle, expensive])
  })

  it('orders products from the most expensive to the cheapest', () => {
    expect(sortByPrice('desc', products)).toEqual([expensive, middle, cheap])
  })

  it('leaves the original list untouched', () => {
    sortByPrice('asc', products)

    expect(products).toEqual([middle, expensive, cheap])
  })
})
