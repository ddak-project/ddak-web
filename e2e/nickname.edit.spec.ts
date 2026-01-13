// tests/mypage.nickname.edit.e2e.spec.ts
import { test, expect } from '@playwright/test'

const AUTH_PATH = 'playwright/.auth/user.json'

const makeUniqueNickname = (): string => {
  const ts = Date.now().toString().slice(-5)
  return `닉변${ts}`
}

/**
 * ✅ 1) 로그인 인증(storageState 생성)
 * - 환경변수로 테스트 계정 사용(권장)
 *   PW_E2E_EMAIL / PW_E2E_PASSWORD
 * - 생성된 세션은 playwright/.auth/user.json에 저장
 */
test('AUTH: 로그인 후 storageState 저장', async ({ page }) => {
  const email = 'yha0118@gmail.com'
  const password = ''

  if (!email || !password) {
    throw new Error('PW_E2E_EMAIL / PW_E2E_PASSWORD 환경변수가 필요해.')
  }

  await page.goto('/login')
  await expect(page.getByRole('heading', { name: '로그인' })).toBeVisible()

  await page.getByLabel('이메일').fill(email)
  await page.getByLabel('비밀번호').fill(password)
  await page.getByRole('button', { name: '로그인' }).click()

  // 로그인 성공 후 홈으로 이동한다고 가정 (필요하면 /my로 바꿔도 됨)
  await expect(page).toHaveURL(/\/$/)

  // ✅ 인증 상태 저장
  await page.context().storageState({ path: AUTH_PATH })
})

/**
 * ✅ 2) 닉네임 수정 테스트
 * - 위에서 만든 storageState를 재사용해서 로그인 과정을 스킵
 */
test.describe('MyPage - 닉네임 수정 (login → edit)', () => {
  test.use({ storageState: AUTH_PATH })

  test('닉네임 수정 후 마이페이지에 반영된다', async ({ page }) => {
    // 네 라우트가 /my면 /my, /mypage면 /mypage로 맞춰줘
    await page.goto('/my')
    await expect(page.getByRole('heading', { name: '마이페이지' })).toBeVisible()

    // 수정 페이지
    await page.goto('/mypage/edit')
    await expect(page.getByRole('heading', { name: /내 정보 수정|내정보 수정/ })).toBeVisible()

    const newNickname = makeUniqueNickname()

    await page.getByLabel('닉네임').fill('')
    await page.getByLabel('닉네임').fill(newNickname)
    await page.getByLabel('닉네임').blur()

    // “사용 가능” 힌트가 있는 경우만 확인 (없어도 통과)
    const okHint = page.getByText(/사용 가능한 닉네임|사용 가능/i)
    if (await okHint.count()) {
      await expect(okHint).toBeVisible()
    }

    // 저장
    await page.getByRole('button', { name: /저장하기/ }).click()

    // 마이페이지로 이동 + 반영 확인
    await expect(page).toHaveURL(/\/mypage$|\/my$/)
    await expect(page.getByRole('heading', { name: '마이페이지' })).toBeVisible()
    await expect(page.getByText(newNickname)).toBeVisible()
  })
})
