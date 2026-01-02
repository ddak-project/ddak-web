import { ReactElement } from 'react'
import GameCard, { type GameListItem } from '@/components/game/GameCard'
import HomeSearchFilters from '@/components/home/HomeSearchFilters'
import { createSupabaseServerClient } from '@/lib/supabase/server'

type PageProps = {
  searchParams?: Record<string, string | string[] | undefined>
}

const normalizeParam = (v: string | string[] | undefined): string => {
  if (!v) return ''
  if (Array.isArray(v)) return v[0] ?? ''
  return v
}

const CATEGORY_OPTIONS: string[] = [
  '숨바꼭질',
  '경찰과 도둑',
  '윷놀이',
  '마피아',
  '산책',
  '도서관',
  '카페 드로잉',
  '보드게임'
]

const REGION_OPTIONS: string[] = ['서초구 서초동', '강남구 역삼동', '송파구 잠실동', '마포구 합정동', '성동구 성수동']

const HomePage = async ({ searchParams }: PageProps): Promise<ReactElement> => {
  const supabase = await createSupabaseServerClient()

  const q = normalizeParam(searchParams?.q)
  const category = normalizeParam(searchParams?.category)
  const region = normalizeParam(searchParams?.region)

  // 기본 쿼리: OPEN + 미래 일정
  let query = supabase
    .from('games')
    .select('id,title,category,region,start_at,end_at,capacity,prefer_tags')
    .eq('status', 'OPEN')
    .gt('start_at', new Date().toISOString())
    .order('start_at', { ascending: true })

  // 필터: category / region
  if (category) query = query.eq('category', category)
  if (region) query = query.eq('region', region)

  // 검색: 제목/지역에 대해 ilike
  // Supabase는 or 조건을 문자열로 전달 (주의: 특수문자 최소화)
  if (q) {
    const escaped = q.replaceAll('%', '\\%').replaceAll('_', '\\_')
    query = query.or(`title.ilike.%${escaped}%,region.ilike.%${escaped}%`)
  }

  const { data, error } = await query

  const games: GameListItem[] = (data ?? []) as GameListItem[]

  return (
    <main className="jk-container">
      <header>
        <h1 className="text-2xl font-bold">잠깐놀자</h1>
        <p className="mt-2 text-sm text-[color:var(--color-muted-foreground)]">
          자기소개 없이, 스몰톡 없이. 정해진 놀이만 하고 헤어지는 1회성 놀이 플랫폼
        </p>
      </header>

      <HomeSearchFilters categoryOptions={CATEGORY_OPTIONS} regionOptions={REGION_OPTIONS} />

      <section className="mt-8">
        <div className="flex items-baseline justify-between">
          <h2 className="text-lg font-semibold">모집 중인 놀이</h2>
          <p className="text-xs text-[color:var(--color-muted-foreground)]">{games.length}개</p>
        </div>

        {error && (
          <p className="mt-4 text-sm" style={{ color: 'var(--color-danger)' }}>
            목록을 불러오지 못했어요: {error.message}
          </p>
        )}

        {!error && games.length === 0 && (
          <div className="mt-6 jk-card">
            <p className="text-sm text-[color:var(--color-muted-foreground)]">
              조건에 맞는 놀이가 아직 없어요. 검색/필터를 바꿔보세요.
            </p>
          </div>
        )}

        <div className="mt-4 space-y-3">
          {games.map((game) => (
            <GameCard key={game.id} game={game} />
          ))}
        </div>
      </section>
    </main>
  )
}

export default HomePage
