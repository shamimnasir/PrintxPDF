import { Link } from 'react-router-dom'
import { breadcrumbSchema, useSeo } from '../lib/seo'
import { useUser } from '../features/account/useUser'
import { API_BASE } from '../lib/api'

const CURL = `curl -X POST ${API_BASE}/convert/ppt-to-pdf \\
  -H "Authorization: Bearer $PRINTXPDF_KEY" \\
  -F "file=@deck.pptx" \\
  --output deck.pdf`

const ENDPOINTS: [string, string, string][] = [
  ['POST /convert/ppt-to-pdf', '.ppt .pptx .pps .ppsx .odp', 'PDF'],
  ['POST /convert/pdf-to-ppt', '.pdf', 'PPTX with editable pages'],
  ['POST /convert/epub-to-pdf', '.epub', 'PDF, A4, page numbers'],
  ['POST /convert/mobi-to-pdf', '.mobi .azw .azw3 .prc', 'PDF, A4, page numbers'],
  ['POST /convert/protect-pdf', '.pdf + password, ownerPassword?, permissions?', 'AES-256 encrypted PDF'],
  ['POST /convert/unlock-pdf', '.pdf + password', 'the same PDF without its password'],
  ['POST /convert/pdf-to-pdfa', '.pdf + level (1b | 2b | 3b)', 'PDF/A for archiving'],
  ['GET /fetch?url=', 'a page URL', 'its HTML, for the web-page cleaner'],
]

const ERRORS: [string, string][] = [
  ['401 invalid_token', 'The key is missing, malformed, expired or rotated.'],
    ['413 too_large', 'Files are limited to 100 MB.'],
  ['415 unsupported_media_type', 'Wrong file type for that address (we check the file contents, not just the file name).'],
  ['415 drm_protected', 'The ebook is copy-protected (DRM) and cannot be converted.'],
  ['429 rate_limited / quota_exceeded', 'Slow down, or the monthly fair-use ceiling is reached; the body has used and limit.'],
  ['503 busy', 'Every converter is busy; wait the number of seconds given in Retry-After and try again.'],
  ['504 timeout', 'The job passed the two-minute limit.'],
]

export default function Api() {
  useSeo({
    title: 'PDF Conversion API | PowerPoint, EPUB and MOBI to PDF',
    description: 'A simple web API for developers: send a PowerPoint, EPUB or MOBI file and get a PDF back, or turn a PDF into PowerPoint. 5 free a month; the API plan has 5,000.',
    path: '/api',
    keywords: ['pptx to pdf api', 'pdf to pptx api', 'epub to pdf api', 'mobi to pdf api', 'document conversion api'],
    schema: [breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'API', path: '/api' }])],
  })

  const user = useUser()
  const key = user?.entitlement?.token
  return (
    <div className="container section">
      <span className="eyebrow">PDF API · live at {API_BASE.replace(/^https?:\/\//, '')}</span>
      <h1>
        Convert files <span className="acid-mark">from your own software.</span>
      </h1>
      <p className="lead">
        This page is for developers. A handful of jobs (PowerPoint layout, ebooks, PDF passwords) need software a browser does
        not have, so they run on our server. Your program sends a file in one request and gets the converted file back. Files
        are handled in a sealed-off workspace and deleted the moment the reply is sent.
      </p>

      <div className="grid grid-2" style={{ marginTop: '2rem' }}>
        <div className="card">
          <span className="badge badge-acid">Live</span>
          <h3 style={{ marginTop: '0.75rem' }}>One request</h3>
          <pre className="code">{CURL}</pre>
          <p className="muted" style={{ fontSize: '0.85rem', marginTop: '0.75rem' }}>
            Without a key you get 5 free conversions a month per internet connection (IP address). Each reply carries <code className="inline">x-pxp-usage: used/limit</code> and a
            <code className="inline">content-disposition</code> file name.
          </p>
          <div className="table-scroll" tabIndex={0} role="region" aria-label="Endpoints">
            <table className="table" style={{ marginTop: '1rem', fontSize: '0.85rem' }}>
              <thead>
                <tr>
                  <th>Endpoint</th>
                  <th>Accepts</th>
                  <th>Returns</th>
                </tr>
              </thead>
              <tbody>
                {ENDPOINTS.map(([e, a, r]) => (
                  <tr key={e}>
                    <td className="mono">{e}</td>
                    <td>{a}</td>
                    <td>{r}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="card">
          <h3>Limits</h3>
          <div className="table-scroll" tabIndex={0} role="region" aria-label="Limits">
            <table className="table" style={{ fontSize: '0.85rem' }}>
              <thead>
                <tr>
                  <th>Who</th>
                  <th>Conversions / month</th>
                  <th>Key</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>Everyone</td><td>60 per IP address, free</td><td>none needed</td></tr>
                <tr><td>Earlier Pro or Lifetime key</td><td>300</td><td>yes, while active</td></tr>
                <tr><td>Earlier API key</td><td>5,000</td><td>yes, while active</td></tr>
              </tbody>
            </table>
          </div>
          <h4 style={{ marginTop: '1.5rem' }}>Your access key</h4>
          {key ? (
            <>
              <pre className="code" style={{ wordBreak: 'break-all', whiteSpace: 'pre-wrap' }}>{key}</pre>
              <p className="muted" style={{ fontSize: '0.8rem' }}>
                Pass it as <code className="inline">Authorization: Bearer …</code>. If it ever leaks, get a new one from <Link to="/account/api-key">your account</Link>.
              </p>
            </>
          ) : (
            <p>
              No key is needed: call the endpoints without one and the fair-use allowance applies to your IP address. Keys
              were issued with the paid plans that have since been retired, and still work while active. Need more volume for
              a project? <Link to="/contact">Tell us about it</Link>. If the API saves you time,{' '}
              <Link to="/donate">a donation</Link> keeps it running.
            </p>
          )}
          <h4 style={{ marginTop: '1.5rem' }}>Errors</h4>
          <p className="muted" style={{ fontSize: '0.8rem' }}>
            When something fails you get a short JSON reply like <code className="inline">{'{ "error", "code" }'}</code>:
          </p>
          <div className="table-scroll" tabIndex={0} role="region" aria-label="Error codes">
            <table className="table" style={{ fontSize: '0.8rem' }}>
              <tbody>
                {ERRORS.map(([c, d]) => (
                  <tr key={c}>
                    <td className="mono">{c}</td>
                    <td>{d}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="card card-flat" style={{ marginTop: '2rem' }}>
        <h3>Self-hosting</h3>
        <p style={{ margin: 0 }}>
          The whole API, including the conversion container, is open source in the <code className="inline">worker/</code>{' '}
          directory of the repository. Deploy it to your own Cloudflare account with <code className="inline">wrangler deploy</code> and point the site at it
          with <code className="inline">VITE_API_BASE</code>.
        </p>
      </div>
    </div>
  )
}
