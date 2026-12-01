import { isValidCep } from './shipping'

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

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validateEmail(email: string): string | undefined {
  if (email.trim() === '') {
    return 'Informe seu e-mail.'
  }
  return EMAIL_PATTERN.test(email.trim()) ? undefined : 'Informe um e-mail válido.'
}

function validateCepField(cep: string): string | undefined {
  return isValidCep(cep) ? undefined : 'Informe um CEP válido (12345-678).'
}

/** Returns one message per invalid field; an empty object means the customer is valid. */
export function validateCustomer(customer: Customer): CustomerErrors {
  const errors: CustomerErrors = {}
  const nameError = validateName(customer.name)
  if (nameError) {
    errors.name = nameError
  }
  const emailError = validateEmail(customer.email)
  if (emailError) {
    errors.email = emailError
  }
  const cepError = validateCepField(customer.cep)
  if (cepError) {
    errors.cep = cepError
  }
  return errors
}
