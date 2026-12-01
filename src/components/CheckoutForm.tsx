import { useState, type FormEvent } from 'react'
import type { Cart } from '../domain/cart'
import { CheckoutValidationError, type Customer, type CustomerErrors } from '../domain/checkout'
import { summarize } from '../domain/summary'
import { SummaryTable } from './SummaryTable'

interface CheckoutFormProps {
  cart: Cart
  /** Places the order; throws CheckoutValidationError for invalid data. */
  onSubmit: (customer: Customer) => void
  onBack: () => void
}

const FIELDS: { name: keyof Customer; label: string; type: string; autoComplete: string }[] = [
  { name: 'name', label: 'Nome completo', type: 'text', autoComplete: 'name' },
  { name: 'email', label: 'E-mail', type: 'email', autoComplete: 'email' },
  { name: 'cep', label: 'CEP', type: 'text', autoComplete: 'postal-code' },
]

export function CheckoutForm({ cart, onSubmit, onBack }: CheckoutFormProps) {
  const [customer, setCustomer] = useState<Customer>({ name: '', email: '', cep: '' })
  const [errors, setErrors] = useState<CustomerErrors>({})
  const [failure, setFailure] = useState<string | null>(null)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    try {
      onSubmit(customer)
    } catch (caught) {
      if (caught instanceof CheckoutValidationError) {
        setErrors(caught.errors)
        setFailure(null)
      } else {
        setFailure((caught as Error).message)
      }
    }
  }

  return (
    <section className="checkout" aria-labelledby="checkout-title">
      <h2 id="checkout-title">Finalizar compra</h2>
      <div className="layout">
        <form className="panel checkout-form" onSubmit={handleSubmit} noValidate>
          {FIELDS.map((field) => (
            <div key={field.name} className="field">
              <label>
                {field.label}
                <input
                  type={field.type}
                  autoComplete={field.autoComplete}
                  value={customer[field.name]}
                  aria-invalid={errors[field.name] ? true : undefined}
                  aria-describedby={errors[field.name] ? `${field.name}-error` : undefined}
                  onChange={(event) => setCustomer({ ...customer, [field.name]: event.target.value })}
                />
              </label>
              {errors[field.name] && (
                <span id={`${field.name}-error`} className="error">
                  {errors[field.name]}
                </span>
              )}
            </div>
          ))}
          {failure && (
            <p role="alert" className="error">
              {failure}
            </p>
          )}
          <div className="actions">
            <button type="button" className="secondary" onClick={onBack}>
              Voltar às compras
            </button>
            <button type="submit">Confirmar pedido</button>
          </div>
        </form>
        <aside className="panel">
          <h3>Resumo do pedido</h3>
          <SummaryTable summary={summarize(cart, customer.cep)} couponCode={cart.couponCode} />
        </aside>
      </div>
    </section>
  )
}
