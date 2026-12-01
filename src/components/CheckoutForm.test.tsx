import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Cart } from '../domain/cart'
import { CheckoutValidationError, EmptyCartError } from '../domain/checkout'
import { aProduct } from '../test/builders'
import { CheckoutForm } from './CheckoutForm'

const shirt = aProduct({ id: 'shirt', name: 'Camiseta', price: 4990 })
const cart = Cart.empty([shirt]).add('shirt')

async function fillIn(name: string, email: string, cep: string) {
  await userEvent.type(screen.getByLabelText('Nome completo'), name)
  await userEvent.type(screen.getByLabelText('E-mail'), email)
  await userEvent.type(screen.getByLabelText('CEP'), cep)
}

describe('CheckoutForm', () => {
  it('submits the customer data', async () => {
    const onSubmit = vi.fn()
    render(<CheckoutForm cart={cart} onSubmit={onSubmit} onBack={vi.fn()} />)

    await fillIn('Maria da Silva', 'maria@example.com', '30130-010')
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar pedido' }))

    expect(onSubmit).toHaveBeenCalledWith({ name: 'Maria da Silva', email: 'maria@example.com', cep: '30130-010' })
  })

  it('shows the validation message next to each invalid field', async () => {
    const onSubmit = vi.fn(() => {
      throw new CheckoutValidationError({ email: 'Informe um e-mail válido.' })
    })
    render(<CheckoutForm cart={cart} onSubmit={onSubmit} onBack={vi.fn()} />)

    await userEvent.click(screen.getByRole('button', { name: 'Confirmar pedido' }))

    expect(screen.getByLabelText('E-mail')).toHaveAccessibleDescription('Informe um e-mail válido.')
  })

  it('shows any other checkout failure as an alert', async () => {
    const onSubmit = vi.fn(() => {
      throw new EmptyCartError()
    })
    render(<CheckoutForm cart={cart} onSubmit={onSubmit} onBack={vi.fn()} />)

    await userEvent.click(screen.getByRole('button', { name: 'Confirmar pedido' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Seu carrinho está vazio.')
  })

  it('updates the shipping as soon as a valid CEP is typed', async () => {
    render(<CheckoutForm cart={cart} onSubmit={vi.fn()} onBack={vi.fn()} />)

    await userEvent.type(screen.getByLabelText('CEP'), '30130-010')

    expect(screen.getByText('Frete').nextElementSibling).toHaveTextContent('R$ 15,00')
  })

  it('goes back to the store', async () => {
    const onBack = vi.fn()
    render(<CheckoutForm cart={cart} onSubmit={vi.fn()} onBack={onBack} />)

    await userEvent.click(screen.getByRole('button', { name: 'Voltar às compras' }))

    expect(onBack).toHaveBeenCalled()
  })
})
