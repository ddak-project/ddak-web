import { ReactElement } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import GameLikeButton from '@/components/game/like/GameLikeButton'
import { createSupabaseServerClient } from '@/lib/supabase/server'

type PageProps = {
  params: Promise<{ id: string }>
  searchParams?: Promise<Record<string, string | string[] | undefined>>
}

type GameDetail = {
  id: string
  host_id: string
  title: string
  category: string
  description: string
  talk_level: string
  activity_level: string
  space_type: string
  space_decision: string
  region: string
  start_at: string
  end_at: string
  capacity: number
  prefer_tags: string[] | null
  avoid_tags: string[] | null
  host_note: string | null
  status: 'OPEN' | 'CLOSED' | 'ENDED' | 'CANCELED' | string
  created_at: string

  // ✅ 좋아요 추가
  like_count: number
  is_liked: boolean
}

type TabKey = 'info' | 'qna' | 'review'

const normalizeParam = (v: string | string[] | undefined): string => {
  if (!v) return ''
  if (Array.isArray(v)) return v[0] ?? ''
  return v
}

const formatKoreanDateTime = (iso: string): string => {
  const d = new Date(iso)
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  const hh = String(d.getHours()).padStart(2, '0')
  const min = String(d.getMinutes()).padStart(2, '0')
  return `${yyyy}.${mm}.${dd} ${hh}:${min}`
}

const mapTalkLevel = (v: string): string => {
  if (v === 'silent') return '말 안 해요'
  if (v === 'minimal') return '최소한만'
  if (v === 'free') return '자유롭게'
  return v
}

const mapActivityLevel = (v: string): string => {
  if (v === 'low') return '낮음'
  if (v === 'medium') return '보통'
  if (v === 'high') return '높음'
  return v
}

const mapSpaceType = (v: string): string => {
  if (v === 'indoor') return '실내'
  if (v === 'outdoor') return '실외'
  return v
}

const mapSpaceDecision = (v: string): string => {
  if (v === 'host') return '놀이부장이 정해요'
  if (v === 'together') return '다 같이 정해요'
  return v
}

const getTab = (searchParams?: Record<string, string | string[] | undefined>): TabKey => {
  const raw = normalizeParam(searchParams?.tab)
  if (raw === 'qna' || raw === 'review' || raw === 'info') return raw
  return 'info'
}

const Badge = ({ children }: { children: string }): ReactElement => {
  return <span className="jk-badge">{children}</span>
}

const TabButton = ({ href, active, label }: { href: string; active: boolean; label: string }): ReactElement => {
  return (
    <Link
      href={href}
      className="px-3 py-2 text-sm border"
      style={{
        borderRadius: 'var(--radius-sm)',
        background: active ? 'var(--color-ink)' : 'transparent',
        color: active ? 'white' : 'var(--color-ink)',
        borderColor: 'var(--color-ink)'
      }}
    >
      {label}
    </Link>
  )
}

