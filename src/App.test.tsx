import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from './App'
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

    expect(screen.getByText('Carrinho (2)')).toBeInTheDocument()
  })

  it('keeps the cart after the page is reloaded', async () => {
    const storage = new MemoryStorage()
    const { unmount } = render(<App storage={storage} />)
    await addToCart('Boné Aba Curva')
    unmount()

    render(<App storage={storage} />)

    expect(screen.getByText('Carrinho (1)')).toBeInTheDocument()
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
