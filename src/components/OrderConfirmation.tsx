import type { Order } from '../domain/orders'
import { SummaryTable } from './SummaryTable'

interface OrderConfirmationProps {
  order: Order
  onContinue: () => void
}

export function OrderConfirmation({ order, onContinue }: OrderConfirmationProps) {
  return (
    <section className="panel confirmation" aria-labelledby="confirmation-title">
      <h2 id="confirmation-title">Pedido {order.number} confirmado!</h2>
      <p>
        Obrigado, {order.customer.name}. Enviamos os detalhes para {order.customer.email}.
      </p>
      <ul>
        {order.lines.map((line) => (
          <li key={line.productId}>
            {line.quantity} × {line.name}
          </li>
        ))}
      </ul>
      <SummaryTable summary={order.summary} couponCode={order.couponCode} />
      <button type="button" onClick={onContinue}>
        Continuar comprando
      </button>
    </section>
  )
}
