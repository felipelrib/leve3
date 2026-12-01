import { expect, type Page } from '@playwright/test'

export async function addToCart(page: Page, productName: string) {
  await page.getByRole('listitem', { name: productName }).getByRole('button', { name: 'Adicionar ao carrinho' }).click()
}

export function summaryValue(page: Page, label: string) {
  return page.locator('.summary div').filter({ has: page.getByText(label, { exact: true }) }).locator('dd')
}

export async function expectCartCount(page: Page, count: number) {
  await expect(page.getByRole('button', { name: `Carrinho (${count})` })).toBeVisible()
}

export async function goToCheckout(page: Page, productName: string) {
  await page.goto('/')
  await addToCart(page, productName)
  await page.getByRole('button', { name: 'Finalizar compra' }).click()
}
