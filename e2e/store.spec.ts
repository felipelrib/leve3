import { expect, test } from '@playwright/test'

test('opens the store with the product catalog', async ({ page }) => {
  await page.goto('/')

  await expect(page.getByRole('heading', { name: 'Leve3' })).toBeVisible()
  await expect(page.getByRole('heading', { level: 3 })).toHaveCount(10)
})
