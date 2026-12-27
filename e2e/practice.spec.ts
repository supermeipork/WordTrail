import { test, expect, type Page } from '@playwright/test'
import type { Learner } from '../src/learning'
import { readFile } from 'node:fs/promises'

async function profile(page: Page): Promise<Learner> {
  return page.evaluate(() => JSON.parse(localStorage.getItem('wordtrail.profile.v1')!))
}
async function nav(page: Page, view: string) {
  await page.locator('.site-nav a[href="#' + view + '"]').click()
}
async function settings(page: Page) {
  await page.locator('.nav-actions button:last-child').click()
  await expect(page.locator('.settings')).toBeVisible()
}
async function close(page: Page) {
  await page.locator('dialog .dialog-head button').click()
  await expect(page.locator('dialog')).toHaveCount(0)
}
async function mode(page: Page, index: number) {
  await page.locator('.mode-choice').click()
  await page.locator('dialog .picker-row').nth(index).click()
}
async function choose(page: Page, index: number) {
  await page.locator('.book-choice').click()
  await page.locator('dialog .exam-row').nth(index).click()
}
test.beforeEach(async ({ page }) => {
  page.setDefaultTimeout(9000)
  page.on('pageerror', (error) => {
    throw error
  })
  await page.goto('./', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('h1')).toHaveText('abundant')
  await expect(page.locator('.option')).toHaveCount(4)
  await page.evaluate(() => document.fonts.ready)
})

test('user can hear a word, ask for a hint, save it and retry a mistake', async ({ page }) => {
  await page.evaluate(() => {
    const play = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function () {
      this.addEventListener(
        'ended',
        () => {
          document.body.dataset.elapsed = String(this.currentTime)
        },
        { once: true },
      )
      return play.call(this)
    }
  })
  const audio = page.waitForResponse((r) => r.url().endsWith('/audio/abundant.mp3') && r.status() !== 0)
  await page.locator('.speaker').click()
  const clip = await audio
  expect([200, 206]).toContain(clip.status())
  expect(clip.headers()['content-type']).toContain('audio/mpeg')
  await expect
    .poll(async () => Number(await page.locator('body').getAttribute('data-elapsed')))
    .toBeGreaterThan(0.6)
  await expect(page.locator('.speaker')).not.toHaveClass(/playing/)
  await expect(page.locator('.toast')).not.toContainText('无法播放')
  await page.locator('.hint-link').click()
  await expect(page.locator('.hint-box')).toContainText('valley')
  await page.locator('.save').click()
  await page.locator('.option').first().click()
  await expect(page.locator('.feedback')).toContainText('回答错误')
  await expect(page.locator('.feedback')).toContainText('limited')
  await expect(page.locator('.feedback')).toContainText('丰富的，充足的')
  await page.reload()
  await expect(page.locator('.feedback')).toContainText('回答错误')
  await page.locator('.inspect').click()
  await expect(page.locator('.detail')).toContainText('an abundant supply')
  await close(page)
  await page.locator('.continue').click()
  await page.locator('.progress-row').click()
  await expect(page.locator('.history')).toContainText('使用了提示')
  await close(page)
  await nav(page, 'notebook')
  await expect(page.locator('.word-list li')).toHaveCount(1)
  await page.locator('.note-tabs button').nth(1).click()
  await expect(page.locator('.row-word')).toContainText('abundant')
  await page.locator('.word-controls .primary').click()
  await page.locator('.option').filter({ hasText: '丰富的，充足的' }).click()
  await expect(page.locator('.feedback')).toContainText('回答正确')
  await page.locator('.continue').click()
  await expect(page.locator('.summary')).toContainText('100%')
  await page.locator('.summary-actions .primary').click()
  await expect(page.locator('.question-count b')).toHaveText('02')
  await nav(page, 'stats')
  await expect(page.locator('.stat-totals dd').last()).toHaveText('50%')
  await expect(page.locator('.daily-completion b')).toHaveText('1')
  const state = await profile(page)
  expect(state.memory.abundant.missed).toBe(false)
  expect(state.memory.abundant.misses).toBe(1)
  await nav(page, 'notebook')
  await page.locator('.note-tabs button').last().click()
  await expect(page.locator('.row-word')).toContainText('abundant')
})

