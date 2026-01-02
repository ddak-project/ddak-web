'use client'

import { ReactElement } from 'react'
import { useRouter } from 'next/navigation'
import { createSupabaseBrowserClient } from '@/lib/supabase/client'

const MyPage = (): ReactElement => {
  const supabase = createSupabaseBrowserClient()
  const router = useRouter()

  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="text-2xl font-bold">마이페이지</h1>
      <button
        className="mt-6 w-full rounded border px-4 py-2"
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
