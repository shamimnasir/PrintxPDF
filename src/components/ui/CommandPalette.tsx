import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CATEGORY_LABEL } from '../../features/pdf/toolsMeta'
import { useVisibleTools } from '../../features/pdf/useTools'
import { searchTools } from '../../features/pdf/toolSearch'
import { useFavourites, useRecentTools } from '../../lib/toolPrefs'

const OPEN_EVENT = 'pxp:open-search'
/** Opens the palette from anywhere, e.g. the header button. */
export const openToolSearch = () => window.dispatchEvent(new Event(OPEN_EVENT))

/**
 * Cmd+K (Ctrl+K) or "/" opens a search over every tool. Arrow keys move, Enter opens. With an
 * empty box it shows favourites, then recently used tools, then the most used ones.
 */
export function CommandPalette() {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const navigate = useNavigate()
  const tools = useVisibleTools()
  const show = (next: boolean) => {
    if (next) {
      setQ('')
      setActive(0)
    }
    setOpen(next)
  }
  const favs = useFavourites()
  const recent = useRecentTools()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && (e.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        show(!open)
      } else if (e.key === '/' && !typing && !open) {
        e.preventDefault()
        show(true)
      }
    }
    const onOpen = () => show(true)
    window.addEventListener('keydown', onKey)
    window.addEventListener(OPEN_EVENT, onOpen)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener(OPEN_EVENT, onOpen)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const t = setTimeout(() => input.current?.focus(), 0)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      clearTimeout(t)
      document.body.style.overflow = prev
    }
  }, [open])

  const bySlug = useMemo(() => new Map(tools.map((t) => [t.slug, t])), [tools])
  const sections = useMemo(() => {
    if (q.trim()) return [{ title: 'Tools', items: searchTools(tools, q, 40) }]
    const pick = (slugs: string[]) => slugs.map((s) => bySlug.get(s)).filter((t): t is NonNullable<typeof t> => !!t)
    const popular = pick(['merge-pdf', 'compress-pdf', 'pdf-to-word', 'jpg-to-pdf', 'split-pdf', 'sign-pdf', 'ocr-pdf', 'image-converter', 'word-counter', 'qr-code'])
    return [
      { title: 'Favourites', items: pick(favs).slice(0, 6) },
      { title: 'Recently used', items: pick(recent).filter((t) => !favs.includes(t.slug)).slice(0, 6) },
      { title: 'Popular', items: popular },
    ].filter((s) => s.items.length)
  }, [q, tools, favs, recent, bySlug])
  const flat = sections.flatMap((s) => s.items)

  useEffect(() => {
    list.current?.querySelector<HTMLElement>(`[data-i="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [active])

  if (!open) return null
  const go = (slug: string) => {
    setOpen(false)
    navigate(`/tools/${slug}`)
  }
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => Math.min(flat.length - 1, a + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => Math.max(0, a - 1))
    } else if (e.key === 'Enter' && flat[active]) {
      e.preventDefault()
      go(flat[active].slug)
    } else if (e.key === 'Escape') setOpen(false)
  }

  let i = -1
  return (
    <div className="cmdk-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}>
      <div className="cmdk" role="dialog" aria-modal="true" aria-label="Search tools">
        <div className="cmdk-head">
          <span aria-hidden="true">⌕</span>
          <input
            ref={input}
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              setActive(0)
            }}
            onKeyDown={onKeyDown}
            placeholder={`Search ${tools.length} tools…`}
            aria-label="Search tools"
            role="combobox"
            aria-expanded="true"
            aria-controls="cmdk-list"
            aria-activedescendant={flat[active] ? `cmdk-${flat[active].slug}` : undefined}
          />
          <kbd>Esc</kbd>
        </div>
        <ul className="cmdk-list" id="cmdk-list" role="listbox" ref={list}>
          {sections.map((s) => (
            <li key={s.title} role="presentation">
              <div className="cmdk-section">{s.title}</div>
              <ul role="group" aria-label={s.title}>
                {s.items.map((t) => {
                  i++
                  const n = i
                  return (
                    <li
                      key={`${s.title}-${t.slug}`}
                      id={`cmdk-${t.slug}`}
                      data-i={n}
                      role="option"
                      aria-selected={n === active}
                      className={`cmdk-item${n === active ? ' is-active' : ''}`}
                      onMouseMove={() => setActive(n)}
                      onClick={() => go(t.slug)}
                    >
                      <span className="cmdk-icon" aria-hidden="true">
                        {t.icon}
                      </span>
                      <span className="cmdk-text">
                        <strong>{t.name}</strong>
                        <small>{t.short}</small>
                      </span>
                      <span className="cmdk-cat">{CATEGORY_LABEL[t.category]}</span>
                    </li>
                  )
                })}
              </ul>
            </li>
          ))}
          {!flat.length && <li className="cmdk-empty">No tool matches “{q}”. Try a shorter word, like “pdf”, “image” or “json”.</li>}
        </ul>
        <div className="cmdk-foot">
          <span>
            <kbd>↑</kbd> <kbd>↓</kbd> to move
          </span>
          <span>
            <kbd>Enter</kbd> to open
          </span>
          <span>
            <kbd>⌘</kbd>
            <kbd>K</kbd> anywhere
          </span>
        </div>
      </div>
    </div>
  )
}
