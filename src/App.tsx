import { useEffect, useState } from 'react'
import { CartPanel } from './components/CartPanel'
import { CouponField } from './components/CouponField'
import { ProductList } from './components/ProductList'
import type { Cart } from './domain/cart'
import { listProducts } from './domain/catalog'
import { systemClock, type Clock } from './domain/clock'
import { loadCart, saveCart, type KeyValueStorage } from './domain/storage'

interface AppProps {
  storage?: KeyValueStorage
  clock?: Clock
}

function App({ storage = window.localStorage, clock = systemClock }: AppProps) {
  const [cart, setCart] = useState(() => loadCart(storage, listProducts(), clock))
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    saveCart(storage, cart)
  }, [storage, cart])

  function update(change: (current: Cart) => Cart) {
    try {
      setCart(change(cart))
      setError(null)
    } catch (caught) {
      setError((caught as Error).message)
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Leve3</h1>
        <p className="tagline">Moda para o dia a dia. Leve 3, pague 2!</p>
        <p className="cart-count">Carrinho ({cart.itemCount()})</p>
      </header>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <main className="layout">
        <ProductList products={listProducts()} onAdd={(id) => update((current) => current.add(id))} />
        <aside>
          <CartPanel
            cart={cart}
            onChangeQuantity={(id, quantity) => update((current) => current.changeQuantity(id, quantity))}
            onRemove={(id) => update((current) => current.remove(id))}
          />
          {!cart.isEmpty() && (
            <CouponField
              couponCode={cart.couponCode}
              onApply={(code) => setCart(cart.applyCoupon(code))}
              onRemove={() => setCart(cart.removeCoupon())}
            />
          )}
        </aside>
      </main>
    </div>
  )
}

export default App