const GameDetailPage = async ({ params, searchParams }: PageProps): Promise<ReactElement> => {
  const supabase = await createSupabaseServerClient()
  const { id } = await params
  const resolvedSearchParams = searchParams ? await searchParams : undefined

  // 로그인 유저
  const {
    data: { user }
  } = await supabase.auth.getUser()

  // 게임 상세
  const { data: game, error } = await supabase
    .from('games')
    .select(
      'id,host_id,title,category,description,talk_level,activity_level,space_type,space_decision,region,start_at,end_at,capacity,prefer_tags,avoid_tags,host_note,status,created_at'
    )
    .eq('id', id)
    .single()

  if (error || !game) notFound()

  // ✅ 좋아요 수 (뷰) — 없으면 0
  const { data: likeCountRow } = await supabase
    .from('game_like_counts')
    .select('like_count')
    .eq('game_id', id)
    .maybeSingle()

  const like_count = likeCountRow?.like_count ?? 0

  // ✅ 내가 좋아요 했는지
  let is_liked = false
  if (user?.id) {
    const { data: likedRow } = await supabase
      .from('game_likes')
      .select('id')
      .eq('game_id', id)
      .eq('user_id', user.id)
      .maybeSingle()

    is_liked = Boolean(likedRow?.id)
  }

  const g: GameDetail = {
    ...(game as Omit<GameDetail, 'like_count' | 'is_liked'>),
    like_count,
    is_liked
  }

  const tab = getTab(resolvedSearchParams)

  const isHost = Boolean(user?.id && user.id === g.host_id)
  const canApply = g.status === 'OPEN'

  return (
    <main className="jk-container">
      {/* Top */}
      <header>
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-2">
            <h1 className="text-2xl font-bold leading-snug">{g.title}</h1>
            <div className="flex flex-wrap items-center gap-2">
              <Badge>{g.category}</Badge>
              <span className="text-xs border px-2 py-1" style={{ borderRadius: 'var(--radius-sm)' }}>
                {g.status}
              </span>

              {/* ✅ 좋아요 버튼 (상세) */}
              <GameLikeButton gameId={g.id} initialLiked={g.is_liked} initialCount={g.like_count} />
            </div>
          </div>

          <Link
            href="/"
            className="text-sm border px-3 py-2"
            style={{ borderRadius: 'var(--radius-sm)', borderColor: 'var(--color-ink)' }}
          >
            목록
          </Link>
        </div>

        <p className="mt-3 text-sm text-[color:var(--color-muted-foreground)]">
          {g.region} · {formatKoreanDateTime(g.start_at)} ~ {formatKoreanDateTime(g.end_at)}
        </p>
      </header>

      {/* 핵심 요약 카드 */}
      <section className="mt-6 jk-card">
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-xs text-[color:var(--color-muted-foreground)]">말하기</p>
            <p className="font-medium">{mapTalkLevel(g.talk_level)}</p>
          </div>
          <div>
            <p className="text-xs text-[color:var(--color-muted-foreground)]">움직임</p>
            <p className="font-medium">{mapActivityLevel(g.activity_level)}</p>
          </div>
          <div>
            <p className="text-xs text-[color:var(--color-muted-foreground)]">공간</p>
            <p className="font-medium">{mapSpaceType(g.space_type)}</p>
          </div>
          <div>
            <p className="text-xs text-[color:var(--color-muted-foreground)]">공간대관</p>
            <p className="font-medium">{mapSpaceDecision(g.space_decision)}</p>
          </div>
        </div>

        <div className="mt-4 text-xs text-[color:var(--color-muted-foreground)]">최소 3명 · 정원 {g.capacity}명</div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <button className="jk-btn-outline" type="button">
            공유
          </button>

          {isHost ? (
            <button className="jk-btn-primary" type="button">
              놀이부장 관리
            </button>
          ) : (
            <button className="jk-btn-primary" type="button" disabled={!canApply}>
              {canApply ? '참여 신청' : '모집 마감'}
            </button>
          )}
        </div>
      </section>

      {/* 선호/불편 태그 */}
      <section className="mt-6 space-y-3">
        {g.prefer_tags?.length ? (
          <div className="jk-card">
            <p className="text-sm font-semibold">이런 분 선호해요</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {g.prefer_tags.map((tag) => (
                <span key={tag} className="text-xs border px-2 py-1" style={{ borderRadius: 'var(--radius-sm)' }}>
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        ) : null}

        {g.avoid_tags?.length ? (
          <div className="jk-card">
            <p className="text-sm font-semibold">이런 분은 불편해요</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {g.avoid_tags.map((tag) => (
                <span key={tag} className="text-xs border px-2 py-1" style={{ borderRadius: 'var(--radius-sm)' }}>
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        ) : null}
      </section>

      {/* Tabs */}
      <section className="mt-6">
        <div className="flex gap-2">
          <TabButton href={`/game/${g.id}?tab=info`} active={tab === 'info'} label="정보" />
          <TabButton href={`/game/${g.id}?tab=qna`} active={tab === 'qna'} label="문의" />
          <TabButton href={`/game/${g.id}?tab=review`} active={tab === 'review'} label="리뷰" />
        </div>

        <div className="mt-3">
          {tab === 'info' && (
            <div className="jk-card">
              <p className="text-sm font-semibold">놀이 설명</p>
              <p className="mt-2 text-sm leading-relaxed">{g.description}</p>

              {g.host_note ? (
                <>
                  <p className="mt-5 text-sm font-semibold">놀이부장의 말</p>
                  <p className="mt-2 text-sm leading-relaxed text-[color:var(--color-ink-soft)]">{g.host_note}</p>
                </>
              ) : null}
            </div>
          )}

          {tab === 'qna' && (
            <div className="jk-card">
              <p className="text-sm font-semibold">놀이 문의 게시판</p>
              <p className="mt-2 text-sm text-[color:var(--color-muted-foreground)]">
                Day 5~6에 붙일 예정이에요. 참여 희망자가 질문을 남기고, 놀이부장이 답변하는 구조입니다.
              </p>
            </div>
          )}

          {tab === 'review' && (
            <div className="jk-card">
              <p className="text-sm font-semibold">놀이 리뷰</p>
              <p className="mt-2 text-sm text-[color:var(--color-muted-foreground)]">
                Day 5에 리뷰 작성/사진 업로드(최대 5장)를 붙일 예정이에요.
              </p>
            </div>
          )}
        </div>
      </section>

      <div className="mt-8">
        <p className="text-xs text-[color:var(--color-muted-foreground)]">
          ※ 잠깐놀자는 친목이 아닌 “놀이”를 중개합니다. 참여 후 취소는 시작 24시간 전까지만 가능해요.
        </p>
      </div>
    </main>
  )
}

export default GameDetailPage
