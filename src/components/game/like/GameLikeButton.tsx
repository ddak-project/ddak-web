'use client'

import { ReactElement } from 'react'
import { useToggleGameLike } from '@/hooks/useToggleGameLike'

type Props = {
  gameId: string
  initialLiked: boolean
  initialCount: number
}

const GameLikeButton = ({ gameId, initialLiked, initialCount }: Props): ReactElement => {
  const { liked, count, pending, toggle } = useToggleGameLike({
    gameId,
    initialLiked,
    initialCount
  })

  return (
    <button
      type="button"
      disabled={pending}
      aria-pressed={liked}
      onClick={async (e) => {
        // ✅ Link 클릭 방지
        e.preventDefault()
        e.stopPropagation()
        await toggle()
      }}
      className={[
        'inline-flex items-center gap-1 rounded-full border px-2 py-1 text-xs',
        liked ? 'border-rose-300/40 bg-rose-500/10 text-rose-200' : 'border-neutral-300/20 text-neutral-200',
        pending ? 'opacity-60' : 'hover:border-neutral-200/40'
      ].join(' ')}
    >
      <span aria-hidden>{liked ? '♥' : '♡'}</span>
      <span>{count}</span>
    </button>
  )
}

export default GameLikeButton