test('all exam decks and practice modes switch with no lost progress', async ({ page }) => {
  for (const [i, first] of ['abundant', 'coherent', 'sustainable', 'hypothesis'].entries()) {
    await choose(page, i)
    await expect(page.locator('h1')).toHaveText(first)
  }
  await choose(page, 0)
  await mode(page, 1)
  await expect(page.locator('h1')).toHaveText('丰富的，充足的')
  await expect(page.locator('.option').filter({ hasText: 'abundant' })).toHaveCount(1)
  await mode(page, 2)
  await expect(page.locator('.speaker.large')).toBeVisible()
  await expect(page.locator('.quiz')).not.toContainText('abundant')
  await mode(page, 4)
  await expect(page.locator('h1')).toContainText('valley')
  await expect(page.locator('h1')).not.toContainText('abundant')
  await mode(page, 3)
  await page.locator('.spelling input').fill('AbuNdANT')
  await page.locator('.spelling button').click()
  await expect(page.locator('.feedback')).toContainText('回答正确')
  await page.locator('.continue').click()
  await mode(page, 5)
  await expect(page.locator('.mode-choice')).toContainText('混合')
  await choose(page, 1)
  await expect(page.locator('h1')).toHaveText('coherent')
  await choose(page, 0)
  await expect(page.locator('.question-count b')).toHaveText('02')
  await expect(page.locator('.mode-choice')).toContainText('混合')
})

test('complete a five-question session and retry missed words without infinite repeats', async ({ page }) => {
  await settings(page)
  await page.locator('#size').selectOption('5')
  await page.locator('#goal').selectOption('5')
  await close(page)
  for (let i = 1; i <= 5; i++) {
    await expect(page.locator('.question-count b')).toHaveText(String(i).padStart(2, '0'))
    await page.locator('.unsure').click()
    await expect(page.locator('.feedback')).toContainText('已加入复习')
    await page.locator('.continue').click()
  }
  await expect(page.locator('.summary')).toContainText('0 / 5')
  await page.locator('.summary-actions .secondary-btn').click()
  await mode(page, 3)
  for (let i = 0; i < 5; i++) {
    const state = await profile(page)
    const word = state.extra!.ids[i]
    await page.locator('.spelling input').fill(word)
    await page.locator('.spelling button').click()
    await expect(page.locator('.feedback')).toContainText('回答正确')
    await page.locator('.continue').click()
  }
  await expect(page.locator('.summary')).toContainText('5 / 5')
  await expect(page.locator('.summary-actions .secondary-btn')).toHaveCount(0)
  await page.locator('.summary-actions .primary').click()
  await expect(page.locator('.question-count b')).toHaveText('01')
  const state = await profile(page)
  expect(Object.keys(state.memory)).toHaveLength(5)
  expect(Object.values(state.days)[0]).toMatchObject({ hits: 5, attempts: 10 })
  expect(Object.values(state.days)[0].ids).toHaveLength(5)
})

test('vocabulary search, pagination, paste, deduplication, bookmarks and review', async ({ page }) => {
  await nav(page, 'library')
  await page.locator('.books button').last().click()
  await page.locator('#word-order').selectOption('az')
  await page.locator('.pages button').last().click()
  await expect(page.locator('.pages span')).toHaveText(/^2 /)
  await page.locator('.search input').fill('abundant')
  await expect(page.locator('.row-word').first()).toContainText('abundant')
  await page.locator('.row-body').first().click()
  await expect(page.locator('.detail')).toContainText('丰富的')
  await close(page)
  await page.locator('.word-list .save').first().click()
  await page.locator('.search input').fill('可持续的')
  await expect(page.locator('.row-word').first()).toContainText('sustainable')
  await page.locator('.search input').fill('definitelynotarealword')
  await expect(page.locator('.empty')).toBeVisible()
  await page.locator('.empty button').click()
  await expect(page.locator('.word-list li')).toHaveCount(20)
  await nav(page, 'notebook')
  await page.locator('.page-title button').click()
  await page.locator('textarea').fill('abundant, COHERENT, coherent  unlistedzzzz\nhypothesis')
  await expect(page.locator('.import-preview')).toContainText('可添加 2 个')
  await expect(page.locator('.import-preview')).toContainText('unlistedzzzz')
  await page.locator('.add-words .primary').click()
  await expect(page.locator('.word-list li')).toHaveCount(3)
  await page.locator('.search input').fill('假设')
  await expect(page.locator('.word-list li')).toHaveCount(1)
  await page.locator('.word-controls .primary').click()
  await expect(page.locator('h1')).toHaveText('hypothesis')
  await page.locator('.book-choice').click()
  await expect(page.locator('h1')).toHaveText('abundant')
})
test('theme, locale, goals and backups survive refresh, invalid data never replaces progress', async ({
  page,
}, info) => {
  await settings(page)
  await page.locator('.segments').nth(1).locator('button').last().click()
  await close(page)
  await page.locator('.save').click()
  await page.locator('.option').nth(1).click()
  await settings(page)
  await page.locator('#goal').selectOption('30')
  await page.locator('.segments').first().locator('button').last().click()
  await expect(page.locator('.dialog-head')).toHaveText('Settings')
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('.backup .btn-group button').first().click(),
  ])
  const backup = info.outputPath('my-data.json')
  await file.saveAs(backup)
  const stored = JSON.parse(await readFile(backup, 'utf8'))
  expect(stored.saved).toEqual(['abundant'])
  await page.locator('.backup .reset').click()
  await page.locator('.confirm .danger-btn').click()
  expect((await profile(page)).saved).toEqual([])
  await settings(page)
  const input = page.locator('.backup input[type=file]')
  await input.setInputFiles({
    name: 'broken.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{"version":0}'),
  })
  await expect(page.locator('.backup [role=status]')).toContainText('valid')
  expect((await profile(page)).saved).toEqual([])
  await input.setInputFiles(backup)
  await page.locator('.confirm .primary').click()
  await page.reload()
  await expect(page.locator('.application')).toHaveAttribute('data-theme', 'dark')
  await expect(page.locator('.feedback')).toContainText('Correct')
  const restored = await profile(page)
  expect(restored.settings.goal).toBe(30)
  expect(restored.saved).toEqual(['abundant'])
})

