import { ReactElement, ReactNode } from 'react'
import type { Metadata } from 'next'
import '@/styles/globals.css'
import BottomNav from '@/components/nav/BottomNav'

export const metadata: Metadata = {
  title: '잠깐놀자',
  description: '1회성 오프라인 놀이 경험을 중개하는 모바일 웹 플랫폼'
}

type Props = {
  children: ReactNode
}

const RootLayout = ({ children }: Props): ReactElement => {
  return (
    <html lang="ko">
      <body>
        {/* 바텀 네비 + safe-area 고려해서 여백 확보 */}
        <div className="pb-24">{children}</div>

        {/* 바텀 내비 */}
        <BottomNav />
      </body>
    </html>
  )
}

export default RootLayout
