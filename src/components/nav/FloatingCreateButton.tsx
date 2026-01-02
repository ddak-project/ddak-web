'use client'

import { ReactElement } from 'react'
import Link from 'next/link'

const FloatingCreateButton = (): ReactElement => {
  return (
    <div className="fixed bottom-20 left-0 right-0 z-50">
      {/* max-w-md 기준으로 버튼을 우측 하단에 고정 */}
      <div className="mx-auto flex max-w-md justify-end px-4">
        <Link
          href="/game/new"
          aria-label="놀이 모집 만들기"
          className="grid h-14 w-14 place-items-center border"
          style={{
            borderRadius: '999px',
            background: 'var(--color-ink)',
            color: 'white',
            boxShadow: 'var(--shadow-md)',
            borderColor: 'var(--color-ink)'
          }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 5v14M5 12h14" stroke="white" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        </Link>
      </div>
    </div>
  )
}

export default FloatingCreateButton
