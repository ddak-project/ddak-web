import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

const isPublicPath = (pathname: string): boolean => {
  // ✅ 퍼블릭
  if (pathname === '/') return true
  if (pathname.startsWith('/login')) return true
  if (pathname.startsWith('/signup')) return true
  if (pathname.startsWith('/auth')) return true

  // ✅ 오늘 추가: 탭 라우트는 우선 퍼블릭 (준비중 페이지도 보여주기)
  if (pathname.startsWith('/nearby')) return true
  if (pathname.startsWith('/community')) return true

  return false
}

export const updateSession = async (request: NextRequest): Promise<NextResponse> => {
  let supabaseResponse = NextResponse.next({
    request
  })

  // Fluid Compute 환경에서는 이 클라이언트를 전역 변수로 두지 마세요.
  //반드시 요청(request)마다 새로 생성해야 합니다.
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request
          })
          cookiesToSet.forEach(({ name, value, options }) => supabaseResponse.cookies.set(name, value, options))
        }
      }
    }
  )

  // createServerClient 호출과 supabase.auth.getClaims() 사이에는
  // 어떠한 코드도 실행하지 마세요.
  // 작은 실수 하나로도 사용자가 무작위로 로그아웃되는 문제를
  // 디버깅하기 매우 어려워질 수 있습니다.

  // 🚨 중요:
  // getClaims()를 제거한 상태에서 Supabase 클라이언트를 사용해
  // 서버 사이드 렌더링(SSR)을 하면
  // 사용자가 랜덤하게 로그아웃될 수 있습니다.

  // 사용자 정보가 없을 경우,
  // 로그인 페이지로 리다이렉트하도록 응답할 수 있습니다.
  const { data } = await supabase.auth.getClaims()

  const user = data?.claims

  const pathname = request.nextUrl.pathname

  // ✅ 퍼블릭 경로는 로그인 없어도 통과
  if (!user && !isPublicPath(pathname)) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  // 🚨 중요: 반드시 supabaseResponse 객체를 그대로 반환해야 합니다.
  // 만약 NextResponse.next()로 새로운 response 객체를 생성한다면,
  // 아래 사항을 반드시 지켜야 합니다.
  // 1. request 객체를 인자로 전달합니다.
  // 2. cookies를 복사합니다.
  // 3. response 객체를 변경합니다.
  // 4. 마지막으로:
  //    return myNewResponse

  // 1️⃣ request를 반드시 전달해야 합니다.
  // 2️⃣ 기존 supabaseResponse의 쿠키를 새 response에 그대로 복사해야 합니다.
  // 3️⃣ response 내용은 목적에 맞게 수정할 수 있지만, 쿠키는 절대 변경하지 마세요.
  // 4️⃣ 마지막으로 수정된 response를 반환하세요.
  //     ⚠️ 이 과정을 지키지 않으면,
  // 브라우저와 서버의 세션 상태가 어긋나
  // 사용자 세션이 예상보다 빨리 종료될 수 있습니다.

  return supabaseResponse
}
