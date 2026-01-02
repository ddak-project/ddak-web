import { ReactElement } from 'react'

const Loading = (): ReactElement => {
  return (
    <main className="jk-container">
      <div className="space-y-3">
        <div className="h-8 w-3/4 animate-pulse rounded bg-black/10" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-black/10" />
      </div>

      <div className="mt-6 jk-card">
        <div className="grid grid-cols-2 gap-3">
          <div className="h-10 animate-pulse rounded bg-black/10" />
          <div className="h-10 animate-pulse rounded bg-black/10" />
          <div className="h-10 animate-pulse rounded bg-black/10" />
          <div className="h-10 animate-pulse rounded bg-black/10" />
        </div>
        <div className="mt-4 h-10 animate-pulse rounded bg-black/10" />
      </div>

      <div className="mt-6 space-y-3">
        <div className="jk-card h-24 animate-pulse bg-black/5" />
        <div className="jk-card h-24 animate-pulse bg-black/5" />
      </div>
    </main>
  )
}

export default Loading
