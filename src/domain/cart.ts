import { findProductById, PRODUCTS, type Product } from './catalog'
import { promotionDiscount } from './promotion'

export interface CartItem {
  productId: string
  quantity: number
}

export interface CartLine {
  product: Product
  quantity: number
}

export class InsufficientStockError extends Error {
  constructor(product: Product) {
    super(`Estoque insuficiente para ${product.name}: apenas ${product.stock} disponíveis.`)
    this.name = 'InsufficientStockError'
  }
}

export class ProductNotInCartError extends Error {
  constructor(productId: string) {
    super(`O produto ${productId} não está no carrinho.`)
    this.name = 'ProductNotInCartError'
  }
}

export class InvalidQuantityError extends Error {
  constructor(quantity: number) {
    super(`Quantidade inválida: ${quantity}. Informe um número inteiro maior ou igual a 1.`)
    this.name = 'InvalidQuantityError'
  }
}

function assertValidQuantity(quantity: number): void {
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new InvalidQuantityError(quantity)
  }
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
    assertValidQuantity(quantity)
    return this.withQuantity(productId, this.quantityOf(productId) + quantity)
  }

  changeQuantity(productId: string, quantity: number): Cart {
    if (this.quantityOf(productId) === 0) {
      throw new ProductNotInCartError(productId)
    }
    assertValidQuantity(quantity)
    return this.withQuantity(productId, quantity)
  }

  remove(productId: string): Cart {
    return new Cart(
      this.catalog,
      this.items.filter((item) => item.productId !== productId),
    )
  }

  clear(): Cart {
    return new Cart(this.catalog, [])
  }

  isEmpty(): boolean {
    return this.items.length === 0
  }

  itemCount(): number {
    return this.items.reduce((count, item) => count + item.quantity, 0)
  }

  promotionDiscount(): number {
    return promotionDiscount(this.lines())
  }

  subtotal(): number {
    return this.lines().reduce((sum, line) => sum + line.product.price * line.quantity, 0)
  }

  quantityOf(productId: string): number {
    return this.items.find((item) => item.productId === productId)?.quantity ?? 0
  }

  private withQuantity(productId: string, quantity: number): Cart {
    const product = findProductById(productId, this.catalog)
    if (quantity > product.stock) {
      throw new InsufficientStockError(product)
    }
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
