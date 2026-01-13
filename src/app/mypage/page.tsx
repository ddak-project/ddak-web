'use client'

import { ReactElement, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import GameCard, { GameListItem } from '@/components/game/GameCard'
import { createSupabaseBrowserClient } from '@/lib/supabase/client'

type Profile = {
  nickname: string
  gender: string | null
  age_group: string | null
  home_region: string | null
  phone: string | null
  phone_verified: boolean | null
}

type TabKey = 'created' | 'applied' | 'liked'

const TabButton = ({
  active,
  children,
  onClick
}: {
  active: boolean
  children: string
  onClick: () => void
}): ReactElement => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="px-3 py-2 text-sm border"
      style={{
        borderRadius: 'var(--radius-sm)',
        background: active ? 'var(--color-ink)' : 'transparent',
        color: active ? 'white' : 'var(--color-ink)',
        borderColor: 'var(--color-ink)'
      }}
    >
      {children}
    </button>
  )
}

const MyPage = (): ReactElement => {
  const router = useRouter()
  const supabase = useMemo(() => createSupabaseBrowserClient(), [])

  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  const [tab, setTab] = useState<TabKey>('created')

  const [userId, setUserId] = useState<string | null>(null)

  const [tabLoading, setTabLoading] = useState(false)
  const [tabError, setTabError] = useState<string | null>(null)
  const [tabList, setTabList] = useState<GameListItem[]>([])
  const [appliedNotReady, setAppliedNotReady] = useState(false)

  // 1) 프로필 로딩 + userId 확보
  useEffect(() => {
    const init = async (): Promise<void> => {
      const {
        data: { session }
      } = await supabase.auth.getSession()

      if (!session) {
        router.replace('/login')
        return
      }

      setUserId(session.user.id)

      const { data, error } = await supabase
        .from('profiles')
        .select('nickname, gender, age_group, home_region, phone, phone_verified')
        .eq('user_id', session.user.id)
        .single()

      if (error) {
        console.error('프로필 조회 실패', error)
        router.replace('/login')
        return
      }

      setProfile(data)
      setLoading(false)
    }

    init()
  }, [router, supabase])

  // 2) 탭 데이터 로딩
  useEffect(() => {
    const loadTab = async (): Promise<void> => {
      if (!userId) return

      setTabLoading(true)
      setTabError(null)
      setAppliedNotReady(false)

      try {
        // 공통: 내가 좋아요한 game_id (하트 표시용)
        const { data: myLikes, error: myLikeErr } = await supabase
          .from('game_likes')
          .select('game_id')
          .eq('user_id', userId)

        if (myLikeErr) throw myLikeErr

        const likedSet = new Set((myLikes ?? []).map((x: { game_id: string }) => x.game_id))

        // 탭별 게임 리스트 가져오기
        let games: any[] = []

        if (tab === 'created') {
          const { data, error } = await supabase
            .from('games')
            .select('id,title,category,region,start_at,end_at,capacity,prefer_tags')
            .eq('host_id', userId)
            .order('start_at', { ascending: true })

          if (error) throw error
          games = data ?? []
        }

        if (tab === 'liked') {
          const likedIds = Array.from(likedSet)
          if (!likedIds.length) {
            setTabList([])
            setTabLoading(false)
            return
          }

          const { data, error } = await supabase
            .from('games')
            .select('id,title,category,region,start_at,end_at,capacity,prefer_tags')
            .in('id', likedIds)
            .order('start_at', { ascending: true })

          if (error) throw error
          games = data ?? []
        }

        if (tab === 'applied') {
          // Day4 테이블 가정: game_applications
          // 테이블이 아직 없으면 여기서 에러가 날 수 있음 → “준비중” 처리
          const { data: rows, error } = await supabase
            .from('game_applications')
            .select('game_id, games(id,title,category,region,start_at,end_at,capacity,prefer_tags)')
            .eq('user_id', userId)
            .order('created_at', { ascending: false })

          if (error) {
            // 테이블이 없거나 권한 문제면 준비중
            console.warn('[applied tab] not ready:', error)
            setAppliedNotReady(true)
            setTabList([])
            setTabLoading(false)
            return
          }

          games = (rows ?? []).map((r: any) => r.games).filter(Boolean)
        }

        const gameIds = (games ?? []).map((g) => g.id)

        // like_count (뷰) — 탭에 보이는 게임만 in 조회
        let likeCountMap = new Map<string, number>()
        if (gameIds.length) {
          const { data: counts, error: countErr } = await supabase
            .from('game_like_counts')
            .select('game_id, like_count')
            .in('game_id', gameIds)

          if (countErr) throw countErr
          likeCountMap = new Map(
            (counts ?? []).map((c: { game_id: string; like_count: number }) => [c.game_id, c.like_count])
          )
        }

        const list: GameListItem[] = (games ?? []).map((g) => ({
          id: g.id,
          title: g.title,
          category: g.category,
          region: g.region,
          start_at: g.start_at,
          end_at: g.end_at,
          capacity: g.capacity,
          prefer_tags: g.prefer_tags ?? null,

          like_count: likeCountMap.get(g.id) ?? 0,
          is_liked: likedSet.has(g.id)
        }))

        setTabList(list)
      } catch (e: any) {
        console.error(e)
        setTabError(e?.message ?? '목록을 불러오지 못했어요.')
        setTabList([])
      } finally {
        setTabLoading(false)
      }
    }

    loadTab()
  }, [tab, userId, supabase])

  if (loading) {
    return (
      <main className="mx-auto max-w-md p-6">
        <p className="text-sm text-neutral-500">불러오는 중...</p>
      </main>
    )
  }

  const emptyText =
    tab === 'created'
      ? '아직 만든 놀이가 없어요.'
      : tab === 'liked'
        ? '아직 관심 표시한 놀이가 없어요.'
        : '아직 신청한 놀이가 없어요.'

  return (
    <main className="mx-auto max-w-md p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">마이페이지</h1>

        <Link href="/mypage/edit" className="rounded border px-3 py-2 text-sm">
          수정하기
        </Link>
      </div>

      {/* 프로필 카드 */}
      <section className="rounded border p-4 space-y-3">
        <div>
          <p className="text-sm text-neutral-500">닉네임</p>
          <p className="font-medium">{profile?.nickname}</p>
        </div>

        <div className="flex gap-6">
          <div>
            <p className="text-sm text-neutral-500">성별</p>
            <p>{profile?.gender ?? '-'}</p>
          </div>
          <div>
            <p className="text-sm text-neutral-500">나이대</p>
            <p>{profile?.age_group ?? '-'}</p>
          </div>
        </div>

        <div>
          <p className="text-sm text-neutral-500">거주 지역</p>
          <p>{profile?.home_region ?? '-'}</p>
        </div>

        <div>
          <p className="text-sm text-neutral-500">휴대폰 번호</p>
          <p className="flex items-center gap-2">
            <span>{profile?.phone ?? '-'}</span>
            {profile?.phone ? (
              <span className="text-xs text-neutral-500">{profile.phone_verified ? '인증됨' : '미인증'}</span>
            ) : null}
          </p>
          <p className="text-xs text-neutral-500 mt-1">휴대폰 인증 기능 전에는 번호 수정이 불가해요.</p>
        </div>
      </section>

      {/* ✅ 탭 */}
      <section className="space-y-3">
        <div className="flex gap-2">
          <TabButton active={tab === 'created'} onClick={() => setTab('created')}>
            내가 만든
          </TabButton>
          <TabButton active={tab === 'applied'} onClick={() => setTab('applied')}>
            신청한
          </TabButton>
          <TabButton active={tab === 'liked'} onClick={() => setTab('liked')}>
            관심
          </TabButton>
        </div>

        {/* 탭 컨텐츠 */}
        <div className="space-y-3">
          {tabLoading ? (
            <div className="jk-card">
              <p className="text-sm text-[color:var(--color-muted-foreground)]">불러오는 중...</p>
            </div>
          ) : appliedNotReady ? (
            <div className="jk-card">
              <p className="text-sm font-semibold">준비중이에요</p>
              <p className="mt-1 text-sm text-[color:var(--color-muted-foreground)]">
                신청한 놀이 탭은 Day 4(참여 신청/승인) 기능과 함께 열릴 예정이에요.
              </p>
            </div>
          ) : tabError ? (
            <div className="jk-card">
              <p className="text-sm text-red-600">{tabError}</p>
            </div>
          ) : tabList.length ? (
            tabList.map((game) => <GameCard key={game.id} game={game} />)
          ) : (
            <div className="jk-card">
              <p className="text-sm text-[color:var(--color-muted-foreground)]">{emptyText}</p>
            </div>
          )}
        </div>
      </section>

      <button
        className="w-full rounded border px-4 py-2"
        onClick={async () => {
          await supabase.auth.signOut()
          router.replace('/login')
        }}
      >
        로그아웃
      </button>
    </main>
  )
}

export default MyPage
