export interface Customer {
  name: string
  email: string
  cep: string
}

export type CustomerErrors = Partial<Record<keyof Customer, string>>

function validateName(name: string): string | undefined {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) {
    return 'Informe seu nome.'
  }
  if (words.length < 2) {
    return 'Informe nome e sobrenome.'
  }
  return undefined
}

/** Returns one message per invalid field; an empty object means the customer is valid. */
export function validateCustomer(customer: Customer): CustomerErrors {
  const errors: CustomerErrors = {}
  const nameError = validateName(customer.name)
  if (nameError) {
    errors.name = nameError
  }
  return errors
}
