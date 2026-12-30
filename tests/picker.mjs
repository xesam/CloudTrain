// Use the visible arrows so that every tested item must be reachable by touch.
export async function pick(page, name) {
  const card = page.locator('.cards').getByRole('button', { name, exact: true })
  const next = page.getByRole('button', { name: '下一页', exact: true })
  const first = await page.locator('.page-marker').getAttribute('aria-label')
  while (!(await card.count())) {
    await next.tap()
    if ((await page.locator('.page-marker').getAttribute('aria-label')) === first)
      throw new Error('翻完所有页仍未找到' + name)
  }
  await card.tap()
}
