import { ReactElement } from 'react'
import { redirect } from 'next/navigation'
import GameCard, { GameListItem } from '@/components/game/GameCard'
import { createSupabaseServerClient } from '@/lib/supabase/server'

const LikedPage = async (): Promise<ReactElement> => {
  const supabase = await createSupabaseServerClient()

  // 1️⃣ 로그인 체크
  const {
    data: { user }
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // 2️⃣ 내가 좋아요한 게임 ID들
  const { data: likes, error: likeError } = await supabase.from('game_likes').select('game_id').eq('user_id', user.id)

  if (likeError) {
    console.error(likeError)
  }

  const gameIds = (likes ?? []).map((l: { game_id: string }) => l.game_id)

  if (!gameIds.length) {
    return (
      <main className="jk-container">
        <h1 className="text-2xl font-bold">관심</h1>
        <div className="mt-6 jk-card">
          <p className="text-sm text-[color:var(--color-muted-foreground)]">아직 관심 표시한 놀이가 없어요.</p>
        </div>
      </main>
    )
  }

  // 3️⃣ games 정보
  const { data: games, error: gameError } = await supabase
    .from('games')
    .select('id,title,category,region,start_at,end_at,capacity,prefer_tags')
    .in('id', gameIds)
    .order('start_at', { ascending: true })

  if (gameError) {
    console.error(gameError)
  }

  // 4️⃣ 좋아요 수
  // counts
  const { data: counts, error: countError } = await supabase
    .from('game_like_counts')
    .select('game_id, like_count')
    .in('game_id', gameIds)

  if (countError) console.error(countError)

  const countMap = new Map(
    (counts ?? []).map((c: { game_id: string; like_count: number }) => [c.game_id, c.like_count])
  )

  // 5️⃣ GameCard용 데이터 조합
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
      is_liked: true // 이 페이지는 전부 좋아요 상태
    })
  )

  return (
    <main className="jk-container">
      <h1 className="text-2xl font-bold">관심</h1>

      <section className="mt-6 space-y-3">
        {list.map((game) => (
          <GameCard key={game.id} game={game} />
        ))}
      </section>
    </main>
  )
}

export default LikedPage
