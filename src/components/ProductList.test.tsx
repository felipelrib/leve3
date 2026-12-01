import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { aProduct } from '../test/builders'
import { ProductList } from './ProductList'

const products = [
  aProduct({ id: 'shirt', name: 'Camiseta Azul', category: 'Camisetas', price: 4990 }),
  aProduct({ id: 'pants', name: 'Calça de Linho', category: 'Calças', price: 18990 }),
  aProduct({ id: 'cap', name: 'Boné', category: 'Acessórios', price: 3990 }),
]

function productNames() {
  return screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)
}

describe('ProductList', () => {
  it('shows every product with its price', () => {
    render(<ProductList products={products} onAdd={vi.fn()} />)

    expect(within(screen.getByRole('listitem', { name: 'Calça de Linho' })).getByText('R$ 189,90')).toBeInTheDocument()
  })

  it('narrows the list as the customer types a search', async () => {
    render(<ProductList products={products} onAdd={vi.fn()} />)

    await userEvent.type(screen.getByLabelText('Buscar'), 'calca')

    expect(productNames()).toEqual(['Calça de Linho'])
  })

  it('shows only the chosen category', async () => {
    render(<ProductList products={products} onAdd={vi.fn()} />)

    await userEvent.selectOptions(screen.getByLabelText('Categoria'), 'Acessórios')

    expect(productNames()).toEqual(['Boné'])
  })

  it('sorts products by the lowest price', async () => {
    render(<ProductList products={products} onAdd={vi.fn()} />)

    await userEvent.selectOptions(screen.getByLabelText('Ordenar'), 'Menor preço')

    expect(productNames()).toEqual(['Boné', 'Camiseta Azul', 'Calça de Linho'])
  })

  it('sorts products by the highest price', async () => {
    render(<ProductList products={products} onAdd={vi.fn()} />)

    await userEvent.selectOptions(screen.getByLabelText('Ordenar'), 'Maior preço')

    expect(productNames()).toEqual(['Calça de Linho', 'Camiseta Azul', 'Boné'])
  })

  it('tells the customer when nothing matches', async () => {
    render(<ProductList products={products} onAdd={vi.fn()} />)

    await userEvent.type(screen.getByLabelText('Buscar'), 'vestido')

    expect(screen.getByText('Nenhum produto encontrado.')).toBeInTheDocument()
  })

  it('adds the chosen product to the cart', async () => {
    const onAdd = vi.fn()
    render(<ProductList products={products} onAdd={onAdd} />)

    await userEvent.click(within(screen.getByRole('listitem', { name: 'Boné' })).getByRole('button'))

    expect(onAdd).toHaveBeenCalledWith('cap')
  })
})
