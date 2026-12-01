import type { Clock } from '../domain/clock'
import type { Customer } from '../domain/checkout'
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
