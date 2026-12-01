import type { Clock } from '../domain/clock'
import type { Customer } from '../domain/checkout'
import type { Order } from '../domain/orders'
import type { Product } from '../domain/catalog'

let nextId = 1

export function aProduct(overrides: Partial<Product> = {}): Product {
  const id = overrides.id ?? `product-${nextId++}`
  return {
    id,
    name: `Produto ${id}`,
    category: 'Camisetas',
    price: 5000,
    stock: 10,
    ...overrides,
  }
}

export function fixedClock(isoDateTime: string): Clock {
  return { now: () => new Date(isoDateTime) }
}

export function aCustomer(overrides: Partial<Customer> = {}): Customer {
  return {
    name: 'Maria da Silva',
    email: 'maria@example.com',
    cep: '30130-010',
    ...overrides,
  }
}

export function anOrder(overrides: Partial<Order> = {}): Order {
  return {
    number: '#0001',
    placedAt: '2026-12-01T13:00:00.000Z',
    customer: aCustomer(),
    lines: [{ productId: 'shirt', name: 'Camiseta', unitPrice: 4990, quantity: 1 }],
    couponCode: null,
    summary: { subtotal: 4990, promotionDiscount: 0, couponDiscount: 0, shipping: 1500, total: 6490 },
    ...overrides,
  }
}
