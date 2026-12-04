// Favourite and recently used tools, remembered in this browser only. Storage may be missing or
// throw (private windows, blocked site data); everything still works, it just forgets.
import { useSyncExternalStore } from 'react'

const FAV = 'pxp:fav-tools'
const RECENT = 'pxp:recent-tools'
const MAX_RECENT = 8
const EMPTY: string[] = []

const listeners = new Set<() => void>()
const cache = new Map<string, string[]>()

function read(key: string): string[] {
  if (cache.has(key)) return cache.get(key)!
  let v: string[] = EMPTY
  try {
    const raw = window.localStorage.getItem(key)
    const parsed = raw ? (JSON.parse(raw) as unknown) : null
    if (Array.isArray(parsed)) v = parsed.filter((x): x is string => typeof x === 'string').slice(0, 64)
  } catch {
    v = EMPTY
  }
  cache.set(key, v)
  return v
}

function write(key: string, v: string[]) {
  cache.set(key, v)
  try {
    window.localStorage.setItem(key, JSON.stringify(v))
  } catch {
    /* storage unavailable */
  }
  listeners.forEach((l) => l())
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  const onStorage = (e: StorageEvent) => {
    if (e.key === FAV || e.key === RECENT) {
      cache.delete(e.key)
      l()
    }
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(l)
    window.removeEventListener('storage', onStorage)
  }
}

export const toolPrefs = {
  favourites: () => read(FAV),
  recent: () => read(RECENT),
  isFavourite: (slug: string) => read(FAV).includes(slug),
  toggleFavourite(slug: string) {
    const cur = read(FAV)
    write(FAV, cur.includes(slug) ? cur.filter((s) => s !== slug) : [slug, ...cur])
  },
  visit(slug: string) {
    const cur = read(RECENT)
    if (cur[0] === slug) return
    write(RECENT, [slug, ...cur.filter((s) => s !== slug)].slice(0, MAX_RECENT))
  },
  clear() {
    write(FAV, [])
    write(RECENT, [])
  },
}

/** Server and first client render see no preferences, so hydration matches the static HTML. */
export const useFavourites = () => useSyncExternalStore(subscribe, () => read(FAV), () => EMPTY)
export const useRecentTools = () => useSyncExternalStore(subscribe, () => read(RECENT), () => EMPTY)
