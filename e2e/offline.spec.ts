import { test, expect } from '@playwright/test'

// Vite disables the service worker in development. Run against the preview or
// published build with TEST_URL and a fresh context for each scenario.
test('restores the question and replays a cached pronunciation while offline', async ({
  browserName,
  page,
  context,
}) => {
  test.skip(
    !process.env.TEST_URL || browserName !== 'chromium',
    'Uses the built service worker and Chromium network emulation.',
  )
  await page.goto('./')
  await expect(page.locator('h1')).toHaveText('abundant')
  await page.waitForFunction(() => !!navigator.serviceWorker?.controller)
  await page.locator('.speaker').first().click()
  await expect
    .poll(() => page.evaluate(async () => (await caches.match('/audio/abundant.mp3'))?.status))
    .toBe(200)
  await page.locator('.save').first().click()
  await page.locator('.option').first().click()
  await expect(page.locator('.feedback')).toContainText('回答错误')
  await context.setOffline(true)
  try {
    await page.reload({ waitUntil: 'domcontentloaded' })
    await expect(page.locator('.feedback')).toContainText('回答错误')
    await expect(page.locator('.save').first()).toHaveAttribute('aria-pressed', 'true')
    const bytes = await page.evaluate(async () => {
      const response = await fetch('/audio/abundant.mp3', { headers: { Range: 'bytes=0-1' } })
      return {
        status: response.status,
        size: (await response.arrayBuffer()).byteLength,
        range: response.headers.get('Content-Range'),
      }
    })
    expect(bytes.status).toBe(206)
    expect(bytes.size).toBe(2)
    expect(bytes.range).toMatch(/^bytes 0-1\/\d+$/)
    const seconds = await page.evaluate(
      () =>
        new Promise<number>((resolve) => {
          const sound = new Audio('/audio/abundant.mp3')
          const fail = () => resolve(0)
          sound.onerror = fail
          sound.onended = () => resolve(sound.currentTime)
          sound.play().catch(fail)
          window.setTimeout(fail, 5000)
        }),
    )
    expect(seconds).toBeGreaterThan(0.5)
    await page.locator('.continue').click()
    await expect(page.locator('.question-count b')).toHaveText('02')
    await page.locator('nav a[href="#library"]').click()
    await page.locator('.books button').last().click()
    await page.locator('.search input').fill('hypothesis')
    await expect(page.locator('.row-word').first()).toContainText('hypothesis')
  } finally {
    await context.setOffline(false)
  }
})
