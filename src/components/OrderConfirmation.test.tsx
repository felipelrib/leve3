import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { anOrder, aCustomer } from '../test/builders'
import { OrderConfirmation } from './OrderConfirmation'

describe('OrderConfirmation', () => {
  it('shows the order number', () => {
    render(<OrderConfirmation order={anOrder({ number: '#0042' })} onContinue={vi.fn()} />)

    expect(screen.getByRole('heading', { name: 'Pedido #0042 confirmado!' })).toBeInTheDocument()
  })

  it('thanks the customer by name', () => {
    const order = anOrder({ customer: aCustomer({ name: 'João Souza' }) })
    render(<OrderConfirmation order={order} onContinue={vi.fn()} />)

    expect(screen.getByText(/Obrigado, João Souza/)).toBeInTheDocument()
  })

  it('lets the customer continue shopping', async () => {
    const onContinue = vi.fn()
    render(<OrderConfirmation order={anOrder()} onContinue={onContinue} />)

    await userEvent.click(screen.getByRole('button', { name: 'Continuar comprando' }))

    expect(onContinue).toHaveBeenCalled()
  })
})
