'use client'

import { ReactElement } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

type NavItem = {
  href: string
  label: string
  icon: (active: boolean) => ReactElement
  isCenter?: boolean
}

const isActivePath = (pathname: string, href: string): boolean => {
  if (href === '/') return pathname === '/'
  return pathname === href || pathname.startsWith(`${href}/`)
}

const IconHome = (active: boolean): ReactElement => (
  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="M3 10.5 12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1v-10.5Z"
      fill={active ? 'var(--color-ink)' : 'none'}
      stroke="var(--color-ink)"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
  </svg>
)

const IconHeart = (active: boolean): ReactElement => (
  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="M12 21s-7-4.6-9.2-9C1.2 8.5 3.4 6 6.4 6c1.7 0 3 .8 3.6 1.7C10.6 6.8 11.9 6 13.6 6c3 0 5.2 2.5 3.6 6-2.2 4.4-9.2 9-9.2 9Z"
      fill={active ? 'var(--color-primary-soft)' : 'none'}
      stroke="var(--color-ink)"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
  </svg>
)

const IconPlus = (active: boolean): ReactElement => (
  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 5v14M5 12h14" stroke="white" strokeWidth={active ? '2.4' : '2.2'} strokeLinecap="round" />
  </svg>
)

const IconCommunity = (active: boolean): ReactElement => (
  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="M20 15a4 4 0 0 1-4 4H9l-5 3V7a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v8Z"
      fill={active ? 'var(--color-primary-soft)' : 'none'}
      stroke="var(--color-ink)"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
  </svg>
)

const IconMy = (active: boolean): ReactElement => (
  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
    <circle
      cx="12"
      cy="8"
      r="3.3"
      fill={active ? 'var(--color-primary-soft)' : 'none'}
      stroke="var(--color-ink)"
      strokeWidth="1.6"
    />
    <path
      d="M4.5 21c1.5-4 4.6-6 7.5-6s6 2 7.5 6"
      fill="none"
      stroke="var(--color-ink)"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </svg>
)

const NAV_ITEMS: NavItem[] = [
  { href: '/', label: '홈', icon: IconHome },
  { href: '/like', label: '관심', icon: IconHeart },
  { href: '/game/new', label: '등록', icon: IconPlus, isCenter: true },
  { href: '/community', label: '커뮤니티', icon: IconCommunity },
  { href: '/mypage', label: '마이', icon: IconMy }
]

const BottomNav = (): ReactElement => {
  const pathname = usePathname()

  return (
    <nav
      aria-label="하단 내비게이션"
      className="fixed bottom-0 left-0 right-0 z-50 border-t"
      style={{
        background: 'var(--color-paper)',
        borderColor: '#E0E0E0',
        paddingBottom: 'env(safe-area-inset-bottom)'
      }}
    >
      <div className="mx-auto grid max-w-md grid-cols-5 px-2 py-2">
        {NAV_ITEMS.map((item) => {
          const active = isActivePath(pathname, item.href)

          // 중앙 “등록”은 버튼 톤으로
          if (item.isCenter) {
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-label="놀이 등록"
                className="flex flex-col items-center justify-center gap-1 px-2 py-2"
                style={{ color: 'var(--color-ink)' }}
              >
                <span
                  className="grid h-11 w-11 place-items-center border"
                  style={{
                    borderRadius: '999px',
                    background: 'var(--color-ink)',
                    borderColor: 'var(--color-ink)',
                    boxShadow: 'var(--shadow-md)'
                  }}
                >
                  {item.icon(active)}
                </span>
                <span className="text-xs font-semibold">등록</span>
              </Link>
            )
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className="flex flex-col items-center justify-center gap-1 rounded-sm px-2 py-2 text-xs transition"
              style={{
                color: active ? 'var(--color-ink)' : 'var(--color-muted-foreground)',
                transitionTimingFunction: 'var(--ease-default)',
                transitionDuration: 'var(--duration-normal)'
              }}
            >
              <span className="grid place-items-center">{item.icon(active)}</span>
              <span className={active ? 'font-semibold' : 'font-medium'}>{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

export default BottomNav
