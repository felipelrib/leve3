const THOUSANDS_SEPARATOR = /\B(?=(\d{3})+(?!\d))/g

export function formatBRL(cents: number): string {
  const sign = cents < 0 ? '-' : ''
  const absolute = Math.abs(cents)
  const reais = Math.floor(absolute / 100).toString().replace(THOUSANDS_SEPARATOR, '.')
  const centavos = (absolute % 100).toString().padStart(2, '0')
  return `${sign}R$ ${reais},${centavos}`
}

export class InvalidAmountError extends Error {
  constructor(value: number) {
    super(`Valor inválido: ${value}. Use um número inteiro de centavos maior ou igual a zero.`)
    this.name = 'InvalidAmountError'
  }
}

export function toCents(value: number): number {
  if (!Number.isInteger(value) || value < 0) {
    throw new InvalidAmountError(value)
  }
  return value
}
