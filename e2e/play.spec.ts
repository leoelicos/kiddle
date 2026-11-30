import { expect, test } from '@playwright/test'
import { letterButton, startGame } from './helpers.ts'

test('shows the start screen with tiles, timer, keyboard and stats', async ({ page }) => {
  await page.goto('./')
  await expect(page.getByRole('heading', { name: 'Kiddle' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Start', exact: true })).toBeVisible()
  await expect(page.getByRole('status')).toHaveText('Tap Start to play')
  await expect(page.getByRole('timer')).toHaveText('10')
  await expect(page.getByLabel('Letter 1 of 4, blank')).toHaveText('_')
  await expect(page.getByLabel('Letter 4 of 4, blank')).toHaveText('_')
  await expect(page.getByRole('group', { name: 'On-screen keyboard' })).toBeVisible()
  await expect(letterButton(page, 'A')).toBeVisible()
  await expect(page.getByText('0 wins')).toBeVisible()
  await expect(page.getByText('0 losses')).toBeVisible()
})

test('can be won with the physical keyboard', async ({ page }) => {
  await startGame(page, 'book')
  await page.keyboard.press('b')
  await page.keyboard.press('o')
  await page.keyboard.press('k')
  await expect(page.getByRole('status')).toHaveText('You win!')
  await expect(page.getByLabel('Letter 1 of 4, B')).toHaveText('b')
  await expect(page.getByLabel('Letter 2 of 4, O')).toHaveText('o')
  await expect(page.getByLabel('Letter 4 of 4, K')).toHaveText('k')
  await expect(page.getByText('1 wins')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Play again' })).toBeEnabled()
})

test('can be won with the on-screen keyboard', async ({ page }) => {
  await startGame(page, 'tree')
  await letterButton(page, 'T').click()
  await letterButton(page, 'R').click()
  await letterButton(page, 'E').click()
  await expect(page.getByRole('status')).toHaveText('You win!')
  await expect(page.getByRole('button', { name: 'T, in the word' })).toBeVisible()
})

test('loses when the timer runs out and reveals the word', async ({ page }) => {
  await startGame(page, 'book', 1)
  await expect(page.getByRole('status')).toHaveText('Time up! It was "book"', { timeout: 4000 })
  await expect(page.getByText('1 losses')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Try again' })).toBeEnabled()
})

test('persists wins across reload and resets them', async ({ page }) => {
  await startGame(page, 'book')
  await page.keyboard.press('b')
  await page.keyboard.press('o')
  await page.keyboard.press('k')
  await expect(page.getByText('1 wins')).toBeVisible()
  await page.reload()
  await expect(page.getByText('1 wins')).toBeVisible()
  await expect(page.getByRole('status')).toHaveText('Tap Start to play')
  await page.getByRole('button', { name: 'Reset wins and losses' }).click()
  await expect(page.getByText('0 wins')).toBeVisible()
  await expect(page.getByText('0 losses')).toBeVisible()
  await page.reload()
  await expect(page.getByText('0 wins')).toBeVisible()
})

test('help modal opens, traps focus, and closes on Escape', async ({ page }) => {
  await page.goto('./')
  const help = page.getByRole('button', { name: 'How to play' })
  await help.click()
  const dialog = page.getByRole('dialog', { name: 'How to play' })
  await expect(dialog).toBeVisible()
  await expect(page.getByRole('button', { name: 'Got it' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(help).toBeFocused()
})
