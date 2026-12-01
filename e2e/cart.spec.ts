import { expect, test } from '@playwright/test'
import { addToCart, expectCartCount, summaryValue } from './helpers.ts'

test('adds products to the cart and shows the total', async ({ page }) => {
  await page.goto('/')

  await addToCart(page, 'Boné Aba Curva')
  await addToCart(page, 'Kit de Meias Coloridas')

  await expectCartCount(page, 2)
  await expect(summaryValue(page, 'Subtotal')).toHaveText('R$ 69,80')
  await expect(summaryValue(page, 'Total')).toHaveText('R$ 69,80')
})
