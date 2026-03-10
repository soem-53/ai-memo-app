import { expect, test } from '@playwright/test'

test.describe('메모 요약 기능', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('상세보기에서 요약을 생성하고 메모 수정 시 기존 요약을 무효화한다', async ({
    page,
  }) => {
    await page
      .getByTestId('memo-card')
      .filter({ hasText: '프로젝트 회의 준비' })
      .first()
      .click()

    await expect(page.getByTestId('memo-summary-empty')).toBeVisible()

    await page.getByTestId('memo-summary-generate-btn').click()

    await expect(page.getByTestId('memo-summary-content')).not.toHaveText('')
    await expect(page.getByTestId('memo-summary-section')).toContainText(
      '최신 요약'
    )

    await page.getByTestId('memo-detail-edit-btn').click()
    await page.getByLabel('제목 *').fill('프로젝트 회의 준비 업데이트')
    await page.getByRole('button', { name: '수정하기' }).click()

    await page
      .getByTestId('memo-card')
      .filter({ hasText: '프로젝트 회의 준비 업데이트' })
      .first()
      .click()

    await expect(page.getByTestId('memo-summary-empty')).toBeVisible()
    await expect(page.getByTestId('memo-summary-section')).not.toContainText(
      '최신 요약'
    )
  })
})
