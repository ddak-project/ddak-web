import { ReactElement } from 'react'

const CommunityPage = async (): Promise<ReactElement> => {
  return (
    <main className="jk-container">
      <h1 className="text-2xl font-bold">커뮤니티</h1>
      <div className="mt-6 jk-card">
        <p className="text-sm text-[color:var(--color-muted-foreground)]">
          준비중이에요. MVP에서는 놀이 후기(리뷰) 피드부터 시작할 예정입니다.
        </p>
      </div>
    </main>
  )
}

export default CommunityPage
