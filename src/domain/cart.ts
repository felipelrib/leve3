import { findProductById, PRODUCTS, type Product } from './catalog'
import { systemClock, type Clock } from './clock'
import { findCoupon, type Coupon } from './coupon'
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

export class CouponAlreadyAppliedError extends Error {
  constructor(appliedCode: string) {
    super(`O carrinho já tem o cupom ${appliedCode}. Remova-o para usar outro.`)
    this.name = 'CouponAlreadyAppliedError'
  }
}

function assertValidQuantity(quantity: number): void {
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new InvalidQuantityError(quantity)
  }
}

interface CartState {
  catalog: readonly Product[]
  items: readonly CartItem[]
  coupon: Coupon | null
  clock: Clock
}

export class Cart {
  private readonly state: CartState

  private constructor(state: CartState) {
    this.state = state
  }

  static empty(catalog: readonly Product[] = PRODUCTS, clock: Clock = systemClock): Cart {
    return new Cart({ catalog, items: [], coupon: null, clock })
  }

  get items(): readonly CartItem[] {
    return this.state.items
  }

  get couponCode(): string | null {
    return this.state.coupon?.code ?? null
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
    return this.with({ items: this.items.filter((item) => item.productId !== productId) })
  }

  clear(): Cart {
    return this.with({ items: [], coupon: null })
  }

  applyCoupon(code: string): Cart {
    if (this.state.coupon) {
      throw new CouponAlreadyAppliedError(this.state.coupon.code)
    }
    return this.with({ coupon: findCoupon(code, this.state.clock) })
  }

  removeCoupon(): Cart {
    return this.with({ coupon: null })
  }

  isEmpty(): boolean {
    return this.items.length === 0
  }

  itemCount(): number {
    return this.items.reduce((count, item) => count + item.quantity, 0)
  }

  subtotal(): number {
    return this.lines().reduce((sum, line) => sum + line.product.price * line.quantity, 0)
  }

  promotionDiscount(): number {
    return promotionDiscount(this.lines())
  }

  couponDiscount(): number {
    const amountAfterPromotion = this.subtotal() - this.promotionDiscount()
    return this.state.coupon?.discountFor(amountAfterPromotion) ?? 0
  }

  quantityOf(productId: string): number {
    return this.items.find((item) => item.productId === productId)?.quantity ?? 0
  }

  lines(): CartLine[] {
    return this.items.map((item) => ({
      product: findProductById(item.productId, this.state.catalog),
      quantity: item.quantity,
    }))
  }

  private with(changes: Partial<CartState>): Cart {
    return new Cart({ ...this.state, ...changes })
  }

  private withQuantity(productId: string, quantity: number): Cart {
    const product = findProductById(productId, this.state.catalog)
    if (quantity > product.stock) {
      throw new InsufficientStockError(product)
    }
    const exists = this.items.some((item) => item.productId === productId)
    const items = exists
      ? this.items.map((item) => (item.productId === productId ? { productId, quantity } : item))
      : [...this.items, { productId, quantity }]
    return this.with({ items })
  }
}
