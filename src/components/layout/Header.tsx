import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { PLAN_LABEL } from '../../lib/api'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { TOOLS, MENUS } from '../../features/pdf/toolsMeta'
import { TOOL_ALIASES } from '../../content/toolAliases'
import { useUser } from '../../features/account/useUser'
import { applyTheme, store } from '../../lib/store'
import { dismissAnnouncement, getAnnouncementSnapshot, getThemeSnapshot, subscribeAnnouncement, subscribeTheme } from './headerState'
import { Logo } from './Logo'
import { MegaMenu } from './MegaMenu'
import { useSiteConfig } from '../../admin/useSiteConfig'
import { LANGUAGE_DIRECTORY, LANGUAGE_ROUTES, localizedGuidePath } from '../../content/localizedGuideRoutes'
import { CommandPalette, openToolSearch } from '../ui/CommandPalette'

/** Above this width the menus open on hover as panels; at or below it they live in the burger sheet. */
const DESKTOP = '(min-width: 1101px)'
const isDesktop = () => typeof window !== 'undefined' && window.matchMedia(DESKTOP).matches

type MenuControl = {
  open: string | null
  setOpen: (id: string | null) => void
  closeIf: (id: string) => void
  /** true while a pointer is pressed on a menu button, so the menu losing focus to it stays put until the click swaps them */
  pressing: () => boolean
  setPressing: (on: boolean) => void
}

