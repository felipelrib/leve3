export type Category = 'Camisetas' | 'Calças' | 'Vestidos' | 'Acessórios'

export const CATEGORIES: readonly Category[] = ['Camisetas', 'Calças', 'Vestidos', 'Acessórios']

export interface Product {
  id: string
  name: string
  category: Category
  /** Price in cents. */
  price: number
  stock: number
}

export const PRODUCTS: readonly Product[] = [
  { id: 'camiseta-basica', name: 'Camiseta Básica Branca', category: 'Camisetas', price: 4990, stock: 20 },
  { id: 'camiseta-estampada', name: 'Camiseta Estampada Árvore', category: 'Camisetas', price: 5990, stock: 15 },
  { id: 'camisa-polo', name: 'Camisa Polo Azul', category: 'Camisetas', price: 8990, stock: 10 },
  { id: 'calca-jeans', name: 'Calça Jeans Reta', category: 'Calças', price: 15990, stock: 8 },
  { id: 'calca-linho', name: 'Calça de Linho Bege', category: 'Calças', price: 18990, stock: 5 },
  { id: 'vestido-floral', name: 'Vestido Floral Midi', category: 'Vestidos', price: 19990, stock: 6 },
  { id: 'vestido-preto', name: 'Vestido Preto Básico', category: 'Vestidos', price: 13990, stock: 4 },
  { id: 'bone', name: 'Boné Aba Curva', category: 'Acessórios', price: 3990, stock: 25 },
  { id: 'cinto-couro', name: 'Cinto de Couro Marrom', category: 'Acessórios', price: 6990, stock: 12 },
  { id: 'kit-meias', name: 'Kit de Meias Coloridas', category: 'Acessórios', price: 2990, stock: 30 },
]

export function listProducts(): readonly Product[] {
  return PRODUCTS
}

export class ProductNotFoundError extends Error {
  constructor(id: string) {
    super(`Produto não encontrado: ${id}`)
    this.name = 'ProductNotFoundError'
  }
}

export function findProductById(id: string, products: readonly Product[] = PRODUCTS): Product {
  const product = products.find((candidate) => candidate.id === id)
  if (!product) {
    throw new ProductNotFoundError(id)
  }
  return product
}

function normalizeForSearch(text: string): string {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').trim().toLowerCase()
}

export function searchByName(query: string, products: readonly Product[] = PRODUCTS): Product[] {
  const term = normalizeForSearch(query)
  return products.filter((product) => normalizeForSearch(product.name).includes(term))
}

export function filterByCategory(category: Category, products: readonly Product[] = PRODUCTS): Product[] {
  return products.filter((product) => product.category === category)
}

export type PriceOrder = 'asc' | 'desc'

export function sortByPrice(order: PriceOrder, products: readonly Product[] = PRODUCTS): Product[] {
  const direction = order === 'asc' ? 1 : -1
  return [...products].sort((a, b) => (a.price - b.price) * direction)
}
