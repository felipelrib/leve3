import { findProductById, PRODUCTS, type Product } from './catalog'

export interface CartItem {
  productId: string
  quantity: number
}

export interface CartLine {
  product: Product
  quantity: number
}

export class Cart {
  private readonly catalog: readonly Product[]
  readonly items: readonly CartItem[]

  private constructor(catalog: readonly Product[], items: readonly CartItem[]) {
    this.catalog = catalog
    this.items = items
  }

  static empty(catalog: readonly Product[] = PRODUCTS): Cart {
    return new Cart(catalog, [])
  }

  add(productId: string, quantity = 1): Cart {
    findProductById(productId, this.catalog)
    return this.withQuantity(productId, this.quantityOf(productId) + quantity)
  }

  quantityOf(productId: string): number {
    return this.items.find((item) => item.productId === productId)?.quantity ?? 0
  }

  private withQuantity(productId: string, quantity: number): Cart {
    const exists = this.items.some((item) => item.productId === productId)
    const items = exists
      ? this.items.map((item) => (item.productId === productId ? { productId, quantity } : item))
      : [...this.items, { productId, quantity }]
    return new Cart(this.catalog, items)
  }

  lines(): CartLine[] {
    return this.items.map((item) => ({
      product: findProductById(item.productId, this.catalog),
      quantity: item.quantity,
    }))
  }
}
