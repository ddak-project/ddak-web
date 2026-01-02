import { ReactElement } from 'react'

const LikedPage = async (): Promise<ReactElement> => {
  return (
    <main className="jk-container">
      <h1 className="text-2xl font-bold">관심</h1>
      <div className="mt-6 jk-card">
        <p className="text-sm text-[color:var(--color-muted-foreground)]">
          준비중이에요. 하트(관심)한 놀이를 모아볼 수 있는 탭입니다.
        </p>
      </div>
    </main>
  )
}

export default LikedPage
