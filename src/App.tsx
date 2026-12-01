import { useEffect, useState } from 'react'
import { CartPanel } from './components/CartPanel'
import { CheckoutForm } from './components/CheckoutForm'
import { CouponField } from './components/CouponField'
import { OrderConfirmation } from './components/OrderConfirmation'
import { OrderHistoryPage } from './components/OrderHistoryPage'
import { ProductList } from './components/ProductList'
import type { Cart } from './domain/cart'
import { listProducts } from './domain/catalog'
import { placeOrder, type Customer } from './domain/checkout'
import { systemClock, type Clock } from './domain/clock'
import type { Order } from './domain/orders'
import {
  loadCart,
  loadOrderHistory,
  saveCart,
  saveOrderHistory,
  type KeyValueStorage,
} from './domain/storage'

interface AppProps {
  storage?: KeyValueStorage
  clock?: Clock
}

type View = 'shop' | 'checkout' | 'confirmation' | 'orders'

function App({ storage = window.localStorage, clock = systemClock }: AppProps) {
  const [cart, setCart] = useState(() => loadCart(storage, listProducts(), clock))
  const [history, setHistory] = useState(() => loadOrderHistory(storage))
  const [view, setView] = useState<View>('shop')
  const [lastOrder, setLastOrder] = useState<Order | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    saveCart(storage, cart)
  }, [storage, cart])

  useEffect(() => {
    saveOrderHistory(storage, history)
  }, [storage, history])

  function update(change: (current: Cart) => Cart) {
    try {
      setCart(change(cart))
      setError(null)
    } catch (caught) {
      setError((caught as Error).message)
    }
  }

  function checkout(customer: Customer) {
    const placed = placeOrder(cart, customer, history, clock)
    setCart(placed.cart)
    setHistory(placed.history)
    setLastOrder(placed.order)
    setView('confirmation')
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Leve3</h1>
        <p className="tagline">Moda para o dia a dia. Leve 3, pague 2!</p>
        <nav className="app-nav" aria-label="Navegação">
          <button type="button" className="secondary" onClick={() => setView('shop')}>
            Carrinho ({cart.itemCount()})
          </button>
          <button type="button" className="secondary" onClick={() => setView('orders')}>
            Meus pedidos
          </button>
        </nav>
      </header>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      {view === 'checkout' && <CheckoutForm cart={cart} onSubmit={checkout} onBack={() => setView('shop')} />}
      {view === 'confirmation' && lastOrder && (
        <OrderConfirmation order={lastOrder} onContinue={() => setView('shop')} />
      )}
      {view === 'orders' && <OrderHistoryPage orders={history.list()} />}
      {view === 'shop' && (
        <main className="layout">
          <ProductList products={listProducts()} onAdd={(id) => update((current) => current.add(id))} />
          <aside>
            <CartPanel
              cart={cart}
              onChangeQuantity={(id, quantity) => update((current) => current.changeQuantity(id, quantity))}
              onRemove={(id) => update((current) => current.remove(id))}
            />
            {!cart.isEmpty() && (
              <>
                <CouponField
                  couponCode={cart.couponCode}
                  onApply={(code) => setCart(cart.applyCoupon(code))}
                  onRemove={() => setCart(cart.removeCoupon())}
                />
                <button type="button" className="checkout-button" onClick={() => setView('checkout')}>
                  Finalizar compra
                </button>
              </>
            )}
          </aside>
        </main>
      )}
    </div>
  )
}

export default App
