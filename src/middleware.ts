import { NextResponse, type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/proxy'

export const middleware = async (request: NextRequest): Promise<NextResponse> => {
  return updateSession(request)
}

// ✅ 미들웨어 적용 범위 (정적 파일/이미지/파비콘 등 제외)
export const config = {
  matcher: [
    /*
      - _next/static, _next/image 같은 정적 리소스 제외
      - favicon.ico 등 제외
    */
    '/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)'
  ]
}