function Caret() {
  return (
    <svg className="nav-caret" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" focusable="false">
      <path d="M2 3.5 5 6.5 8 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * One header menu. A mouse opens it by hovering; a tap, a click without a mouse, Enter or Space
 * toggle it. Pointer events carry the pointer type, so a tap is never read as a hover followed by
 * a click that closes it again. Focus leaving closes it; Escape is handled once, in Header.
 */
function NavMenu({ label, id, children, panel, className = '', control }: { label: string; id: string; children: React.ReactNode; panel?: boolean; className?: string; control: MenuControl }) {
  const { open, setOpen, closeIf, pressing, setPressing } = control
  const isOpen = open === id
  const btn = useRef<HTMLButtonElement>(null)
  const pointer = useRef('')
  const leave = useRef<number | undefined>(undefined)
  const hover = (e: React.PointerEvent) => e.pointerType === 'mouse' && isDesktop()
  useEffect(() => () => window.clearTimeout(leave.current), [])
  return (
    <div
      className={`nav-item${panel ? ' has-panel' : ''}${isOpen ? ' open' : ''}${className ? ` ${className}` : ''}`}
      onPointerEnter={(e) => {
        if (!hover(e)) return
        window.clearTimeout(leave.current)
        setOpen(id)
      }}
      onPointerLeave={(e) => {
        if (!hover(e)) return
        window.clearTimeout(leave.current)
        leave.current = window.setTimeout(() => closeIf(id), 140)
      }}
      onBlur={(e) => {
        // closing here when another menu's button is being pressed would move that button out
        // from under the finger before its click lands; the click swaps the two instead
        if (pressing() || e.currentTarget.contains(e.relatedTarget as Node | null)) return
        closeIf(id)
      }}
    >
      <button
        ref={btn}
        type="button"
        className="nav-btn"
        aria-expanded={isOpen}
        aria-controls={`menu-${id}`}
        onPointerDown={(e) => {
          pointer.current = e.pointerType
          setPressing(true)
          // a press that never becomes a click (a scroll, a drag away) must not leave this set;
          // after a tap the browser moves focus just after the finger lifts, hence the delay
          const done = new AbortController()
          const release = () => {
            done.abort()
            window.setTimeout(() => {
              setPressing(false)
              pointer.current = ''
            }, e.pointerType === 'mouse' ? 0 : 400)
          }
          window.addEventListener('pointerup', release, { signal: done.signal })
          window.addEventListener('pointercancel', release, { signal: done.signal })
        }}
        onClick={() => {
          // a mouse click on a menu that hovering already opened must not close it
          const mouse = pointer.current === 'mouse' && isDesktop()
          pointer.current = ''
          setPressing(false)
          const opening = mouse || !isOpen
          setOpen(opening ? id : null)
          // in the sheet, closing the section above can carry this button off the top
          if (opening && !isDesktop()) requestAnimationFrame(() => btn.current?.scrollIntoView({ block: 'nearest' }))
        }}
      >
        {label} <Caret />
      </button>
      <div
        id={`menu-${id}`}
        className={`nav-menu${panel ? ' mega' : ''}`}
        tabIndex={-1}
      >
        {children}
      </div>
    </div>
  )
}

export function Header() {
  const loc = useLocation()
  const [openState, setOpenState] = useState<{ id: string | null; swap: boolean }>({ id: null, swap: false })
  const open = openState.id
  // moving from one open menu straight to another swaps the panel without replaying the entrance
  const setOpen = (id: string | null) => setOpenState({ id, swap: Boolean(id && open && id !== open) })
  const closeIf = (id: string) => setOpenState((s) => (s.id === id ? { id: null, swap: false } : s))
  const [menu, setMenuOpen] = useState(false)
  // the sheet always opens and closes with every accordion section shut
  const setMenu = (value: boolean) => {
    setMenuOpen(value)
    setOpenState({ id: null, swap: false })
  }
  const closeAll = () => setMenu(false)
  // every navigation closes both, Back and Forward included: they return to an earlier history
  // entry, so anything keyed to the path or the entry would reopen. Adjusting state during render
  // is React's pattern for resetting it when a value changes.
  const [seenKey, setSeenKey] = useState(loc.key)
  if (seenKey !== loc.key) {
    setSeenKey(loc.key)
    setMenuOpen(false)
    setOpenState({ id: null, swap: false })
  }
  const pressing = useRef(false)
  const control: MenuControl = {
    open,
    setOpen,
    closeIf,
    pressing: () => pressing.current,
    setPressing: (on) => {
      pressing.current = on
    },
  }
  const user = useUser()
  const ref = useRef<HTMLDivElement>(null)
  const burger = useRef<HTMLButtonElement>(null)

  // a tap or click anywhere outside the header closes an open menu and the burger sheet
  const anyOpen = Boolean(open) || menu
  useEffect(() => {
    if (!anyOpen) return
    const away = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpenState({ id: null, swap: false })
        setMenuOpen(false)
      }
    }
    // Escape closes a menu wherever focus is, even one a hover opened. Focus inside the menu goes
    // back to its button; with no menu open, Escape closes the sheet and focuses the burger.
    const escape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return
      const item = document.querySelector('.header .nav-item.open')
      if (item) {
        const inside = item.contains(document.activeElement)
        setOpenState({ id: null, swap: false })
        if (inside) item.querySelector<HTMLButtonElement>('.nav-btn')?.focus()
        return
      }
      setMenuOpen(false)
      burger.current?.focus()
    }
    document.addEventListener('pointerdown', away)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', away)
      document.removeEventListener('keydown', escape)
    }
  }, [anyOpen])
  const cfg = useSiteConfig()
  // the static HTML is rendered in the published default mode, so hydration starts there too
  const dark = useSyncExternalStore(subscribeTheme, getThemeSnapshot, () => cfg.theme.defaultMode === 'dark')
  const annOpen = useSyncExternalStore(subscribeAnnouncement, getAnnouncementSnapshot, () => true)
  const ann = cfg.announcement

  // sticky offsets (editor toolbar, article sidebar, heading anchors) depend on the real
  // header height, which changes when the announcement bar is shown or the nav wraps
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const sync = () => document.documentElement.style.setProperty('--header-h', `${Math.round(el.getBoundingClientRect().height)}px`)
    sync()
    const ro = new ResizeObserver(sync)
    ro.observe(el)
    return () => ro.disconnect()
  }, [ann.enabled, annOpen])

  const toggleTheme = () => {
    const next = dark ? 'light' : 'dark'
    store.setSettings({ theme: next })
    applyTheme(next)
  }

  const visible = TOOLS.filter((t) => !cfg.tools.hidden.includes(t.slug))
  const toolBySlug = new Map(TOOLS.map((t) => [t.slug, t]))
  const currentLocalizedRoute = loc.pathname.match(/^\/([^/]+)\/([^/]+)(?:\/([^/]+))?\/?$/)
  const currentLocalizedPack = currentLocalizedRoute
    ? LANGUAGE_ROUTES.find((pack) => pack.locale.toLowerCase() === currentLocalizedRoute[1].toLowerCase() && pack.hub === currentLocalizedRoute[2])
    : undefined
  const currentLocalizedGuide = currentLocalizedRoute?.[3]
    ? currentLocalizedPack?.guides.find((guide) => guide.slug === currentLocalizedRoute[3])
    : undefined
  const englishGuideSlug = loc.pathname.match(/^\/blog\/(?:[^/]+\/)?([^/]+)\/?$/)?.[1]
  const englishGuideTopic = englishGuideSlug
    ? LANGUAGE_ROUTES.flatMap((pack) => pack.guides).find((guide) => guide.slug === englishGuideSlug || guide.topic === englishGuideSlug)?.topic
    : undefined
  const currentGuideTopic = currentLocalizedGuide?.topic ?? englishGuideTopic
  const currentLanguage = LANGUAGE_DIRECTORY.find((language) => language.locale === currentLocalizedPack?.locale)

  return (
    <div className="header-stack" ref={ref}>
      {ann.enabled && annOpen && (
        <div className="announce">
          <div className="container row" style={{ gap: '0.6rem', justifyContent: 'center' }}>
            <span>{ann.text}</span>
            {ann.linkText && (
              <Link to={ann.linkUrl} style={{ fontWeight: 900, textDecoration: 'underline' }}>
                {ann.linkText} →
              </Link>
            )}
            {ann.dismissible && (
              <button
                className="announce-x"
                aria-label="Dismiss"
                onClick={() => {
                  dismissAnnouncement()
                }}
              >
                ×
              </button>
            )}
          </div>
        </div>
      )}
      <header
        className={`header ${menu ? 'menu-open' : ''}`}
        onClick={(e) => {
          // any header link closes the menus, even one to the page already showing
          if ((e.target as Element).closest('a')) closeAll()
        }}
      >
      <div className="container header-inner">
        <Link to="/" className="logo" aria-label={`${cfg.site.name} home`}>
          <Logo name={cfg.site.name} />
        </Link>

        <nav id="main-nav" className={`nav${openState.swap ? ' is-swapping' : ''}`} aria-label="Main">
          {MENUS.map((m) => (
            <NavMenu key={m.id} label={m.label} id={m.id} control={control} panel>
              <MegaMenu
                categories={m.categories}
                tools={visible}
                aliases={TOOL_ALIASES.filter((alias) => {
                  const base = toolBySlug.get(alias.baseSlug)
                  return Boolean(base && !cfg.tools.hidden.includes(base.slug) && m.categories.includes(base.category))
                })}
              />
            </NavMenu>
          ))}
          <NavMenu label="Website Tools" id="site" control={control}>
            <Link to="/print">Print any web page</Link>
            <Link to="/extensions/chrome">Chrome extension</Link>
            <Link to="/website-button">Print & PDF button for your site</Link>
            <Link to="/wordpress">WordPress plugin</Link>
            <Link to="/api">PDF API</Link>
          </NavMenu>
          <NavMenu label={currentLanguage?.shortName || 'En'} id="language" control={control} className="nav-lang">
            <div className="menu-title">Browse guides</div>
            <Link to="/" lang="en" aria-label="English guides">En</Link>
            {LANGUAGE_DIRECTORY.map((language) => language.active ? (
              <Link
                key={language.locale}
                to={(() => {
                  const targetPack = LANGUAGE_ROUTES.find((pack) => pack.locale === language.locale)
                  const equivalent = currentGuideTopic ? targetPack?.guides.find((guide) => guide.topic === currentGuideTopic) : undefined
                  return targetPack ? localizedGuidePath(targetPack, equivalent?.slug) : language.path
                })()}
                lang={language.locale}
                aria-label={`${language.name} guides`}
              >
                {language.shortName}
              </Link>
            ) : (
              <span key={language.locale} className="language-coming-soon" aria-disabled="true" title="Guides are not available in this language yet">
                {language.name} <small>Coming soon</small>
              </span>
            ))}
          </NavMenu>
          {/* the bar's Donate link is hidden behind the burger, so the sheet carries its own */}
          <NavLink to="/donate" className="nav-btn nav-sheet-link">
            <span className="heart" aria-hidden="true">♥</span> Donate
          </NavLink>
          {/* on a phone the bar has no room for the account controls, so the sheet holds them */}
          {user ? (
            <>
              <Link to="/account" className="nav-btn nav-sheet-link nav-sheet-account">
                Account: {user.name}
              </Link>
              <button type="button" className="nav-btn nav-sheet-link nav-sheet-account" onClick={() => store.signOut()}>
                Sign out
              </button>
            </>
          ) : (
            <Link to="/signin" className="nav-btn nav-sheet-link nav-sheet-account">
              Log in
            </Link>
          )}
        </nav>

        <div className={`header-right${user ? ' is-signed-in' : ''}`}>
          <button className="search-trigger" onClick={openToolSearch} aria-label="Search tools" title="Search tools (Ctrl+K)">
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <circle cx="7" cy="7" r="4.75" fill="none" stroke="currentColor" strokeWidth="1.6" />
              <path d="m10.5 10.5 3.25 3.25" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
            <span className="search-label">Search</span>
            <kbd>⌘K</kbd>
          </button>
          <button className="icon-btn" onClick={toggleTheme} aria-label="Dark mode" aria-pressed={dark} title="Toggle theme">
            {dark ? '☀' : '☾'}
          </button>
          <NavLink to="/donate" className="nav-donate">
            <span className="heart" aria-hidden="true">♥</span> Donate
          </NavLink>
          {user ? (
            <>
              {/* a long name is cut short with an ellipsis; the plan badge shows only where the bar has room */}
              <Link to="/account" className="btn btn-sm header-account hide-mobile" title={`${user.name}: your account`}>
                <span className="account-name">{user.name}</span>
                {user.plan !== 'free' && <span className="badge badge-acid account-plan">{PLAN_LABEL[user.plan]}</span>}
              </Link>
              <button className="icon-btn header-signout hide-mobile" onClick={() => store.signOut()} aria-label="Sign out" title="Sign out">
                <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                  <path d="M6.5 2.75H3.75a1 1 0 0 0-1 1v8.5a1 1 0 0 0 1 1H6.5M10.5 5l3 3-3 3M13.25 8H6.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </>
          ) : (
            <>
              <Link to="/signin" className="btn btn-sm btn-ghost hide-mobile">
                Log in
              </Link>
              <Link to="/signup" className="btn btn-sm btn-acid">
                Sign up
              </Link>
            </>
          )}
          <button ref={burger} className="icon-btn burger" onClick={() => setMenu(!menu)} aria-label="Menu" aria-expanded={menu} aria-controls="main-nav">
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
              {menu ? (
                <path d="m4.5 4.5 9 9m0-9-9 9" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
              ) : (
                <path d="M3 5h12M3 9h12M3 13h12" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </div>
      </header>
      <CommandPalette />
    </div>
  )
}
