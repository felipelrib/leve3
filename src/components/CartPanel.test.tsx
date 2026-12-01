import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Cart } from '../domain/cart'
import { aProduct } from '../test/builders'
import { CartPanel } from './CartPanel'

const sock = aProduct({ id: 'sock', name: 'Meia', price: 2990 })
const shirt = aProduct({ id: 'shirt', name: 'Camiseta', price: 4990 })
const emptyCart = Cart.empty([sock, shirt])

function renderPanel(cart: Cart) {
  const handlers = { onChangeQuantity: vi.fn(), onRemove: vi.fn() }
  render(<CartPanel cart={cart} {...handlers} />)
  return handlers
}

function summaryValue(label: string) {
  return screen.getByText(label).nextElementSibling?.textContent
}

describe('CartPanel', () => {
  it('tells the customer when the cart is empty', () => {
    renderPanel(emptyCart)

    expect(screen.getByText('Seu carrinho está vazio.')).toBeInTheDocument()
  })

  it('shows each product with its quantity', () => {
    renderPanel(emptyCart.add('shirt', 2))

    expect(screen.getByLabelText('Quantidade de Camiseta')).toHaveTextContent('2')
  })

  it('asks to increase the quantity of a product', async () => {
    const { onChangeQuantity } = renderPanel(emptyCart.add('shirt', 2))

    await userEvent.click(screen.getByRole('button', { name: 'Aumentar Camiseta' }))

    expect(onChangeQuantity).toHaveBeenCalledWith('shirt', 3)
  })

  it('does not let the quantity go below one', () => {
    renderPanel(emptyCart.add('shirt'))

    expect(screen.getByRole('button', { name: 'Diminuir Camiseta' })).toBeDisabled()
  })

  it('asks to remove a product', async () => {
    const { onRemove } = renderPanel(emptyCart.add('sock').add('shirt'))

    const sockLine = screen.getByRole('listitem', { name: 'Meia no carrinho' })
    await userEvent.click(within(sockLine).getByRole('button', { name: 'Remover' }))

    expect(onRemove).toHaveBeenCalledWith('sock')
  })

  it('shows the subtotal and total', () => {
    renderPanel(emptyCart.add('shirt', 2))

    expect([summaryValue('Subtotal'), summaryValue('Total')]).toEqual(['R$ 99,80', 'R$ 99,80'])
  })

  it('shows the Leve 3, pague 2 discount when it applies', () => {
    renderPanel(emptyCart.add('sock').add('shirt', 2))

    expect(summaryValue('Leve 3, pague 2')).toBe('-R$ 29,90')
  })

  it('hides the promotion line below three items', () => {
    renderPanel(emptyCart.add('shirt', 2))

    expect(screen.queryByText('Leve 3, pague 2')).not.toBeInTheDocument()
  })
})
