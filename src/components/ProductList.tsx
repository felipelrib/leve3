import { useState } from 'react'
import {
  CATEGORIES,
  filterByCategory,
  searchByName,
  sortByPrice,
  type Category,
  type PriceOrder,
  type Product,
} from '../domain/catalog'
import { formatBRL } from '../domain/money'

interface ProductListProps {
  products: readonly Product[]
  onAdd: (productId: string) => void
}

type SortOption = 'none' | PriceOrder

export function ProductList({ products, onAdd }: ProductListProps) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<Category | ''>('')
  const [sort, setSort] = useState<SortOption>('none')

  const found = searchByName(query, products)
  const inCategory = category ? filterByCategory(category, found) : found
  const visible = sort === 'none' ? inCategory : sortByPrice(sort, inCategory)

  return (
    <section className="products" aria-labelledby="products-title">
      <h2 id="products-title">Produtos</h2>
      <div className="filters">
        <label>
          Buscar
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
        <label>
          Categoria
          <select value={category} onChange={(event) => setCategory(event.target.value as Category | '')}>
            <option value="">Todas</option>
            {CATEGORIES.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Ordenar
          <select value={sort} onChange={(event) => setSort(event.target.value as SortOption)}>
            <option value="none">Destaques</option>
            <option value="asc">Menor preço</option>
            <option value="desc">Maior preço</option>
          </select>
        </label>
      </div>
      {visible.length === 0 ? (
        <p>Nenhum produto encontrado.</p>
      ) : (
        <ul className="product-grid">
          {visible.map((product) => (
            <li key={product.id} className="product-card" aria-label={product.name}>
              <span className="product-category">{product.category}</span>
              <h3>{product.name}</h3>
              <p className="product-price">{formatBRL(product.price)}</p>
              <button type="button" onClick={() => onAdd(product.id)}>
                Adicionar ao carrinho
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
