import { ReactElement } from 'react'
import GameCard, { GameListItem } from '@/components/game/GameCard' // 경로는 네 프로젝트에 맞게 수정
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

  // games 목록 (OPEN)
  let query = supabase
    .from('games')
    .select('id,title,category,region,start_at,end_at,capacity,prefer_tags')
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

  const { data: games, error } = await query
  if (error) {
    // MVP에서는 throw로 터뜨려도 되고, 빈 리스트 처리해도 됨
    console.error(error)
  }

  const gameIds = (games ?? []).map((g: { id: string }) => g.id)

  // ✅ like_count 맵 (한 번에 조회)
  let countMap = new Map<string, number>()
  if (gameIds.length) {
    const { data: counts } = await supabase
      .from('game_like_counts')
      .select('game_id, like_count')
      .in('game_id', gameIds)

    countMap = new Map((counts ?? []).map((c: { game_id: string; like_count: number }) => [c.game_id, c.like_count]))
  }

  // ✅ is_liked 셋 (로그인 유저만)
  let likedSet = new Set<string>()
  if (user?.id && gameIds.length) {
    const { data: myLikes } = await supabase
      .from('game_likes')
      .select('game_id')
      .eq('user_id', user.id)
      .in('game_id', gameIds)

    likedSet = new Set((myLikes ?? []).map((x: { game_id: string }) => x.game_id))
  }

  // ✅ GameCard용 리스트로 최종 변환
  const list: GameListItem[] = (games ?? []).map(
    (g: {
      id: string
      title: string
      category: string
      region: string
      start_at: string
      end_at: string
      capacity: number
      prefer_tags: string[] | null
    }) => ({
      id: g.id,
      title: g.title,
      category: g.category,
      region: g.region,
      start_at: g.start_at,
      end_at: g.end_at,
      capacity: g.capacity,
      prefer_tags: g.prefer_tags ?? null,

      like_count: countMap.get(g.id) ?? 0,
      is_liked: likedSet.has(g.id)
    })
  )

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
        {list.length ? (
          list.map((game) => <GameCard key={game.id} game={game} />)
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
