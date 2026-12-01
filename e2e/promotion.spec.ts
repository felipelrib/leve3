import { expect, test } from '@playwright/test'
import { addToCart, summaryValue } from './helpers.ts'

test('gives the cheapest of three items for free', async ({ page }) => {
  await page.goto('/')

  await addToCart(page, 'Camiseta Básica Branca')
  await addToCart(page, 'Boné Aba Curva')
  await addToCart(page, 'Kit de Meias Coloridas')

  await expect(summaryValue(page, 'Leve 3, pague 2')).toHaveText('-R$ 29,90')
  await expect(summaryValue(page, 'Total')).toHaveText('R$ 89,80')
})
