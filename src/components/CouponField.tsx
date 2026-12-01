import { useState, type FormEvent } from 'react'

interface CouponFieldProps {
  couponCode: string | null
  /** Applies the code; throws an Error whose message explains a rejection. */
  onApply: (code: string) => void
  onRemove: () => void
}

export function CouponField({ couponCode, onApply, onRemove }: CouponFieldProps) {
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    try {
      onApply(code)
      setCode('')
      setError(null)
    } catch (caught) {
      setError((caught as Error).message)
    }
  }

  if (couponCode) {
    return (
      <div className="coupon">
        <p className="success">Cupom {couponCode} aplicado.</p>
        <button type="button" className="secondary" onClick={onRemove}>
          Remover cupom
        </button>
      </div>
    )
  }

  return (
    <form className="coupon" onSubmit={handleSubmit}>
      <label>
        Cupom de desconto
        <input value={code} onChange={(event) => setCode(event.target.value)} />
      </label>
      <button type="submit">Aplicar</button>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
    </form>
  )
}
