import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { anOrder } from '../test/builders'
import { OrderHistoryPage } from './OrderHistoryPage'

describe('OrderHistoryPage', () => {
  it('tells the customer when there are no orders yet', () => {
    render(<OrderHistoryPage orders={[]} />)

    expect(screen.getByText('Você ainda não fez pedidos.')).toBeInTheDocument()
  })

  it('shows the number, date, item count and total of each order', () => {
    const order = anOrder({
      number: '#0003',
      placedAt: '2026-12-01T13:00:00.000Z',
      lines: [{ productId: 'shirt', name: 'Camiseta', unitPrice: 4990, quantity: 2 }],
      summary: { subtotal: 9980, promotionDiscount: 0, couponDiscount: 0, shipping: 1500, total: 11480 },
    })
    render(<OrderHistoryPage orders={[order]} />)

    const cells = within(screen.getAllByRole('row')[1]).getAllByRole('cell')
    expect(cells.map((cell) => cell.textContent)).toEqual(['#0003', '01/12/2026', '2', 'R$ 114,80'])
  })
})
