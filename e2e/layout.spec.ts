import { expect, test } from '@playwright/test'
import { assertNoHorizontalScroll, isDesktop, letterButton, startGame } from './helpers.ts'

test('does not scroll horizontally at 320px, idle or playing', async ({ page }) => {
  test.skip(!isDesktop(test.info().project.name), 'viewport cases run once on the desktop project')
  await page.setViewportSize({ width: 320, height: 720 })
  await page.goto('./')
  await assertNoHorizontalScroll(page)
  await page.getByRole('button', { name: 'Start', exact: true }).click()
  await expect(page.getByRole('status')).toHaveText('Guess the letters!')
  await assertNoHorizontalScroll(page)
  await page.getByRole('button', { name: 'How to play' }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await assertNoHorizontalScroll(page)
})

test('fits a landscape phone without horizontal scroll', async ({ page }) => {
  test.skip(!isDesktop(test.info().project.name), 'viewport cases run once on the desktop project')
  await page.setViewportSize({ width: 667, height: 375 })
  await startGame(page, 'book')
  await expect(page.getByRole('group', { name: 'On-screen keyboard' })).toBeVisible()
  await expect(page.getByRole('group', { name: 'Word to guess' })).toBeVisible()
  await expect(letterButton(page, 'A')).toBeVisible()
  await assertNoHorizontalScroll(page)
})
