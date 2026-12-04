import { Suspense, useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { handoffRouteChanged } from '../../lib/handoff'
import { Header } from './Header'
import { Footer } from './Footer'
import { useHydrated } from '../useHydrated'
import { ErrorBoundary } from '../ErrorBoundary'

/** Shown while a route chunk loads, and by app-only routes until they mount after hydration. */
export function RouteLoading() {
  return (
    <div className="container section center">
      <div className="badge badge-acid">Loading…</div>
    </div>
  )
}

export function Layout() {
  const { pathname, search } = useLocation()
  const hydrated = useHydrated()
  // a file handed to the next page must not survive to the page after it
  useEffect(() => handoffRouteChanged(), [pathname])
  // the editor view gets no footer so the paper sits on a clean desk; decided after hydration
  // because the static /print page is rendered without a query string
  const q = new URLSearchParams(search)
  const bare = hydrated && pathname === '/print' && (q.has('url') || q.has('sample') || q.has('paste') || q.has('post'))
  return (
    <>
      <Header />
      <main>
        <ErrorBoundary>
          <Suspense fallback={<RouteLoading />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
      {!bare && <Footer />}
    </>
  )
}
