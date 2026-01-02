import { ReactElement } from 'react'
import Link from 'next/link'
import NearbySwitch from '@/components/home/NearbySwitch'
import { createSupabaseServerClient } from '@/lib/supabase/server'

type SearchParams = {
  q?: string
  category?: string
  region?: string
  near?: string
}

type PageProps = {
  searchParams?: Promise<SearchParams>
}

type Game = {
  id: string
  title: string
  category: string
  region: string
  start_at: string
  end_at: string
  capacity: number
  status: 'OPEN' | 'CLOSED' | 'ENDED' | 'CANCELED'
}

const formatDate = (iso: string): string => {
  const d = new Date(iso)
  return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`
}

const HomePage = async ({ searchParams }: PageProps): Promise<ReactElement> => {
  const supabase = await createSupabaseServerClient()

  const params = await searchParams
  const q = params?.q?.trim() ?? ''
  const category = params?.category?.trim() ?? ''
  const region = params?.region?.trim() ?? ''
  const near = params?.near === '1'

  const {
    data: { user }
  } = await supabase.auth.getUser()

  // 내 주변 보기용 지역
  let myRegion = ''
  if (near && user?.id) {
    const { data: profile } = await supabase.from('profiles').select('home_region').eq('user_id', user.id).single()

    myRegion = profile?.home_region ?? ''
  }

  let query = supabase
    .from('games')
    .select('id,title,category,region,start_at,end_at,capacity,status')
    .eq('status', 'OPEN')
    .order('start_at', { ascending: true })

  // 검색
  if (q) {
    const escaped = q.replaceAll('%', '\\%').replaceAll('_', '\\_')
    query = query.or(`title.ilike.%${escaped}%,region.ilike.%${escaped}%,category.ilike.%${escaped}%`)
  }

  // 필터
  if (category) query = query.eq('category', category)
  if (region) query = query.eq('region', region)

  // 내 주변
  if (near && myRegion) {
    query = query.eq('region', myRegion)
  }

  const { data: games } = await query

  return (
    <main className="mx-auto max-w-md p-6">
      {/* 헤더 */}
      <header>
        <h1 className="text-2xl font-bold">잠깐놀자</h1>
        <p className="mt-1 text-sm text-[color:var(--color-muted-foreground)]">친목 없이, 놀이만 하고 헤어져요</p>
      </header>

      {/* 내 주변 스위치 */}
      <NearbySwitch />

      {/* 비로그인 안내 */}
      {near && !user?.id && (
        <div className="mt-4 jk-card">
          <p className="text-sm font-semibold">내 주변 보기에는 로그인이 필요해요</p>
          <p className="mt-1 text-sm text-[color:var(--color-muted-foreground)]">
            로그인하면 내 거주지역(~동) 기준으로 놀이를 보여드려요.
          </p>
        </div>
      )}

      {/* 리스트 */}
      <section className="mt-6 space-y-3">
        {games?.length ? (
          games.map((game: Game) => (
            <Link key={game.id} href={`/game/${game.id}`} className="block">
              <article className="jk-card">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-semibold leading-snug">{game.title}</h2>
                    <p className="mt-1 text-xs text-[color:var(--color-muted-foreground)]">
                      {game.category} · {game.region}
                    </p>
                  </div>

                  <span className="jk-badge">{game.status}</span>
                </div>

                <div className="mt-3 text-xs text-[color:var(--color-muted-foreground)]">
                  {formatDate(game.start_at)} ~ {formatDate(game.end_at)} · 정원 {game.capacity}명
                </div>
              </article>
            </Link>
          ))
        ) : (
          <div className="jk-card">
            <p className="text-sm text-[color:var(--color-muted-foreground)]">조건에 맞는 놀이가 없어요.</p>
          </div>
        )}
      </section>
    </main>
  )
}

export default HomePage
