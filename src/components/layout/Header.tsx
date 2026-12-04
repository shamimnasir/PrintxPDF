import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { PLAN_LABEL } from '../../lib/api'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { TOOLS, CATEGORY_LABEL, MENUS } from '../../features/pdf/toolsMeta'
import { TOOL_ALIASES } from '../../content/toolAliases'
import { useUser } from '../../features/account/useUser'
import { applyTheme, store } from '../../lib/store'
import { dismissAnnouncement, getAnnouncementSnapshot, getThemeSnapshot, subscribeAnnouncement, subscribeTheme } from './headerState'
import { Wordmark } from './Wordmark'
import { BrandMark } from './BrandMark'
import { useSiteConfig } from '../../admin/useSiteConfig'
import { LANGUAGE_DIRECTORY, LANGUAGE_ROUTES, localizedGuidePath } from '../../content/localizedGuideRoutes'
import { CommandPalette, openToolSearch } from '../ui/CommandPalette'

/** Menus list the first few tools of each category; the category page lists the rest. */
const MENU_PER_CATEGORY = 6

function NavMenu({ label, children, id, open, setOpen, wide }: { label: string; id: string; children: React.ReactNode; open: string | null; setOpen: (v: string | null) => void; wide?: boolean }) {
  const isOpen = open === id
  return (
    <div
      className={`nav-item ${isOpen ? 'open' : ''}`}
      onMouseEnter={() => setOpen(id)}
      onMouseLeave={() => setOpen(null)}
    >
      <button className="nav-btn" onClick={() => setOpen(isOpen ? null : id)} aria-expanded={isOpen}>
        {label} <span aria-hidden>▾</span>
      </button>
      <div className={`nav-menu ${wide ? 'wide' : ''}`}>
        {children}
      </div>
    </div>
  )
}

export function Header() {
  const loc = useLocation()
  const [openState, setOpenState] = useState<{ id: string | null; path: string }>({ id: null, path: loc.pathname })
  const open = openState.path === loc.pathname ? openState.id : null
  const setOpen = (id: string | null) => setOpenState({ id, path: loc.pathname })
  const [menuState, setMenuState] = useState<{ open: boolean; path: string }>({ open: false, path: loc.pathname })
  const menu = menuState.path === loc.pathname && menuState.open
  const setMenu = (value: boolean) => setMenuState({ open: value, path: loc.pathname })
  const user = useUser()
  const ref = useRef<HTMLDivElement>(null)
  const dark = useSyncExternalStore(subscribeTheme, getThemeSnapshot, () => false)
  const cfg = useSiteConfig()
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
      <header className={`header ${menu ? 'menu-open' : ''}`}>
      <div className="container header-inner">
        <Link to="/" className="logo" aria-label={`${cfg.site.name} home`}>
          <BrandMark />
          <Wordmark name={cfg.site.name} />
        </Link>

        <nav id="main-nav" className="nav" aria-label="Main">
          {MENUS.map((m) => (
            <NavMenu key={m.id} label={m.label} id={m.id} open={open} setOpen={setOpen} wide>
              {m.categories.map((c) => {
                const inCat = visible.filter((t) => t.category === c)
                if (!inCat.length) return null
                return (
                  <div key={c} style={{ breakInside: 'avoid' }}>
                    <div className="menu-title">{CATEGORY_LABEL[c]}</div>
                    {inCat.slice(0, MENU_PER_CATEGORY).map((t) => (
                      <Link key={t.slug} to={`/tools/${t.slug}`}>
                        {t.name}
                      </Link>
                    ))}
                    {inCat.length > MENU_PER_CATEGORY && (
                      <Link to={`/tools/category/${c}`} className="menu-more">
                        All {inCat.length} →
                      </Link>
                    )}
                  </div>
                )
              })}
              {(() => {
                const aliases = TOOL_ALIASES.filter((alias) => {
                  const base = toolBySlug.get(alias.baseSlug)
                  return Boolean(base && !cfg.tools.hidden.includes(base.slug) && m.categories.includes(base.category))
                })
                if (!aliases.length) return null
                return (
                  <div style={{ breakInside: 'avoid' }}>
                    <div className="menu-title">Popular searches</div>
                    {aliases.map((alias) => (
                      <Link key={alias.slug} to={`/tools/${alias.slug}`}>
                        {alias.name}
                      </Link>
                    ))}
                  </div>
                )
              })()}
              {m.id === 'pdf' && (
                <div style={{ breakInside: 'avoid' }}>
                  <div className="menu-title">Learn</div>
                  <Link to="/blog">Guides</Link>
                  <Link to="/tools">All tools →</Link>
                </div>
              )}
            </NavMenu>
          ))}
          <NavMenu label="Website Tools" id="site" open={open} setOpen={setOpen}>
            <Link to="/print">Print any web page</Link>
            <Link to="/extensions/chrome">Chrome extension</Link>
            <Link to="/website-button">Print & PDF button for your site</Link>
            <Link to="/wordpress">WordPress plugin</Link>
            <Link to="/api">PDF API</Link>
          </NavMenu>
          <NavMenu label={currentLanguage?.shortName || 'En'} id="language" open={open} setOpen={setOpen}>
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
          <NavLink to="/donate" className="nav-btn nav-donate">
            ♥ Donate
          </NavLink>
        </nav>

        <div className="header-right">
          <button className="search-trigger" onClick={openToolSearch} aria-label="Search tools" title="Search tools (Ctrl+K)">
            <span aria-hidden="true">⌕</span>
            <span className="search-label">Search tools</span>
            <kbd>⌘K</kbd>
          </button>
          <button className="icon-btn" onClick={toggleTheme} aria-label="Toggle dark mode" title="Toggle theme">
            {dark ? '☀' : '☾'}
          </button>
          {user ? (
            <>
              <Link to="/account" className="btn btn-sm hide-mobile">
                {user.name}
                {user.plan !== 'free' && (
                  <span className="badge badge-acid" style={{ marginLeft: '0.4rem' }}>
                    {PLAN_LABEL[user.plan]}
                  </span>
                )}
              </Link>
              <button
                className="btn btn-sm btn-ghost hide-mobile"
                onClick={() => store.signOut()}
              >
                Sign out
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
          <button className="icon-btn burger" onClick={() => setMenu(!menu)} aria-label="Menu" aria-expanded={menu} aria-controls="main-nav">
            ≡
          </button>
        </div>
      </div>
      </header>
      <CommandPalette />
    </div>
  )
}
