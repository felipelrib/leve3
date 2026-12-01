import { Cart } from './cart'
import { PRODUCTS, type Product } from './catalog'
import { systemClock, type Clock } from './clock'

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
  const saved = storage.getItem(CART_KEY)
  const empty = Cart.empty(catalog, clock)
  if (saved === null) {
    return empty
  }
  const snapshot = JSON.parse(saved) as CartSnapshot
  const cart = snapshot.items.reduce((current, item) => current.add(item.productId, item.quantity), empty)
  return snapshot.couponCode ? cart.applyCoupon(snapshot.couponCode) : cart
}
