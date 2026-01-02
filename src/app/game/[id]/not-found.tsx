import { ReactElement } from 'react'
import Link from 'next/link'

const NotFound = (): ReactElement => {
  return (
    <main className="jk-container">
      <h1 className="text-2xl font-bold">놀이를 찾을 수 없어요</h1>
      <p className="mt-2 text-sm text-[color:var(--color-muted-foreground)]">
        존재하지 않거나 삭제(취소) 처리된 놀이일 수 있어요.
      </p>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <Link href="/" className="jk-btn-outline text-center">
          홈으로
        </Link>
        <Link href="/" className="jk-btn-primary text-center">
          모집 중 보기
        </Link>
      </div>
    </main>
  )
}

export default NotFound
