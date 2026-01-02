'use client'

import { ReactElement, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createSupabaseBrowserClient } from '@/lib/supabase/client'

const AGE_GROUPS = ['10대', '20대', '30대', '40대', '50대', '60대 이상'] as const
const GENDERS = ['여성', '남성', '기타/선택안함'] as const

const SignupPage = (): ReactElement => {
  const supabase = createSupabaseBrowserClient()
  const router = useRouter()

  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    email: '',
    password: '',
    name: '',
    nickname: '',
    gender: GENDERS[0],
    age_group: AGE_GROUPS[1],
    phone: '',
    home_region: ''
  })
  const [error, setError] = useState<string | null>(null)

  const onChange = (k: string, v: string): void => setForm((p) => ({ ...p, [k]: v }))

  const onSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      // // 1) Auth 가입
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email: form.email,
        password: form.password
      })
      if (signUpError) throw signUpError
      if (!signUpData.user) throw new Error('유저 생성 실패')

      // profiles insert (RLS 통과하려면 session 필요할 수 있음)
      // ✅ 안전하게 하려면 insert 전에 session 체크 & 없으면 로그인 먼저
      const { data: sessionData } = await supabase.auth.getSession()

      if (!sessionData.session) {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: form.email,
          password: form.password
        })
        if (signInError) throw signInError
      }

      // 이제 profiles insert
      const { error: profileError } = await supabase.from('profiles').insert({
        user_id: signUpData.user.id,
        name: form.name.trim(),
        nickname: form.nickname.trim(),
        gender: form.gender,
        age_group: form.age_group,
        phone: form.phone.trim(),
        phone_verified: false,
        home_region: form.home_region.trim()
      })
      if (profileError) throw profileError

      router.replace('/') // 홈
    } catch (err: any) {
      setError(err?.message ?? '회원가입 중 오류가 발생했어요.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="text-2xl font-bold">회원가입</h1>
      <p className="mt-2 text-sm text-muted-foreground">잠깐놀자는 자기소개 없이 놀기만 하는 플랫폼이에요.</p>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div className="space-y-2">
          <label htmlFor="email" className="text-sm font-medium">
            이메일
          </label>
          <input
            id="email"
            className="w-full rounded border p-2"
            value={form.email}
            onChange={(e) => onChange('email', e.target.value)}
            required
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="password" className="text-sm font-medium">
            비밀번호
          </label>
          <input
            id="password"
            type="password"
            className="w-full rounded border p-2"
            value={form.password}
            onChange={(e) => onChange('password', e.target.value)}
            required
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="name" className="text-sm font-medium">
            이름
          </label>
          <input
            id="name"
            className="w-full rounded border p-2"
            value={form.name}
            onChange={(e) => onChange('name', e.target.value)}
            required
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="nickname" className="text-sm font-medium">
            닉네임
          </label>
          <input
            id="nickname"
            className="w-full rounded border p-2"
            value={form.nickname}
            onChange={(e) => onChange('nickname', e.target.value)}
            required
          />
          <p className="text-xs text-muted-foreground">가입 후 닉네임만 수정할 수 있어요.</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <label htmlFor="gender" className="text-sm font-medium">
              성별
            </label>
            <select
              id="gender"
              className="w-full rounded border p-2"
              value={form.gender}
              onChange={(e) => onChange('gender', e.target.value)}
            >
              {GENDERS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label htmlFor="age_group" className="text-sm font-medium">
              나이대
            </label>
            <select
              id="age_group"
              className="w-full rounded border p-2"
              value={form.age_group}
              onChange={(e) => onChange('age_group', e.target.value)}
            >
              {AGE_GROUPS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="phone" className="text-sm font-medium">
            휴대폰 번호
          </label>
          <input
            id="phone"
            className="w-full rounded border p-2"
            value={form.phone}
            onChange={(e) => onChange('phone', e.target.value)}
            placeholder="01012345678"
            required
          />
          <p className="text-xs text-muted-foreground">인증 기능은 곧 붙일게요(필수).</p>
        </div>

        <div className="space-y-2">
          <label htmlFor="home_region" className="text-sm font-medium">
            거주지역 (~동)
          </label>
          <input
            id="home_region"
            className="w-full rounded border p-2"
            value={form.home_region}
            onChange={(e) => onChange('home_region', e.target.value)}
            placeholder="서초구 서초동"
            required
          />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button disabled={loading} className="w-full rounded bg-black px-4 py-2 text-white disabled:opacity-50">
          {loading ? '가입 중...' : '가입하기'}
        </button>

        <button type="button" onClick={() => router.push('/login')} className="w-full rounded border px-4 py-2">
          이미 계정이 있어요
        </button>
      </form>
    </main>
  )
}

export default SignupPage