test('keyboard choices, hints, focus, navigation and history', async ({ page }) => {
  await page.keyboard.press('h')
  await expect(page.locator('.hint-box')).toBeVisible()
  await page.keyboard.press('h')
  await page.keyboard.press('s')
  await expect(page.locator('.save')).toHaveAttribute('aria-pressed', 'true')
  await page.keyboard.press('b')
  await expect(page.locator('.feedback')).toContainText('回答正确')
  await page.keyboard.press('Enter')
  await expect(page.locator('.question-count b')).toHaveText('02')
  await page.keyboard.press('?')
  await expect(page.locator('.shortcut-list')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('dialog')).toHaveCount(0)
  await page.locator('.focus-action').click()
  await expect(page.locator('header')).toHaveCount(0)
  await page.keyboard.press('Escape')
  await expect(page.locator('header')).toBeVisible()
  await nav(page, 'library')
  await page.goBack()
  await expect(page.locator('.quiz')).toBeVisible()
  await expect(page.locator('.question-count b')).toHaveText('02')
})

test('long words, feedback and the fixed navigation fit a narrow phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await nav(page, 'notebook')
  await page.locator('.page-title button').click()
  await page.locator('textarea').fill('industrialization')
  await page.locator('.add-words .primary').click()
  await page.locator('.word-controls .primary').click()
  await expect(page.locator('h1')).toHaveText('industrialization')
  await page.evaluate(() => document.fonts.ready)
  await expect
    .poll(async () =>
      page.evaluate(() => {
        const word = document.querySelector('h1 span')!.getBoundingClientRect()
        const figure = document.querySelector('.plate img')!.getBoundingClientRect()
        return word.right <= figure.left && document.documentElement.scrollWidth <= innerWidth
      }),
    )
    .toBe(true)
  await page.locator('.unsure').click()
  await expect(page.locator('.feedback')).toContainText('工业化')
  await expect
    .poll(async () =>
      page.evaluate(() => {
        const next = document.querySelector('.continue')!.getBoundingClientRect()
        const nav = document.querySelector('.site-nav')!.getBoundingClientRect()
        return next.bottom <= nav.top && next.top >= 0
      }),
    )
    .toBe(true)
  await page.locator('.continue').click()
  await expect(page.locator('.summary')).toContainText('0 / 1')
})

test('the optional timer advances a correct answer and can be paused', async ({ page }) => {
  await settings(page)
  await page.locator('.toggle').last().click()
  await close(page)
  await page.locator('.option').nth(1).click()
  await expect(page.locator('.question-count b')).toHaveText('02')
  await mode(page, 3)
  const s = await profile(page)
  await page.locator('.spelling input').fill(s.rounds.cet4!.ids[1])
  await page.locator('.spelling button').click()
  await page.locator('.result-actions .plain').click()
  await expect(page.locator('.result-actions .inspect')).toBeVisible()
  await page.locator('.continue').click()
  await expect(page.locator('.question-count b')).toHaveText('03')
  await page.locator('.unsure').click()
  await expect(page.locator('.feedback')).toContainText('已加入复习')
  await expect(page.locator('.result-actions .plain')).toHaveCount(0)
})
