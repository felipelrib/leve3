import { formatBRL } from '../domain/money'
import type { Order } from '../domain/orders'

interface OrderHistoryPageProps {
  orders: readonly Order[]
}

const dateFormat = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo' })

export function OrderHistoryPage({ orders }: OrderHistoryPageProps) {
  return (
    <section className="panel history" aria-labelledby="history-title">
      <h2 id="history-title">Meus pedidos</h2>
      {orders.length === 0 ? (
        <p>Você ainda não fez pedidos.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th scope="col">Pedido</th>
              <th scope="col">Data</th>
              <th scope="col">Itens</th>
              <th scope="col">Total</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.number}>
                <td>{order.number}</td>
                <td>{dateFormat.format(new Date(order.placedAt))}</td>
                <td>{order.lines.reduce((count, line) => count + line.quantity, 0)}</td>
                <td>{formatBRL(order.summary.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
