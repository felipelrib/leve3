import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App'

describe('App', () => {
  it('shows the store name', () => {
    render(<App />)

    expect(screen.getByRole('heading', { name: 'Leve3' })).toBeInTheDocument()
  })
})
