import { expect, test } from '@playwright/test'
import { addToCart, summaryValue } from './helpers.ts'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await addToCart(page, 'Calça Jeans Reta')
})

test('applies a valid coupon to the total', async ({ page }) => {
  await page.getByLabel('Cupom de desconto').fill('dez')
  await page.getByRole('button', { name: 'Aplicar' }).click()

  await expect(page.getByText('Cupom DEZ aplicado.')).toBeVisible()
  await expect(summaryValue(page, 'Cupom DEZ')).toHaveText('-R$ 15,99')
  await expect(summaryValue(page, 'Total')).toHaveText('R$ 143,91')
})

test('rejects an unknown coupon', async ({ page }) => {
  await page.getByLabel('Cupom de desconto').fill('GRATIS')
  await page.getByRole('button', { name: 'Aplicar' }).click()

  await expect(page.getByRole('alert')).toHaveText('Cupom inválido: GRATIS')
  await expect(summaryValue(page, 'Total')).toHaveText('R$ 159,90')
})
