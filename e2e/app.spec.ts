import { expect, test } from '@playwright/test'

async function assertNoOverflow(page: import('@playwright/test').Page, label: string) {
  const { sx, sy } = await page.evaluate(() => ({
    sx: document.documentElement.scrollWidth - window.innerWidth,
    sy: document.documentElement.scrollHeight - window.innerHeight,
  }))
  expect(sx, `horizontal overflow on ${label}`).toBeLessThanOrEqual(0)
  expect(sy, `vertical overflow on ${label}`).toBeLessThanOrEqual(0)
}

test('棚→4つのおもちゃ(歌ガイド・D&D・返球・ほしリング)→スタンプ→おうち確認→布団かけまでエラーゼロ', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })

  await page.goto('./')
  await expect(page.getByText('きょうは どの おもちゃで あそぶ？')).toBeVisible()
  await expect(page.getByRole('button', { name: 'ゆっくり' })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'ふつう' }).click()
  await expect(page.getByRole('button', { name: 'ふつう' })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'ゆっくり' }).click()
  await assertNoOverflow(page, 'shelf')

  // 1) ぷにぷに おとだま（8音木琴＋おうたガイド＋くうきいれ）
  await page.getByRole('button', { name: /ぷにぷに おとだま/ }).click()
  await expect(page.getByRole('button', { name: 'くうきいれ' })).toBeVisible()
  await assertNoOverflow(page, 'otodama')
  await page.getByRole('button', { name: /おうたモード/ }).click()
  await expect(page.getByRole('button', { name: /きらきら/ })).toBeVisible()
  await page.getByRole('button', { name: 'くうきいれ' }).click()
  await page.keyboard.press('Escape')

  // 2) いろ・かず かごぽん！（2いろ→3いろ）
  await page.getByRole('button', { name: /いろ・かず かごぽん/ }).click()
  await expect(page.getByText('0 / 10')).toBeVisible()
  await assertNoOverflow(page, 'kago')
  await page.getByRole('button', { name: 'しろの かご' }).click()
  await expect(page.getByText('1 / 10')).toBeVisible()
  await page.getByRole('button', { name: '3いろ' }).click()
  await expect(page.getByRole('button', { name: 'ももの かご' })).toBeVisible()
  await page.keyboard.press('Escape')

  // 3) おとまね ラリー（8音パッド＆じゆうに切替＆5うたコース）
  await page.getByRole('button', { name: /おとまね ラリー/ }).click()
  await expect(page.getByText('1 / 4')).toBeVisible()
  await assertNoOverflow(page, 'manekko')
  await page.getByRole('button', { name: 'じゆうに' }).click()
  await expect(page.getByText('♪8おん')).toBeVisible()
  await page.getByRole('button', { name: 'ドの パッド', exact: true }).click()
  await page.keyboard.press('Escape')

  // 4) ぽんぽん ラリー（ひとりモード・コーチ表示・ほしリング）
  await page.getByRole('button', { name: /ぽんぽん ラリー/ }).click()
  await expect(page.getByRole('button', { name: 'おやこ 2にん' })).toBeVisible()
  await assertNoOverflow(page, 'oyako')
  await page.getByRole('button', { name: 'ひとりで' }).click()
  await expect(page.getByText(/コーチ/)).toBeVisible()
  await page.keyboard.press('Escape')

  // 5) スタンプ えほん
  await page.getByRole('button', { name: /スタンプ えほん/ }).click()
  await expect(page.getByText('はじめまして')).toBeVisible()
  await assertNoOverflow(page, 'stamps')
  await page.keyboard.press('Escape')

  // 6) おうちのかた確認（かけ算）→ おやすみおふとん画面
  await page.getByRole('button', { name: 'おうちのかたへ' }).click()
  const eq = await page.locator('.gate-eq').innerText()
  const m = eq.match(/(\d+)\s*×\s*(\d+)/)
  expect(m).toBeTruthy()
  const ans = Number(m![1]) * Number(m![2])
  await page.getByRole('button', { name: String(ans), exact: true }).click()
  await expect(page.getByText('おやこ成長きろく帳')).toBeVisible()
  await page.getByRole('button', { name: 'おやすみ おふとん画面を ためす' }).click()
  await expect(page.getByRole('button', { name: 'おふとんを かける' })).toBeVisible()
  await assertNoOverflow(page, 'bedtime')
  await page.getByRole('button', { name: 'おふとんを かける' }).click()
  await expect(page.getByText('おやすみなさい。')).toBeVisible()

  expect(errors).toEqual([])
})
