'use client'

import { ReactElement, useMemo, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'

type Props = {
  categoryOptions: string[]
  regionOptions: string[]
}

const HomeSearchFilters = ({ categoryOptions, regionOptions }: Props): ReactElement => {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const initialQ = searchParams.get('q') ?? ''
  const initialCategory = searchParams.get('category') ?? ''
  const initialRegion = searchParams.get('region') ?? ''

  const [q, setQ] = useState<string>(initialQ)
  const [category, setCategory] = useState<string>(initialCategory)
  const [region, setRegion] = useState<string>(initialRegion)

  const qs = useMemo((): URLSearchParams => {
    return new URLSearchParams(searchParams.toString())
  }, [searchParams])

  const apply = (): void => {
    const next = new URLSearchParams(qs.toString())

    const qTrimmed = q.trim()
    if (qTrimmed) next.set('q', qTrimmed)
    else next.delete('q')

    if (category) next.set('category', category)
    else next.delete('category')

    if (region) next.set('region', region)
    else next.delete('region')

    router.push(`${pathname}?${next.toString()}`)
  }

  const reset = (): void => {
    setQ('')
    setCategory('')
    setRegion('')
    router.push(pathname)
  }

  const onSubmit = (e: React.FormEvent): void => {
    e.preventDefault()
    apply()
  }

  return (
    <section className="mt-6">
      <form onSubmit={onSubmit} className="space-y-3">
        {/* 검색 */}
        <div className="space-y-2">
          <label htmlFor="q" className="text-sm font-medium">
            검색 (제목/지역)
          </label>
          <input
            id="q"
            className="jk-input"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="예) 경찰과 도둑, 서초동"
          />
        </div>

        {/* 필터 */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <label htmlFor="category" className="text-sm font-medium">
              카테고리
            </label>
            <select id="category" className="jk-select" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">전체</option>
              {categoryOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label htmlFor="region" className="text-sm font-medium">
              지역 (~동)
            </label>
            <select id="region" className="jk-select" value={region} onChange={(e) => setRegion(e.target.value)}>
              <option value="">전체</option>
              {regionOptions.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-1">
          <button type="button" onClick={reset} className="jk-btn-outline">
            초기화
          </button>
          <button type="submit" className="jk-btn-primary">
            적용
          </button>
        </div>
      </form>
    </section>
  )
}

export default HomeSearchFilters
