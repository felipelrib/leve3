import { Cart } from './cart'
import { PRODUCTS, type Product } from './catalog'
import { systemClock, type Clock } from './clock'
import { OrderHistory, type Order } from './orders'

/** The subset of the Web Storage API (window.localStorage) used by the store. */
export interface KeyValueStorage {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

export const CART_KEY = 'leve3:cart'

interface CartSnapshot {
  items: { productId: string; quantity: number }[]
  couponCode: string | null
}

export function saveCart(storage: KeyValueStorage, cart: Cart): void {
  const snapshot: CartSnapshot = { items: [...cart.items], couponCode: cart.couponCode }
  storage.setItem(CART_KEY, JSON.stringify(snapshot))
}

export function loadCart(
  storage: KeyValueStorage,
  catalog: readonly Product[] = PRODUCTS,
  clock: Clock = systemClock,
): Cart {
  const empty = Cart.empty(catalog, clock)
  try {
    const snapshot = readJson<CartSnapshot>(storage, CART_KEY)
    return snapshot ? restoreCart(snapshot, empty) : empty
  } catch {
    // Corrupted or outdated data: start with an empty cart.
    return empty
  }
}

function restoreCart(snapshot: CartSnapshot, empty: Cart): Cart {
  const cart = snapshot.items.reduce((current, item) => current.add(item.productId, item.quantity), empty)
  if (!snapshot.couponCode) {
    return cart
  }
  try {
    return cart.applyCoupon(snapshot.couponCode)
  } catch {
    // The coupon may have expired since it was saved: keep the products.
    return cart
  }
}

export const ORDERS_KEY = 'leve3:orders'

export function saveOrderHistory(storage: KeyValueStorage, history: OrderHistory): void {
  storage.setItem(ORDERS_KEY, JSON.stringify(history.orders))
}

export function loadOrderHistory(storage: KeyValueStorage): OrderHistory {
  try {
    const orders = readJson<Order[]>(storage, ORDERS_KEY)
    return Array.isArray(orders) ? OrderHistory.from(orders) : OrderHistory.empty()
  } catch {
    // Corrupted data: start with an empty history.
    return OrderHistory.empty()
  }
}

function readJson<T>(storage: KeyValueStorage, key: string): T | null {
  const saved = storage.getItem(key)
  return saved === null ? null : (JSON.parse(saved) as T)
}
