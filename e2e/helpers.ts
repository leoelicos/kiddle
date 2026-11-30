import { expect, type Page } from '@playwright/test'

export async function assertNoHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(() => {
    const root = document.documentElement
    const body = document.body
    const app = document.querySelector('.app')
    return {
      html: root.scrollWidth - root.clientWidth,
      body: body.scrollWidth - body.clientWidth,
      app: app ? app.scrollWidth - app.clientWidth : 0,
    }
  })
  expect(overflow.html, `html overflowed by ${overflow.html}px`).toBeLessThanOrEqual(1)
  expect(overflow.body, `body overflowed by ${overflow.body}px`).toBeLessThanOrEqual(1)
  expect(overflow.app, `app overflowed by ${overflow.app}px`).toBeLessThanOrEqual(1)
}

export async function startGame(page: Page, word = 'book', time?: number) {
  const params = new URLSearchParams({ word })
  if (time !== undefined) params.set('time', String(time))
  await page.goto(`./?${params.toString()}`)
  await expect(page.getByRole('heading', { name: 'Kiddle' })).toBeVisible()
  await page.getByRole('button', { name: 'Start', exact: true }).click()
  await expect(page.getByRole('status')).toHaveText('Guess the letters!')
}

export function letterButton(page: Page, letter: string) {
  return page.getByRole('button', { name: letter, exact: true })
}

export function isDesktop(projectName: string) {
  return projectName === 'desktop'
}
