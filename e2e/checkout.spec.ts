import { expect, test } from '@playwright/test'
import { expectCartCount, goToCheckout, summaryValue } from './helpers.ts'

test('places an order and shows its number', async ({ page }) => {
  await goToCheckout(page, 'Vestido Floral Midi')

  await page.getByLabel('Nome completo').fill('Maria da Silva')
  await page.getByLabel('E-mail').fill('maria@example.com')
  await page.getByLabel('CEP').fill('30130-010')
  await expect(summaryValue(page, 'Frete')).toHaveText('R$ 15,00')
  await page.getByRole('button', { name: 'Confirmar pedido' }).click()

  await expect(page.getByRole('heading', { name: 'Pedido #0001 confirmado!' })).toBeVisible()
  await expectCartCount(page, 0)
  await page.getByRole('button', { name: 'Meus pedidos' }).click()
  await expect(page.getByRole('cell', { name: '#0001' })).toBeVisible()
})

test('shows validation errors and keeps the cart when the data is invalid', async ({ page }) => {
  await goToCheckout(page, 'Boné Aba Curva')

  await page.getByLabel('Nome completo').fill('Maria')
  await page.getByLabel('E-mail').fill('maria@')
  await page.getByLabel('CEP').fill('123')
  await page.getByRole('button', { name: 'Confirmar pedido' }).click()

  await expect(page.getByText('Informe nome e sobrenome.')).toBeVisible()
  await expect(page.getByText('Informe um e-mail válido.')).toBeVisible()
  await expect(page.getByText('Informe um CEP válido (12345-678).')).toBeVisible()
  await expectCartCount(page, 1)
})
