import type { Customer } from './checkout'
import type { OrderSummary } from './summary'

export interface OrderLine {
  productId: string
  name: string
  unitPrice: number
  quantity: number
}

export interface Order {
  /** Sequential number such as "#0001". */
  number: string
  placedAt: string
  customer: Customer
  lines: OrderLine[]
  couponCode: string | null
  summary: OrderSummary
}

export function formatOrderNumber(sequence: number): string {
  return `#${sequence.toString().padStart(4, '0')}`
}

export class OrderHistory {
  readonly orders: readonly Order[]

  private constructor(orders: readonly Order[]) {
    this.orders = orders
  }

  static empty(): OrderHistory {
    return new OrderHistory([])
  }

  /** Rebuilds a history from orders stored oldest first. */
  static from(orders: readonly Order[]): OrderHistory {
    return new OrderHistory(orders)
  }

  nextNumber(): string {
    return formatOrderNumber(this.orders.length + 1)
  }

  record(order: Order): OrderHistory {
    return new OrderHistory([...this.orders, order])
  }

  /** Orders from the most recent to the oldest. */
  list(): Order[] {
    return [...this.orders].reverse()
  }

  findByNumber(number: string): Order | undefined {
    return this.orders.find((order) => order.number === number)
  }
}
