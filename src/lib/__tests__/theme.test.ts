import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { chosenTheme, effectiveTheme, store } from '../store'

const KEY = 'pxp:settings'

describe('theme choice', () => {
  beforeEach(() => localStorage.clear())
  afterEach(() => vi.unstubAllGlobals())

  it('follows the published default while the visitor has chosen nothing', () => {
    expect(chosenTheme()).toBeUndefined()
    expect(effectiveTheme('dark')).toBe('dark')
    expect(effectiveTheme('light')).toBe('light')
    expect(store.getSettings().theme).toBeUndefined()
  })

  it('records no theme when only another setting changes', () => {
    store.setSettings({ defaultPageSize: 'Letter' })
    expect(JSON.parse(localStorage.getItem(KEY)!).theme).toBeUndefined()
    expect(effectiveTheme('dark')).toBe('dark')
    expect(store.getSettings().defaultPageSize).toBe('Letter')
  })

  it.each(['light', 'dark', 'system'] as const)('honours a stored %s choice, also after other changes', (theme) => {
    store.setSettings({ theme })
    store.setSettings({ defaultTextSize: 'L' })
    expect(effectiveTheme(theme === 'dark' ? 'light' : 'dark')).toBe(theme)
  })

  it.each(['not json', 'null', '"dark"', '{"theme":"neon"}', '{"defaultPageSize":"A4"}'])('treats %s as no choice', (raw) => {
    localStorage.setItem(KEY, raw)
    expect(effectiveTheme('dark')).toBe('dark')
    expect(store.getSettings().defaultImageSize).toBe('large')
  })

  it.each(['light', 'system', 'dark'])('ignores a %s value saved before the dark default', (theme) => {
    localStorage.setItem(KEY, JSON.stringify({ theme, defaultPageSize: 'Letter' }))
    expect(effectiveTheme('dark')).toBe('dark')
    expect(store.getSettings().defaultPageSize).toBe('Letter')
  })

  it('index.html reads the same epoch before first paint', async () => {
    const { readFileSync } = await import('node:fs')
    const { THEME_EPOCH } = await import('../store')
    expect(readFileSync('index.html', 'utf8')).toContain(`s.themeEpoch === ${THEME_EPOCH}`)
  })

  it('survives storage that throws', () => {
    const blocked = () => {
      throw new Error('blocked')
    }
    vi.stubGlobal('localStorage', { getItem: blocked, setItem: blocked, removeItem: blocked, clear: blocked })
    expect(effectiveTheme('dark')).toBe('dark')
    expect(store.setSettings({ theme: 'light' }).theme).toBe('light')
    expect(effectiveTheme('dark')).toBe('dark')
  })
})
