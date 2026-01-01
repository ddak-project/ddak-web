import { ReactElement } from 'react'

const Home = (): ReactElement => {
  return (
    <main className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">잠깐놀자</h1>
        <p className="text-gray-600">1회성 오프라인 놀이 경험을 중개하는 모바일 웹 플랫폼</p>
      </div>
    </main>
  )
}

export default Home
