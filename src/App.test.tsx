import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from './App'
import { fixedClock } from './test/builders'
import { MemoryStorage } from './test/memoryStorage'

function addToCart(productName: string) {
  const card = screen.getByRole('listitem', { name: productName })
  return userEvent.click(within(card).getByRole('button', { name: 'Adicionar ao carrinho' }))
}

describe('App', () => {
  it('shows the store name', () => {
    render(<App storage={new MemoryStorage()} />)

    expect(screen.getByRole('heading', { name: 'Leve3' })).toBeInTheDocument()
  })

  it('counts the products added to the cart', async () => {
    render(<App storage={new MemoryStorage()} />)

    await addToCart('Boné Aba Curva')
    await addToCart('Boné Aba Curva')

    expect(screen.getByRole('button', { name: 'Carrinho (2)' })).toBeInTheDocument()
  })

  it('keeps the cart after the page is reloaded', async () => {
    const storage = new MemoryStorage()
    const { unmount } = render(<App storage={storage} />)
    await addToCart('Boné Aba Curva')
    unmount()

    render(<App storage={storage} />)

    expect(screen.getByRole('button', { name: 'Carrinho (1)' })).toBeInTheDocument()
  })
})

describe('App cart panel', () => {
  it('shows the promotion discount after adding three items', async () => {
    render(<App storage={new MemoryStorage()} />)

    await addToCart('Kit de Meias Coloridas')
    await addToCart('Boné Aba Curva')
    await addToCart('Camiseta Básica Branca')

    expect(screen.getByText('Leve 3, pague 2').nextElementSibling).toHaveTextContent('-R$ 29,90')
  })

  it('removes a product from the cart', async () => {
    render(<App storage={new MemoryStorage()} />)
    await addToCart('Boné Aba Curva')

    await userEvent.click(screen.getByRole('button', { name: 'Remover' }))

    expect(screen.getByText('Seu carrinho está vazio.')).toBeInTheDocument()
  })

  it('warns when the customer asks for more units than the stock', async () => {
    render(<App storage={new MemoryStorage()} />)
    await addToCart('Vestido Preto Básico')
    await addToCart('Vestido Preto Básico')
    await addToCart('Vestido Preto Básico')
    await addToCart('Vestido Preto Básico')

    await userEvent.click(screen.getByRole('button', { name: 'Aumentar Vestido Preto Básico' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Estoque insuficiente')
  })
})

describe('App coupon', () => {
  it('applies a valid coupon to the cart total', async () => {
    render(<App storage={new MemoryStorage()} />)
    await addToCart('Calça Jeans Reta')

    await userEvent.type(screen.getByLabelText('Cupom de desconto'), 'MENOS20{Enter}')

    expect(screen.getByText('Cupom MENOS20').nextElementSibling).toHaveTextContent('-R$ 20,00')
  })

  it('rejects the expired VERAO coupon', async () => {
    render(<App storage={new MemoryStorage()} clock={fixedClock('2026-12-01T10:00:00-03:00')} />)
    await addToCart('Calça Jeans Reta')

    await userEvent.type(screen.getByLabelText('Cupom de desconto'), 'verao{Enter}')

    expect(screen.getByRole('alert')).toHaveTextContent('O cupom VERAO expirou.')
  })

  it('removes the applied coupon', async () => {
    render(<App storage={new MemoryStorage()} />)
    await addToCart('Calça Jeans Reta')
    await userEvent.type(screen.getByLabelText('Cupom de desconto'), 'DEZ{Enter}')

    await userEvent.click(screen.getByRole('button', { name: 'Remover cupom' }))

    expect(screen.queryByText('Cupom DEZ')).not.toBeInTheDocument()
  })
})

describe('App checkout', () => {
  async function goToCheckout() {
    render(<App storage={new MemoryStorage()} />)
    await addToCart('Boné Aba Curva')
    await userEvent.click(screen.getByRole('button', { name: 'Finalizar compra' }))
  }

  it('confirms the order with its number', async () => {
    await goToCheckout()

    await userEvent.type(screen.getByLabelText('Nome completo'), 'Maria da Silva')
    await userEvent.type(screen.getByLabelText('E-mail'), 'maria@example.com')
    await userEvent.type(screen.getByLabelText('CEP'), '30130-010')
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar pedido' }))

    expect(screen.getByRole('heading', { name: 'Pedido #0001 confirmado!' })).toBeInTheDocument()
  })

  it('shows what is wrong with the customer data', async () => {
    await goToCheckout()

    await userEvent.type(screen.getByLabelText('Nome completo'), 'Maria')
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar pedido' }))

    expect(screen.getByLabelText('Nome completo')).toHaveAccessibleDescription('Informe nome e sobrenome.')
  })

  it('goes back to the store from the checkout', async () => {
    await goToCheckout()

    await userEvent.click(screen.getByRole('button', { name: 'Voltar às compras' }))

    expect(screen.getByRole('heading', { name: 'Produtos' })).toBeInTheDocument()
  })
})

describe('App order history', () => {
  it('lists the placed order under Meus pedidos', async () => {
    const storage = new MemoryStorage()
    render(<App storage={storage} />)
    await addToCart('Boné Aba Curva')
    await userEvent.click(screen.getByRole('button', { name: 'Finalizar compra' }))
    await userEvent.type(screen.getByLabelText('Nome completo'), 'Maria da Silva')
    await userEvent.type(screen.getByLabelText('E-mail'), 'maria@example.com')
    await userEvent.type(screen.getByLabelText('CEP'), '01310-100')
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar pedido' }))

    await userEvent.click(screen.getByRole('button', { name: 'Meus pedidos' }))

    expect(screen.getByRole('cell', { name: '#0001' })).toBeInTheDocument()
  })

  it('empties the cart once the order is placed', async () => {
    render(<App storage={new MemoryStorage()} />)
    await addToCart('Boné Aba Curva')
    await userEvent.click(screen.getByRole('button', { name: 'Finalizar compra' }))
    await userEvent.type(screen.getByLabelText('Nome completo'), 'Maria da Silva')
    await userEvent.type(screen.getByLabelText('E-mail'), 'maria@example.com')
    await userEvent.type(screen.getByLabelText('CEP'), '01310-100')
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar pedido' }))

    await userEvent.click(screen.getByRole('button', { name: 'Continuar comprando' }))

    expect(screen.getByText('Seu carrinho está vazio.')).toBeInTheDocument()
  })
})
