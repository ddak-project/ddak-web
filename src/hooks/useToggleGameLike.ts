'use client'

import { useCallback, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createSupabaseBrowserClient } from '@/lib/supabase/client'

type UseToggleGameLikeParams = {
  gameId: string
  initialLiked: boolean
  initialCount: number
  redirectToLogin?: boolean // default: true
}

type ToggleResult = { ok: true } | { ok: false; reason: 'UNAUTHORIZED' | 'ERROR'; error?: unknown }

export const useToggleGameLike = ({
  gameId,
  initialLiked,
  initialCount,
  redirectToLogin = true
}: UseToggleGameLikeParams): {
  liked: boolean
  count: number
  pending: boolean
  toggle: () => Promise<ToggleResult>
  setLiked: (liked: boolean) => void
  setCount: (count: number) => void
} => {
  const router = useRouter()
  const supabase = useMemo(() => createSupabaseBrowserClient(), [])
  const [liked, setLiked] = useState(initialLiked)
  const [count, setCount] = useState(initialCount)
  const [pending, setPending] = useState(false)

  const toggle = useCallback(async (): Promise<ToggleResult> => {
    if (pending) return { ok: false, reason: 'ERROR' }

    setPending(true)

    const nextLiked = !liked

    // ✅ optimistic
    setLiked(nextLiked)
    setCount((c) => c + (nextLiked ? 1 : -1))

    const {
      data: { session }
    } = await supabase.auth.getSession()

    if (!session) {
      // 롤백
      setLiked(!nextLiked)
      setCount((c) => c + (nextLiked ? -1 : 1))
      setPending(false)

      if (redirectToLogin) router.replace('/login')
      return { ok: false, reason: 'UNAUTHORIZED' }
    }

    const userId = session.user.id

    if (nextLiked) {
      const { error } = await supabase.from('game_likes').insert({
        game_id: gameId,
        user_id: userId
      })

      if (error) {
        // 롤백
        setLiked(!nextLiked)
        setCount((c) => c + (nextLiked ? -1 : 1))
        setPending(false)
        return { ok: false, reason: 'ERROR', error }
      }

      setPending(false)
      return { ok: true }
    }

    const { error } = await supabase.from('game_likes').delete().eq('game_id', gameId).eq('user_id', userId)

    if (error) {
      // 롤백
      setLiked(!nextLiked)
      setCount((c) => c + (nextLiked ? -1 : 1))
      setPending(false)
      return { ok: false, reason: 'ERROR', error }
    }

    setPending(false)
    return { ok: true }
  }, [pending, liked, supabase, gameId, router, redirectToLogin])

  return {
    liked,
    count,
    pending,
    toggle,
    // 필요하면 외부에서 동기화도 가능하게
    setLiked,
    setCount
  }
}
