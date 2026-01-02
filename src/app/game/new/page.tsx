import { ReactElement } from 'react'

const NewGamePage = async (): Promise<ReactElement> => {
  return (
    <main className="jk-container">
      <h1 className="text-2xl font-bold">놀이 모집 만들기</h1>
      <div className="mt-6 jk-card">
        <p className="text-sm text-[color:var(--color-muted-foreground)]">
          준비중이에요. Day 3에 생성 폼이 들어갈 자리입니다.
        </p>
      </div>
    </main>
  )
}

export default NewGamePage
