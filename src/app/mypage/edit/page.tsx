'use client'

import { ReactElement, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createSupabaseBrowserClient } from '@/lib/supabase/client'

const AGE_GROUPS = ['10대', '20대', '30대', '40대', '50대', '60대 이상'] as const
const GENDERS = ['여성', '남성', '기타/선택안함'] as const

type ProfileEditable = {
  nickname: string
  gender: string | null
  age_group: string | null
  home_region: string | null
  phone: string | null
  phone_verified: boolean | null
}

type NicknameCheckState =
  | { status: 'idle' }
  | { status: 'checking' }
  | { status: 'ok' }
  | { status: 'duplicated' }
  | { status: 'invalid'; message: string }

const normalizeNickname = (v: string): string => v.trim()

const isValidNickname = (v: string): { ok: true } | { ok: false; message: string } => {
  const n = normalizeNickname(v)
  if (!n) return { ok: false, message: '닉네임을 입력해줘.' }
  if (n.length < 2) return { ok: false, message: '닉네임은 2자 이상이어야 해.' }
  if (n.length > 20) return { ok: false, message: '닉네임은 20자 이하로 해줘.' }
  // 필요하면 금칙어/특수문자 제한 추가 가능
  return { ok: true }
}

const MyPageEdit = (): ReactElement => {
  const router = useRouter()
  const supabase = useMemo(() => createSupabaseBrowserClient(), [])

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [userId, setUserId] = useState<string | null>(null)
  const [initialNickname, setInitialNickname] = useState<string>('')

  const [form, setForm] = useState({
    nickname: '',
    gender: GENDERS[0] as string,
    age_group: AGE_GROUPS[1] as string,
    home_region: ''
  })

  const [phoneInfo, setPhoneInfo] = useState<{ phone: string | null; phone_verified: boolean | null }>({
    phone: null,
    phone_verified: null
  })

  const [nicknameCheck, setNicknameCheck] = useState<NicknameCheckState>({ status: 'idle' })

  const onChange = (k: keyof typeof form, v: string): void => {
    setForm((p) => ({ ...p, [k]: v }))
    if (k === 'nickname') setNicknameCheck({ status: 'idle' }) // 입력 바뀌면 재체크 필요
  }

  useEffect(() => {
    const init = async (): Promise<void> => {
      setError(null)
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

      if (error || !data) {
        console.error(error)
        router.replace('/login')
        return
      }

      const p = data as ProfileEditable
      const nn = p.nickname ?? ''

      setInitialNickname(nn)
      setForm({
        nickname: nn,
        gender: (p.gender ?? GENDERS[0]) as string,
        age_group: (p.age_group ?? AGE_GROUPS[1]) as string,
        home_region: p.home_region ?? ''
      })

      setPhoneInfo({ phone: p.phone ?? null, phone_verified: p.phone_verified ?? null })
      setLoading(false)
    }

    init()
  }, [router, supabase])

  const checkNicknameDuplicate = async (): Promise<void> => {
    if (!userId) return

    const raw = form.nickname
    const valid = isValidNickname(raw)
    if (!valid.ok) {
      setNicknameCheck({ status: 'invalid', message: valid.message })
      return
    }

    const nn = normalizeNickname(raw)

    // 닉네임이 그대로면 체크 불필요
    if (nn === initialNickname) {
      setNicknameCheck({ status: 'ok' })
      return
    }

    setNicknameCheck({ status: 'checking' })

    // ✅ 중복 체크: 동일 닉네임을 가진 다른 유저가 있는지
    // (대소문자 무시를 DB에서 강제하므로, 여기서는 ilike로 느슨하게 체크)
    const { data, error } = await supabase.from('profiles').select('user_id').ilike('nickname', nn).limit(1)

    if (error) {
      console.error(error)
      setNicknameCheck({ status: 'invalid', message: '닉네임 확인 중 오류가 발생했어요.' })
      return
    }

    const existsOther = (data ?? []).some((x: { user_id: string }) => x.user_id !== userId)

    setNicknameCheck(existsOther ? { status: 'duplicated' } : { status: 'ok' })
  }

  const validate = (): string | null => {
    const nValid = isValidNickname(form.nickname)
    if (!nValid.ok) return nValid.message
    if (!form.home_region.trim()) return '거주 지역(~동)을 입력해줘.'
    if (!GENDERS.includes(form.gender as any)) return '성별 값이 올바르지 않아.'
    if (!AGE_GROUPS.includes(form.age_group as any)) return '나이대 값이 올바르지 않아.'
    if (nicknameCheck.status === 'duplicated') return '이미 사용 중인 닉네임이야.'
    if (nicknameCheck.status === 'checking') return '닉네임 확인이 끝난 후 저장해줘.'
    return null
  }

  const onSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault()
    setError(null)

    if (!userId) {
      router.replace('/login')
      return
    }

    // 저장 직전에도 한 번 체크(최소한)
    await checkNicknameDuplicate()

    const msg = validate()
    if (msg) {
      setError(msg)
      return
    }

    setSaving(true)
    try {
      const payload = {
        nickname: normalizeNickname(form.nickname),
        gender: form.gender,
        age_group: form.age_group,
        home_region: form.home_region.trim()
        // ✅ phone은 업데이트하지 않음
      }

      const { error } = await supabase.from('profiles').update(payload).eq('user_id', userId)

      if (error) {
        // ✅ DB 유니크 충돌 처리
        if ((error as any)?.code === '23505') {
          throw new Error('이미 사용 중인 닉네임이야. 다른 닉네임으로 바꿔줘.')
        }
        throw error
      }

      router.replace('/mypage')
      router.refresh()
    } catch (err: any) {
      setError(err?.message ?? '저장 중 오류가 발생했어요.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-md p-6">
        <p className="text-sm text-neutral-500">불러오는 중...</p>
      </main>
    )
  }

  const nicknameHint =
    nicknameCheck.status === 'checking'
      ? '확인 중...'
      : nicknameCheck.status === 'ok'
        ? '사용 가능한 닉네임이에요.'
        : nicknameCheck.status === 'duplicated'
          ? '이미 사용 중인 닉네임이에요.'
          : nicknameCheck.status === 'invalid'
            ? nicknameCheck.message
            : ' '

  const canSave =
    !saving &&
    nicknameCheck.status !== 'checking' &&
    nicknameCheck.status !== 'duplicated' &&
    nicknameCheck.status !== 'invalid'

  return (
    <main className="mx-auto max-w-md p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">내 정보 수정</h1>
        <button type="button" className="text-sm underline" onClick={() => router.back()}>
          뒤로
        </button>
      </div>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">닉네임</label>
          <input
            className="w-full rounded border p-2"
            value={form.nickname}
            onChange={(e) => onChange('nickname', e.target.value)}
            onBlur={checkNicknameDuplicate}
            maxLength={20}
            required
          />
          <p
            className={[
              'text-xs',
              nicknameCheck.status === 'duplicated' || nicknameCheck.status === 'invalid'
                ? 'text-red-600'
                : nicknameCheck.status === 'ok'
                  ? 'text-emerald-700'
                  : 'text-neutral-500'
            ].join(' ')}
          >
            {nicknameHint}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <label className="text-sm font-medium">성별</label>
            <select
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
            <label className="text-sm font-medium">나이대</label>
            <select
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
          <label className="text-sm font-medium">거주지역 (~동)</label>
          <input
            className="w-full rounded border p-2"
            value={form.home_region}
            onChange={(e) => onChange('home_region', e.target.value)}
            placeholder="서초구 서초동"
            required
          />
        </div>

        {/* phone은 표시만 */}
        <div className="space-y-2">
          <label className="text-sm font-medium">휴대폰 번호</label>
          <input className="w-full rounded border p-2 bg-neutral-100" value={phoneInfo.phone ?? ''} readOnly />
          <p className="text-xs text-neutral-500">
            {phoneInfo.phone ? (phoneInfo.phone_verified ? '인증됨' : '미인증') : '등록된 번호가 없어요.'} · 인증 기능
            전에는 수정할 수 없어요.
          </p>
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          disabled={!canSave}
          className="w-full rounded bg-black px-4 py-2 text-white disabled:opacity-50"
          type="submit"
        >
          {saving ? '저장 중...' : '저장하기'}
        </button>

        <button type="button" className="w-full rounded border px-4 py-2" onClick={() => router.replace('/mypage')}>
          취소
        </button>
      </form>
    </main>
  )
}

export default MyPageEdit
