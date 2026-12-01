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
    return new Cart(this.catalog, [...this.items, { productId, quantity }])
  }

  lines(): CartLine[] {
    return this.items.map((item) => ({
      product: findProductById(item.productId, this.catalog),
      quantity: item.quantity,
    }))
  }
}
