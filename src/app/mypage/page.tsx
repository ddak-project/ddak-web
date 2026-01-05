'use client'

import { ReactElement, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createSupabaseBrowserClient } from '@/lib/supabase/client'

type Profile = {
  nickname: string
  gender: string | null
  age_group: string | null
  home_region: string | null
}

const MyPage = (): ReactElement => {
  const supabase = createSupabaseBrowserClient()
  const router = useRouter()

  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const init = async (): Promise<void> => {
      /** 1️⃣ 로그인 세션 확인 */
      const {
        data: { session }
      } = await supabase.auth.getSession()

      if (!session) {
        router.replace('/login')
        return
      }

      /** 2️⃣ 내 프로필 조회 */
      const { data, error } = await supabase
        .from('profiles')
        .select('nickname, gender, age_group, home_region')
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

  /** 로딩 중 */
  if (loading) {
    return (
      <main className="mx-auto max-w-md p-6">
        <p className="text-sm text-neutral-500">불러오는 중...</p>
      </main>
    )
  }

  /** 로그인 O 상태 */
  return (
    <main className="mx-auto max-w-md p-6 space-y-6">
      <h1 className="text-2xl font-bold">마이페이지</h1>

      <section className="rounded border p-4 space-y-2">
        <div>
          <p className="text-sm text-neutral-500">닉네임</p>
          <p className="font-medium">{profile?.nickname}</p>
        </div>

        <div className="flex gap-4">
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
