import { test, expect, type Page } from '@playwright/test'

type SignupForm = {
  email: string
  password: string
  name: string
  nickname: string
  gender: string
  ageGroup: string
  phone: string
  homeRegion: string
}

const makeUniqueEmail = (): string => {
  const ts: string = Date.now().toString()
  return `e2e_${ts}@example.com`
}

const makeUniqueNickname = (): string => {
  const ts: string = Date.now().toString().slice(-4)
  return `테스터${ts}`
}

const fillSignupForm = async (page: Page, form: SignupForm): Promise<void> => {
  // ⚠️ getByLabel을 쓰려면 label과 input이 htmlFor/id로 연결돼 있어야 함
  await page.getByLabel('이메일').fill(form.email)
  await page.getByLabel('비밀번호').fill(form.password)
  await page.getByLabel('이름').fill(form.name)
  await page.getByLabel('닉네임').fill(form.nickname)

  await page.getByLabel('성별').selectOption({ label: form.gender })
  await page.getByLabel('나이대').selectOption({ label: form.ageGroup })

  await page.getByLabel('휴대폰 번호').fill(form.phone)
  await page.getByLabel('거주지역 (~동)').fill(form.homeRegion)
}

const login = async (page: Page, email: string, password: string): Promise<void> => {
  await page.goto('/login')
  await expect(page.getByRole('heading', { name: '로그인' })).toBeVisible()

  await page.getByLabel('이메일').fill(email)
  await page.getByLabel('비밀번호').fill(password)
  await page.getByRole('button', { name: '로그인' }).click()
}

const logoutFromMyPage = async (page: Page): Promise<void> => {
  await page.goto('/my')
  await expect(page.getByRole('heading', { name: '마이페이지' })).toBeVisible()
  await page.getByRole('button', { name: '로그아웃' }).click()
}

test.describe('Auth flow (public home)', () => {
  test('비로그인 홈 접근 가능 → 회원가입 → 홈에서 닉네임 노출 → 로그아웃 → 홈은 유지, 보호페이지는 로그인 필요', async ({
    page
  }): Promise<void> => {
    // 0) 비로그인 홈은 접근 가능해야 함
    await page.goto('/')
    await expect(page).toHaveURL(/\/$/)
    await expect(page.getByRole('heading', { name: '잠깐놀자' })).toBeVisible()

    // (퍼블릭 홈에서 로그인/회원가입 CTA가 보이면 더 확실)
    // 너 홈 UI에 링크가 없다면 이 2줄은 주석 처리해도 됨
    // await expect(page.getByRole("link", { name: "로그인" })).toBeVisible();
    // await expect(page.getByRole("link", { name: "회원가입" })).toBeVisible();

    // 1) 회원가입
    const email: string = makeUniqueEmail()
    const password: string = 'Test1234!'
    const nickname: string = makeUniqueNickname()

    const form: SignupForm = {
      email,
      password,
      name: '테스터',
      nickname,
      gender: '여성',
      ageGroup: '20대',
      phone: '01012345678',
      homeRegion: '서초구 서초동'
    }

    await page.goto('/signup')
    await expect(page.getByRole('heading', { name: '회원가입' })).toBeVisible()

    await fillSignupForm(page, form)
    await page.getByRole('button', { name: '가입하기' }).click()

    // 2) 가입 후 홈 이동(혹은 홈 유지) 확인
    // - 가입 성공 시 router.replace("/") 했으면 /로 와야 함
    // - 이메일 인증/세션 이슈로 가입이 실패하면 /signup에 머물 수 있음
    await expect(page).toHaveURL(/\/$|\/signup$/)

    // 가입 실패 시 화면에 에러 텍스트가 있다면 즉시 실패시키기(디버깅 도움)
    // 에러 UI가 없다면 이 블록은 주석처리 가능
    const possibleError = page.locator('text=/오류|실패|error/i')
    await expect(possibleError).toHaveCount(0)

    // 3) 로그인 상태 홈에서 닉네임 노출 확인
    // ✅ 가장 안정적인 방법: data-testid를 홈에 심어두는 것
    // 예: <p data-testid="greeting">안녕, <span>{nickname}</span></p>
    // 그게 없다면 텍스트로 확인
    const greeting = page.getByTestId('greeting')
    if (await greeting.count()) {
      await expect(greeting).toContainText(nickname)
    } else {
      await expect(page.getByText(new RegExp(nickname))).toBeVisible()
    }

    // 4) 로그아웃
    await logoutFromMyPage(page)

    // 5) 로그아웃 후에도 홈은 퍼블릭이므로 접근 가능
    await page.goto('/')
    await expect(page).toHaveURL(/\/$/)
    await expect(page.getByRole('heading', { name: '잠깐놀자' })).toBeVisible()

    // 6) 보호 라우트는 로그인 필요 (middleware가 /my를 보호한다는 가정)
    await page.goto('/my')
    await expect(page).toHaveURL(/\/login$/)

    // 7) 다시 로그인 후 /my 접근 가능 확인
    await login(page, email, password)
    await expect(page).toHaveURL(/\/$/)

    await page.goto('/my')
    await expect(page.getByRole('heading', { name: '마이페이지' })).toBeVisible()
  })
})
