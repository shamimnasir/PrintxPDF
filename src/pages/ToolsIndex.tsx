import { useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { CATEGORY_BLURB, CATEGORY_LABEL, type ToolCategory } from '../features/pdf/toolsMeta'
import { useVisibleTools } from '../features/pdf/useTools'
import { searchTools } from '../features/pdf/toolSearch'
import { breadcrumbSchema, SITE_URL, useSeo } from '../lib/seo'
import { ToolCard } from '../features/pdf/ToolCard'
import { useFavourites, useRecentTools } from '../lib/toolPrefs'
import NotFound from './NotFound'
import '../features/pdf/tools.css'

const CATS = Object.keys(CATEGORY_LABEL) as ToolCategory[]
const isCategory = (c: string | undefined): c is ToolCategory => !!c && (CATS as string[]).includes(c)

/** /tools lists every tool; /tools/category/<cat> lists one category with its own title. */
export default function ToolsIndex() {
  const { cat } = useParams()
  const [params] = useSearchParams()
  const [q, setQ] = useState(() => params.get('q') || '')
  const all = useVisibleTools()
  const favs = useFavourites()
  const recent = useRecentTools()
  const category = isCategory(cat) ? cat : undefined
  const scope = category ? all.filter((t) => t.category === category) : all
  const counts = useMemo(() => Object.fromEntries(CATS.map((c) => [c, all.filter((t) => t.category === c).length])), [all])
  const browserOnly = scope.filter((t) => t.status !== 'server').length
  const hits = q.trim() ? searchTools(scope, q, 500) : null
  const bySlug = new Map(all.map((t) => [t.slug, t]))
  const pick = (slugs: string[]) => slugs.map((s) => bySlug.get(s)).filter((t): t is NonNullable<typeof t> => !!t)

  const path = category ? `/tools/category/${category}` : '/tools'
  const label = category ? CATEGORY_LABEL[category] : ''
  useSeo({
    title: category ? `${label} Tools: ${scope.length} Free Online Tools | PrintxPDF` : `All ${all.length} Free Online Tools: PDF, Image, Text and More`,
    description: category
      ? `${CATEGORY_BLURB[category]} ${scope.length} free tools, no sign-up and no watermark. Each one says whether it runs in your browser or on our server.`
      : `${all.length} free tools for PDFs, images, text, data, code and everyday jobs. ${all.filter((t) => t.status !== 'server').length} run entirely in your browser; every server tool is labelled.`,
    path,
    keywords: category ? [`${label.toLowerCase()} tools`, `free ${label.toLowerCase()} tools`, `online ${label.toLowerCase()}`] : ['free online tools', 'free pdf tools', 'image tools', 'text tools', 'developer tools'],
    noindex: !!cat && (!category || !scope.length),
    schema: [
      breadcrumbSchema([
        { name: 'Home', path: '/' },
        { name: 'Tools', path: '/tools' },
        ...(category ? [{ name: label, path }] : []),
      ]),
      {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: category ? `${label} tools` : 'All tools',
        numberOfItems: scope.length,
        itemListElement: scope.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, description: t.short, url: `${SITE_URL}/tools/${t.slug}` })),
      },
    ],
  })

  if (cat && (!category || !scope.length)) return <NotFound />

  const shownCats = category ? [category] : CATS
  return (
    <div className="container section">
      {category && (
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link to="/tools">All tools</Link> / <span>{label}</span>
        </nav>
      )}
      <span className="eyebrow">
        {scope.length} tools · {browserOnly} work fully in your browser
      </span>
      <h1>{category ? `${label} tools` : 'Every tool, free'}</h1>
      <p className="lead">
        {category
          ? CATEGORY_BLURB[category]
          : 'PDF, image, text, data, code and everyday tools in one place. Each one says up front whether it runs in your browser or sends the file to our server, and what happens to your file either way.'}
      </p>

      <div className="tools-filter">
        <input className="input" type="search" placeholder={`Search ${scope.length} tools…`} value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search tools" />
        <span className="muted tools-filter-hint">
          Tip: press <kbd>/</kbd> or <kbd>⌘K</kbd> anywhere to search.
        </span>
      </div>

      <nav className="cat-chips" aria-label="Tool categories">
        <Link to="/tools" className={`cat-chip${!category ? ' is-active' : ''}`}>
          All <span>{all.length}</span>
        </Link>
        {CATS.filter((c) => counts[c]).map((c) => (
          <Link key={c} to={`/tools/category/${c}`} className={`cat-chip${c === category ? ' is-active' : ''}`}>
            {CATEGORY_LABEL[c]} <span>{counts[c]}</span>
          </Link>
        ))}
      </nav>

      {hits ? (
        <div style={{ marginBottom: '3rem' }}>
          <h2 style={{ fontSize: '1.4rem' }}>
            {hits.length} {hits.length === 1 ? 'match' : 'matches'} for “{q}”
          </h2>
          {hits.length ? (
            <div className="grid grid-3">
              {hits.map((t) => (
                <ToolCard key={t.slug} tool={t} showStatus />
              ))}
            </div>
          ) : (
            <p className="muted">Nothing matches. Try a shorter word, or clear the box to see every tool.</p>
          )}
        </div>
      ) : (
        <>
          {!category && pick(favs).length > 0 && (
            <div style={{ marginBottom: '3rem' }}>
              <h2 style={{ fontSize: '1.6rem' }}>★ Your favourites</h2>
              <div className="grid grid-4">
                {pick(favs).map((t) => (
                  <ToolCard key={t.slug} tool={t} />
                ))}
              </div>
            </div>
          )}
          {!category && pick(recent).length > 0 && (
            <div style={{ marginBottom: '3rem' }}>
              <h2 style={{ fontSize: '1.6rem' }}>Recently used</h2>
              <div className="grid grid-4">
                {pick(recent).slice(0, 4).map((t) => (
                  <ToolCard key={t.slug} tool={t} />
                ))}
              </div>
            </div>
          )}
          {shownCats.map((c) => {
            const list = scope.filter((t) => t.category === c)
            if (!list.length) return null
            return (
              <section key={c} id={c} style={{ marginBottom: '3rem' }}>
                <div className="cat-head">
                  <h2 style={{ fontSize: '1.8rem', margin: 0 }}>{CATEGORY_LABEL[c]}</h2>
                  {!category && (
                    <Link to={`/tools/category/${c}`} className="muted">
                      {list.length} tools →
                    </Link>
                  )}
                </div>
                {!category && <p className="muted">{CATEGORY_BLURB[c]}</p>}
                <div className="grid grid-3">
                  {list.map((t) => (
                    <ToolCard key={t.slug} tool={t} showStatus />
                  ))}
                </div>
              </section>
            )
          })}
        </>
      )}
    </div>
  )
}
