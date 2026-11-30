import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { startGame } from './helpers.ts'

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

async function expectNoAxeViolations(page: import('@playwright/test').Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze()
  expect(
    results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`),
  ).toEqual([])
}

test.describe('accessibility', () => {
  test.use({ reducedMotion: 'reduce' })

  test('start screen has no axe violations', async ({ page }) => {
    await page.goto('./')
    await expect(page.getByRole('heading', { name: 'Kiddle' })).toBeVisible()
    await expectNoAxeViolations(page)
  })

  test('playing state and help dialog have no axe violations', async ({ page }) => {
    await startGame(page, 'book')
    await expectNoAxeViolations(page)
    await page.getByRole('button', { name: 'How to play' }).click()
    await expect(page.getByRole('dialog', { name: 'How to play' })).toBeVisible()
    await expectNoAxeViolations(page)
  })

  test('win and lose screens have no axe violations', async ({ page }) => {
    await startGame(page, 'book')
    await page.keyboard.press('b')
    await page.keyboard.press('o')
    await page.keyboard.press('k')
    await expect(page.getByRole('status')).toHaveText('You win!')
    await expectNoAxeViolations(page)

    await page.getByRole('button', { name: 'Play again' }).click()
    await expect(page.getByRole('status')).toHaveText('Guess the letters!')
    // Fast-forward with the real clock would take 10s; use Playwright clock on a fresh load.
  })

  test('lose screen has no axe violations', async ({ page }) => {
    await startGame(page, 'book', 1)
    await expect(page.getByRole('status')).toHaveText('Time up! It was "book"', { timeout: 4000 })
    await expectNoAxeViolations(page)
  })

  test('honours reduced motion by disabling animations and transitions', async ({ page }) => {
    await page.goto('./')
    const motion = await page.locator('.tile').first().evaluate((el) => {
      const style = getComputedStyle(el)
      return {
        animation: style.animationName,
        duration: style.transitionDuration,
      }
    })
    expect(motion.animation === 'none' || motion.animation === '').toBe(true)
    const durations = motion.duration.split(',').map((value) => value.trim())
    for (const duration of durations) {
      expect(Number.parseFloat(duration) === 0).toBe(true)
    }
  })
})
