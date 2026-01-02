import { ReactElement } from 'react'

const NearbyPage = async (): Promise<ReactElement> => {
  return (
    <main className="jk-container">
      <h1 className="text-2xl font-bold">내 주변</h1>
      <div className="mt-6 jk-card">
        <p className="text-sm text-[color:var(--color-muted-foreground)]">
          준비중이에요. MVP에서는 내 동네(~동) 기준으로 먼저 제공할 예정입니다.
        </p>
      </div>
    </main>
  )
}

export default NearbyPage
