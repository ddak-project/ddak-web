'use client'

import { ReactElement } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'

const NearbySwitch = (): ReactElement => {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const nearOn = (searchParams.get('near') ?? '') === '1'

  const toggle = (): void => {
    const next = new URLSearchParams(searchParams.toString())
    if (nearOn) next.delete('near')
    else next.set('near', '1')

    router.push(`${pathname}?${next.toString()}`)
    router.refresh()
  }

  return (
    <div className="mt-5 flex items-center justify-between">
      <div>
        <p className="text-sm font-semibold">내 주변 보기</p>
        <p className="text-xs text-[color:var(--color-muted-foreground)]">내 거주지역(~동) 기준으로 보여줘요</p>
      </div>

      <button
        type="button"
        onClick={toggle}
        className="relative h-8 w-14 border"
        aria-pressed={nearOn}
        style={{
          borderRadius: '999px',
          borderColor: 'var(--color-ink)',
          background: nearOn ? 'var(--color-ink)' : 'transparent'
        }}
      >
        <span
          className="absolute top-1 grid h-6 w-6 place-items-center bg-white"
          style={{
            left: nearOn ? 'calc(100% - 28px)' : '4px',
            borderRadius: '999px',
            transition: 'left var(--duration-normal) var(--ease-default)'
          }}
        />
      </button>
    </div>
  )
}

export default NearbySwitch
