import { expect, test } from '@playwright/test'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { isDesktop, startGame } from './helpers.ts'

const OUT_DIR = process.env.SCREENSHOT_DIR ?? '/workspace/report-kiddle'

test('write 320 and 1280 screenshots', async ({ page }) => {
  test.skip(!process.env.SCREENSHOTS, 'Set SCREENSHOTS=1 to write report screenshots')
  test.skip(!isDesktop(test.info().project.name), 'screenshots run once on the desktop project')
  await mkdir(OUT_DIR, { recursive: true })

  await page.setViewportSize({ width: 320, height: 720 })
  await startGame(page, 'book')
  await page.getByRole('button', { name: 'B', exact: true }).click()
  await expect(page.getByLabel('Letter 1 of 4, B')).toBeVisible()
  await page.screenshot({
    path: path.join(OUT_DIR, 'kiddle-320.png'),
    fullPage: true,
  })

  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('./?word=book')
  await page.getByRole('button', { name: 'Start', exact: true }).click()
  await page.getByRole('button', { name: 'B', exact: true }).click()
  await expect(page.getByRole('status')).toHaveText('Guess the letters!')
  await page.screenshot({
    path: path.join(OUT_DIR, 'kiddle-1280.png'),
    fullPage: true,
  })
})
