const CEP_PATTERN = /^(\d{5})-?(\d{3})$/

export class InvalidCepError extends Error {
  constructor(cep: string) {
    super(`CEP inválido: "${cep}". Use o formato 12345-678.`)
    this.name = 'InvalidCepError'
  }
}

/** Returns the CEP as 8 digits, accepting both "12345-678" and "12345678". */
export function normalizeCep(cep: string): string {
  const match = CEP_PATTERN.exec(cep.trim())
  if (!match) {
    throw new InvalidCepError(cep)
  }
  return match[1] + match[2]
}

export function isValidCep(cep: string): boolean {
  return CEP_PATTERN.test(cep.trim())
}
