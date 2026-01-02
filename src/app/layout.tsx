import { ReactElement, ReactNode } from 'react'
import type { Metadata } from 'next'
import '@/styles/globals.css'

export const metadata: Metadata = {
  title: '잠깐놀자',
  description: '1회성 오프라인 놀이 경험을 중개하는 모바일 웹 플랫폼'
}

export default function RootLayout({
  children
}: Readonly<{
  children: ReactNode
}>): ReactElement {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  )
}
