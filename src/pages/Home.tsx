import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ToolCard } from '../features/pdf/ToolCard'
import { useVisibleTools } from '../features/pdf/useTools'
import { CATEGORY_BLURB, CATEGORY_LABEL, type ToolCategory } from '../features/pdf/toolsMeta'
import { useSiteConfig } from '../admin/useSiteConfig'
import { ToolShot } from '../components/ui/ToolShot'
import { breadcrumbSchema, softwareSchema, useSeo } from '../lib/seo'
import '../features/pdf/tools.css'

/** Splits a headline like "Print only what matters." into "Print only what " + "matters." so only the last word is emphasised. */
function lastWord(text: string): [string, string] {
  const t = text.trim()
  if (!t) return ['', '']
  const i = t.lastIndexOf(' ')
  return i === -1 ? ['', t] : [t.slice(0, i + 1), t.slice(i + 1)]
}

export default function Home() {
  const nav = useNavigate()
  const cfg = useSiteConfig()
  const tools = useVisibleTools()
  const [h1Lead, h1Last] = lastWord(cfg.home.headline1)
  const [h2Lead, h2Last] = lastWord(cfg.home.headline2)
  useSeo({
    title: `${cfg.site.name} | ${cfg.site.tagline}`,
    description: cfg.site.description,
    path: '/',
    keywords: cfg.seo.keywords,
    noindex: cfg.seo.noindexAll,
    schema: [
      breadcrumbSchema([{ name: 'Home', path: '/' }]),
      softwareSchema({ name: cfg.site.name, description: cfg.site.description, path: '/' }),
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: cfg.site.name,
        url: cfg.site.url,
        description: cfg.site.description,
        potentialAction: { '@type': 'SearchAction', target: `${cfg.site.url}/tools?q={q}`, 'query-input': 'required name=q' },
      },
    ],
  })
  const [url, setUrl] = useState('')
  const [drag, setDrag] = useState(false)

  const go = (e: FormEvent) => {
    e.preventDefault()
    nav(url.trim() ? `/print?url=${encodeURIComponent(url.trim())}` : '/print')
  }
  const onFile = (files: FileList | null) => {
    if (!files?.[0]) return
    const f = files[0]
    const ext = f.name.split('.').pop()?.toLowerCase()
    const target = ext === 'pdf' ? 'organize-pdf' : ext === 'docx' ? 'word-to-pdf' : ext === 'xlsx' || ext === 'csv' ? 'excel-to-pdf' : ext === 'html' ? 'html-to-pdf' : 'jpg-to-pdf'
    nav(`/tools/${target}`)
  }

  return (
    <>
      <section className="section" style={{ paddingBottom: '2rem' }}>
        <div className="container center">
          <span className="eyebrow">{cfg.home.eyebrow.replace('{count}', String(tools.length))}</span>
          <h1 style={{ maxWidth: '14ch', margin: '0 auto 1rem' }}>
            {h1Lead}
            {h1Last && <span className="acid-mark">{h1Last}</span>}
            <br />
            {h2Lead}
            {h2Last && <span className="alarm">{h2Last}</span>}
          </h1>
          <p className="lead" style={{ margin: '0 auto 2.5rem' }}>{cfg.home.lead}</p>

          <div className="grid grid-2" style={{ maxWidth: 980, margin: '0 auto', textAlign: 'left' }}>
            <label
              className={`card ${drag ? 'card-acid' : ''}`}
              style={{ cursor: 'pointer', minHeight: 230, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}
              onDragOver={(e) => {
                e.preventDefault()
                setDrag(true)
              }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => {
                e.preventDefault()
                setDrag(false)
                onFile(e.dataTransfer.files)
              }}
            >
              <div style={{ fontSize: '2.2rem' }}>⬆</div>
              <h2 className="home-action-title" style={{ margin: '0.5rem 0 0.25rem' }}>{cfg.home.fileCardTitle}</h2>
              <p className="muted" style={{ margin: '0 0 0.75rem' }}>{cfg.home.fileCardText.replace('{count}', String(tools.length))}</p>
              <span className="btn btn-sm btn-ink" style={{ alignSelf: 'flex-start' }}>
                Drop a file or click to browse
              </span>
              <input type="file" hidden onChange={(e) => onFile(e.target.files)} />
              <div className="mono muted" style={{ fontSize: '0.7rem', marginTop: '0.75rem' }}>
                PDF · WORD · EXCEL · IMAGES · HTML
              </div>
            </label>

            {/* action/method/name make this a working GET form on its own, so a visitor who hits
                Go before the JavaScript has loaded still lands on /print?url=… instead of nothing */}
            <form className="card" style={{ minHeight: 230, display: 'flex', flexDirection: 'column', justifyContent: 'center' }} action="/print" method="get" onSubmit={go}>
              <div style={{ fontSize: '2.2rem' }}>⌘</div>
              <h2 className="home-action-title" style={{ margin: '0.5rem 0 0.25rem' }}>{cfg.home.urlCardTitle}</h2>
              <p className="muted" style={{ margin: '0 0 0.75rem' }}>{cfg.home.urlCardText}</p>
              <div className="clip-input" style={{ boxShadow: 'none' }}>
                <input type="text" name="url" inputMode="url" placeholder="https://example.com/article" value={url} onChange={(e) => setUrl(e.target.value)} aria-label="URL" />
                <button type="submit">Go</button>
              </div>
              <div className="mono muted" style={{ fontSize: '0.7rem', marginTop: '0.75rem' }}>
                Or try a <Link to="/print?sample=sourdough">sample page</Link> · even faster with the{' '}
                <Link to="/extensions/chrome">extension</Link>
              </div>
            </form>
          </div>

          {/* The three objections a first-time visitor actually has, answered before they scroll. */}
          <ul className="promise-row">
            <li>
              <strong>Every tool is free.</strong> No account, no card, no watermark, no download limit.
            </li>
            <li>
              <strong>Nothing to subscribe to.</strong> There are no plans and no trials, so nothing can turn into a charge.
            </li>
            <li>
              <strong>Kept running by donations.</strong> If a tool saved you time, you can chip in once. It unlocks nothing.
            </li>
          </ul>

          <div className="card card-ink" style={{ maxWidth: 980, margin: '1.5rem auto 0', textAlign: 'left', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', gap: '1.5rem', alignItems: 'center' }}>
            <div>
              <span className="eyebrow" style={{ color: 'var(--acid-dim)' }}>How it stays free</span>
              <h2 style={{ color: 'white', margin: '0.4rem 0 0.45rem' }}>{tools.length} tools, no limits. Funded by people who chip in.</h2>
              <p style={{ color: 'rgba(255,255,255,.78)', margin: 0, maxWidth: '62ch' }}>
                Browser tools run on your device and have no limit at all. PowerPoint, ebook, PDF/A and password conversions run on our server, free, with a fair-use ceiling of 60 a month per connection. A one-off donation covers that server.
              </p>
            </div>
            <Link to="/donate" className="btn btn-acid">♥ Donate →</Link>
          </div>
        </div>
      </section>

      {cfg.home.showMarquee && cfg.home.marquee.length > 0 && (
      <div className="marquee" aria-hidden>
        <div className="marquee-track">
          {[...cfg.home.marquee, ...cfg.home.marquee].map((l, i) => (
            <span key={i} style={{ padding: '0 2rem' }}>
              {l} ✦
            </span>
          ))}
        </div>
      </div>
      )}

      <section className="section" style={{ paddingBottom: '1rem' }}>
        <div className="container">
          <div className="card card-acid" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.1fr) minmax(280px, 0.9fr)', gap: '2rem', alignItems: 'center' }}>
            <div>
              <span className="eyebrow">New · Privacy-first PDF Editor</span>
              <h2 style={{ margin: '0.5rem 0 0.75rem' }}>Edit, sign and prepare PDFs without uploading them.</h2>
              <p style={{ fontWeight: 600, maxWidth: '54ch' }}>
                Add text, highlights, comments, signatures and fillable fields, reorder pages, delete pages, then download the result. Your original file stays unchanged in your browser.
              </p>
              <div className="row" style={{ gap: '0.6rem', flexWrap: 'wrap' }}>
                <Link to="/tools/edit-pdf" className="btn btn-ink">Open the PDF editor</Link>
                <Link to="/blog/edit/how-to-edit-a-pdf" className="btn">See how it works</Link>
              </div>
            </div>
            <ToolShot slug="edit-pdf" compact caption="One local editor for annotations, fields, signatures and page work." />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="row between" style={{ alignItems: 'flex-end', marginBottom: '2rem' }}>
            <div>
              <span className="eyebrow">Popular PDF tools</span>
              <h2 style={{ margin: 0 }}>
                {tools.length} tools.
                <br />
                One tab. No account.
              </h2>
            </div>
            <Link to="/tools" className="btn">
              All {tools.length} tools →
            </Link>
          </div>
          <div className="grid grid-4">
            {tools.filter((t) => t.status === 'real')
              .slice(0, 12)
              .map((t) => (
                <ToolCard key={t.slug} tool={t} />
              ))}
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="container">
          <span className="eyebrow">Browse by category</span>
          <h2>Far more than PDFs.</h2>
          <div className="grid grid-3 cat-grid" style={{ marginTop: '1.5rem' }}>
            {(Object.keys(CATEGORY_LABEL) as ToolCategory[]).map((c) => {
              const n = tools.filter((t) => t.category === c).length
              if (!n) return null
              return (
                <Link key={c} to={`/tools/category/${c}`} className="card card-hover cat-card">
                  <strong>{CATEGORY_LABEL[c]}</strong>
                  <span className="cat-count">{n} tools</span>
                  <p className="muted">{CATEGORY_BLURB[c]}</p>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {cfg.home.showHowItWorks && (
      <section className="section band-ink">
        <div className="container">
          <span className="eyebrow" style={{ color: 'var(--footer-accent)' }}>
            How the page cleaner works
          </span>
          <div className="grid grid-3" style={{ marginTop: '1rem' }}>
            {[
              ['01', 'Paste a link', 'We load the page and keep only the article, right in your browser. Menus, sidebars, pop-ups and comment threads are gone before you see it.'],
              ['02', 'Keep what you want', 'Click any paragraph, image or table to remove it, or drag across a whole section. Resize the text, shrink the images, undo with one key.'],
              ['03', 'Print, save or send', 'Print it with crisp text, save it as a PDF or an image, or email it to yourself. Your edits stay in this browser.'],
            ].map(([n, h, p]) => (
              <div key={n} style={{ borderTop: '3px solid var(--footer-accent)', paddingTop: '1rem' }}>
                <div className="mono" style={{ color: 'var(--footer-accent)', fontSize: '2rem', fontWeight: 600 }}>{n}</div>
                <h3 style={{ color: 'inherit' }}>{h}</h3>
                <p style={{ opacity: 0.85 }}>{p}</p>
              </div>
            ))}
          </div>
          <Link to="/print" className="btn btn-acid btn-lg" style={{ marginTop: '1rem' }}>
            Clean a page now →
          </Link>
        </div>
      </section>
      )}

      {cfg.home.showProducts && (
      <section className="section">
        <div className="container">
          <span className="eyebrow">Beyond the website</span>
          <h2>Take it wherever you work.</h2>
          <div className="grid grid-2" style={{ marginTop: '2rem' }}>
            {[
              ['PDF tools', 'Everything a document needs: create, edit, fill in, organize, protect, black out private details, compare, convert. Browser tools never upload your file.', '/tools', 'Open the tools'],
              ['Chrome extension', 'One click on any page opens it in the page cleaner. Right-click a link or some highlighted text to send just that. It reads nothing until you click.', '/extensions/chrome', 'Get the extension'],
              ['WordPress plugin', 'Install the free plugin from WordPress.org. Add Print, Save as PDF and Email buttons, with no plugin account or API key.', '/wordpress', 'Get the plugin'],
              ['Signatures', 'Draw or type a signature, place it on any page, add the date, download. Save it for next time.', '/tools/sign-pdf', 'Sign a PDF'],
            ].map(([h, p, to, cta]) => (
              <div key={h} className="card">
                <h3>{h}</h3>
                <p>{p}</p>
                <Link to={to} className="btn btn-sm btn-acid">
                  {cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>
      )}

      {cfg.home.showPrivacy && (
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="card card-acid" style={{ display: 'grid', gap: '1.5rem', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', alignItems: 'center' }}>
            <div>
              <h2 style={{ margin: 0 }}>Privacy is not a feature. It is how the site is built.</h2>
            </div>
            <div>
              <p style={{ margin: 0, fontWeight: 600 }}>
                Most tools process your PDF in your browser, on your computer. Jobs that require our server are labelled
                before you upload; those files travel over a secure connection and are deleted when processing finishes.
              </p>
            </div>
          </div>
        </div>
      </section>
      )}
    </>
  )
}
