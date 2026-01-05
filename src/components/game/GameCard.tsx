import { ReactElement } from 'react'
import Link from 'next/link'
import GameLikeButton from '@/components/game/like/GameLikeButton'

export type GameListItem = {
  id: string
  title: string
  category: string
  region: string
  start_at: string
  end_at: string
  capacity: number
  prefer_tags: string[] | null

  like_count: number
  is_liked: boolean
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

type Props = {
  game: GameListItem
}

const GameCard = ({ game }: Props): ReactElement => {
  return (
    <Link href={`/game/${game.id}`} className="block">
      <article className="jk-card">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-semibold leading-snug">{game.title}</h3>

          <div className="flex items-center gap-2">
            <GameLikeButton gameId={game.id} initialLiked={game.is_liked} initialCount={game.like_count} />
            <span className="jk-badge shrink-0">{game.category}</span>
          </div>
        </div>

        <p className="mt-2 text-sm text-[color:var(--color-muted-foreground)]">
          {game.region} · {formatKoreanDateTime(game.start_at)}
        </p>

        <div className="mt-3 flex flex-wrap gap-2">
          {game.prefer_tags?.slice(0, 3).map((tag) => (
            <span key={tag} className="text-xs border px-2 py-1" style={{ borderRadius: 'var(--radius-sm)' }}>
              #{tag}
            </span>
          ))}
        </div>

        <div className="mt-3 text-xs text-[color:var(--color-muted-foreground)]">최소 3명 · 정원 {game.capacity}명</div>
      </article>
    </Link>
  )
}

export default GameCard
