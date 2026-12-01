import type { Cart } from '../domain/cart'
import { formatBRL } from '../domain/money'
import { summarize } from '../domain/summary'
import { SummaryTable } from './SummaryTable'

interface CartPanelProps {
  cart: Cart
  onChangeQuantity: (productId: string, quantity: number) => void
  onRemove: (productId: string) => void
}

export function CartPanel({ cart, onChangeQuantity, onRemove }: CartPanelProps) {
  if (cart.isEmpty()) {
    return (
      <section className="panel cart" aria-labelledby="cart-title">
        <h2 id="cart-title">Carrinho</h2>
        <p>Seu carrinho está vazio.</p>
      </section>
    )
  }

  return (
    <section className="panel cart" aria-labelledby="cart-title">
      <h2 id="cart-title">Carrinho</h2>
      <ul className="cart-lines">
        {cart.lines().map(({ product, quantity }) => (
          <li key={product.id} aria-label={`${product.name} no carrinho`}>
            <span className="line-name">{product.name}</span>
            <span className="line-quantity">
              <button
                type="button"
                className="secondary"
                aria-label={`Diminuir ${product.name}`}
                disabled={quantity === 1}
                onClick={() => onChangeQuantity(product.id, quantity - 1)}
              >
                −
              </button>
              <output aria-label={`Quantidade de ${product.name}`}>{quantity}</output>
              <button
                type="button"
                className="secondary"
                aria-label={`Aumentar ${product.name}`}
                onClick={() => onChangeQuantity(product.id, quantity + 1)}
              >
                +
              </button>
            </span>
            <span className="line-total">{formatBRL(product.price * quantity)}</span>
            <button type="button" className="secondary" onClick={() => onRemove(product.id)}>
              Remover
            </button>
          </li>
        ))}
      </ul>
      <SummaryTable summary={summarize(cart)} couponCode={cart.couponCode} />
    </section>
  )
}
