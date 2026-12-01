import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { CouponField } from './CouponField'

describe('CouponField', () => {
  it('applies the typed code', async () => {
    const onApply = vi.fn()
    render(<CouponField couponCode={null} onApply={onApply} onRemove={vi.fn()} />)

    await userEvent.type(screen.getByLabelText('Cupom de desconto'), 'dez')
    await userEvent.click(screen.getByRole('button', { name: 'Aplicar' }))

    expect(onApply).toHaveBeenCalledWith('dez')
  })

  it('shows why a code was rejected', async () => {
    const onApply = vi.fn(() => {
      throw new Error('Cupom inválido: GRATIS')
    })
    render(<CouponField couponCode={null} onApply={onApply} onRemove={vi.fn()} />)

    await userEvent.type(screen.getByLabelText('Cupom de desconto'), 'GRATIS{Enter}')

    expect(screen.getByRole('alert')).toHaveTextContent('Cupom inválido: GRATIS')
  })

  it('shows the applied coupon instead of the field', () => {
    render(<CouponField couponCode="DEZ" onApply={vi.fn()} onRemove={vi.fn()} />)

    expect(screen.getByText('Cupom DEZ aplicado.')).toBeInTheDocument()
  })

  it('asks to remove the applied coupon', async () => {
    const onRemove = vi.fn()
    render(<CouponField couponCode="DEZ" onApply={vi.fn()} onRemove={onRemove} />)

    await userEvent.click(screen.getByRole('button', { name: 'Remover cupom' }))

    expect(onRemove).toHaveBeenCalled()
  })
})
