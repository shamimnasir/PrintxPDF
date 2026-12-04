import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ToolCard } from '../features/pdf/ToolCard'
import { useVisibleTools } from '../features/pdf/useTools'
import { CATEGORY_BLURB, CATEGORY_LABEL, type ToolCategory } from '../features/pdf/toolsMeta'
import { useSiteConfig } from '../admin/useSiteConfig'
import { CleanDemo } from '../components/home/CleanDemo'
import { DeskDrop } from '../components/home/DeskDrop'
import { PLAN_QUOTA } from '../lib/api'
import { breadcrumbSchema, softwareSchema, useSeo } from '../lib/seo'
import '../features/pdf/tools.css'

const JOBS: [string, string, string][] = [
  ['compress-pdf', 'Make it smaller', 'Shrink a PDF that is too big to send.'],
  ['merge-pdf', 'Put them together', 'Several files, one PDF, in your order.'],
  ['redact-pdf', 'Black it out', 'Remove private details for good.'],
  ['sign-pdf', 'Sign it', 'Draw or type, place it, download.'],
  ['split-pdf', 'Take pages out', 'Split by range or every few pages.'],
  ['pdf-to-word', 'Get the words back', 'Turn a PDF into a Word document.'],
  ['ocr-pdf', 'Read a scan', 'Make scanned pages searchable.'],
  ['jpg-to-pdf', 'Photos to PDF', 'Pictures in, one tidy document out.'],
]

export default function Home() {
  const nav = useNavigate()
  const cfg = useSiteConfig()
  const tools = useVisibleTools()
  const serverCount = tools.filter((t) => t.status === 'server').length
  // a tool takes a file when it names what it accepts; the rest (calculators, text tools) take none
  const tabFileCount = tools.filter((t) => t.accept.trim() && t.status !== 'server').length
  const noFileCount = tools.length - serverCount - tabFileCount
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

  const go = (e: FormEvent) => {
    e.preventDefault()
    nav(url.trim() ? `/print?url=${encodeURIComponent(url.trim())}` : '/print')
  }
  return (
    <>
      <section className="container desk-hero">
        <div>
          <span className="eyebrow">{cfg.home.eyebrow.replace('{count}', String(tools.length))}</span>
          <h1>
            {cfg.home.headline1} <em>{cfg.home.headline2}</em>
          </h1>
          <p className="lead">{cfg.home.lead}</p>
          {/* a plain GET form, so it works before the JavaScript has loaded */}
          <form className="desk-link-form" action="/print" method="get" onSubmit={go}>
            <input type="text" name="url" inputMode="url" placeholder="Paste a link to any article or recipe" value={url} onChange={(e) => setUrl(e.target.value)} aria-label={cfg.home.urlCardTitle} />
            <button type="submit" className="btn btn-acid">Clean it</button>
          </form>
          <DeskDrop />
          <p className="muted" style={{ fontSize: '0.85rem' }}>
            Or try a <Link to="/print?sample=sourdough">sample page</Link>, or the <Link to="/extensions/chrome">extension</Link>.
          </p>
        </div>
        <CleanDemo />
      </section>

      <section className="section-tight">
        <div className="container">
          <h2>Pick up a sheet</h2>
          <div className="job-grid">
            {JOBS.filter(([s]) => tools.some((t) => t.slug === s)).map(([slug, title, text]) => (
              <Link key={slug} to={`/tools/${slug}`} className="card card-hover job">
                <span className="job-art" aria-hidden="true" style={{ display: 'block' }} />
                <h3>{title}</h3>
                <p>{text}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="container grid grid-2">
          <div className="card">
            <h3>{tabFileCount} file tools run in this tab</h3>
            <p>Your file stays on your computer. Close the tab and it is gone. The other {noFileCount} tools, such as calculators and text tools, take no file at all.</p>
          </div>
          <div className="card">
            <h3>{serverCount} tools use our server</h3>
            <p>They say so before you start. The file is sent securely, converted and deleted, with a fair-use limit of {PLAN_QUOTA.free} conversions a month.</p>
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="container card card-ink row between" style={{ gap: '1.5rem', flexWrap: 'wrap' }}>
          <div>
            <h2 style={{ margin: 0 }}>Free because people chip in.</h2>
            <p style={{ margin: '0.4rem 0 0' }}>No plans, no trials, no watermark. A donation unlocks nothing and pays for the server.</p>
          </div>
          <Link to="/donate" className="btn btn-acid">♥ Donate</Link>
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

      <section className="section">
        <div className="container">
          <div className="row between" style={{ alignItems: 'flex-end', marginBottom: '2rem' }}>
            <div>
              <h2 style={{ margin: 0 }}>Popular tools</h2>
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
              ['PDF editor', 'Add text, highlights, signatures and fields, and reorder pages. Your file stays in your browser.', '/tools/edit-pdf', 'Open the PDF editor'],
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
                {to === '/tools/edit-pdf' && (
                  <p style={{ margin: '0.75rem 0 0' }}>
                    <Link to="/blog/edit/how-to-edit-a-pdf">How to edit a PDF</Link>
                  </p>
                )}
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
