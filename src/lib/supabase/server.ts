import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export const createSupabaseServerClient = async (): Promise<ReturnType<typeof createServerClient>> => {
  const cookieStore = await cookies()

  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
        } catch {
          // setAll 메서드가 Server Component에서 호출되었습니다.
          // 미들웨어에서 사용자 세션을 갱신(refresh)하고 있다면
          // 이 경고는 무시해도 됩니다.
        }
      }
    }
  })
}
