import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { breadcrumbSchema, faqSchema, useSeo } from '../lib/seo'
import { donation, describeError, DONATION_MAX, DONATION_MIN, PLAN_QUOTA } from '../lib/api'
import { DONATION_PRESETS, parseDonation } from '../components/ui/DonateBox'
import { useVisibleTools } from '../features/pdf/useTools'

const FAQS = [
  {
    q: 'Is everything really free?',
    a: 'Yes. Every tool works without an account, a card or a trial. There is no watermark and no page cap on the tools that run in your browser. Donations are optional and unlock nothing.',
  },
  {
    q: 'Why is there a monthly limit on a few tools?',
    a: `A handful of jobs (PowerPoint, ebooks, passwords and PDF/A) run on our server, which costs money for each file. To keep them free for everyone there is a fair-use ceiling of ${PLAN_QUOTA.free} of those conversions a month per connection. Every browser tool has no limit at all.`,
  },
  {
    q: 'Where does a donation go?',
    a: 'Into the bills that keep the site running: the conversion server, hosting and the domain, and the time spent building new tools. There are no investors and no ads to answer to.',
  },
  {
    q: 'I paid for Pro, API or Lifetime before. What happens now?',
    a: 'Your key keeps working with the allowance you bought for as long as it is active. You can still open your account to see it, download invoices or cancel a subscription so it does not renew. Nobody new can buy a plan.',
  },
  {
    q: 'Is the payment secure?',
    a: 'Donations go through Stripe Checkout, the same payment page large shops use. Your card details go to Stripe and never touch this site. You can pay with a card, and with Apple Pay or Google Pay where your browser offers them.',
  },
  {
    q: 'I gave the wrong amount. Can I get it back?',
    a: 'Yes. Email support@printxpdf.com with the date and amount and we will refund it.',
  },
]

export default function Donate() {
  const tools = useVisibleTools()
  const [thanks, setThanks] = useState(false)
  const [amount, setAmount] = useState('10')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  useSeo({
    title: 'Donate | Keep PrintxPDF Free for Everyone',
    description: `Every PrintxPDF tool is free, with no account, no watermark and no plan to buy. A one-off donation keeps all ${tools.length} tools free and pays for new ones.`,
    path: '/donate',
    keywords: ['free pdf tools', 'donate', 'support printxpdf', 'free pdf converter no subscription'],
    schema: [breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Donate', path: '/donate' }]), faqSchema(FAQS)],
  })

  // The query string is read after hydration so the prerendered page matches the first render.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('thanks') === '1') setThanks(true)
  }, [])

  const value = parseDonation(amount)
  const give = async () => {
    if (!value) return setError(`Choose a whole amount from $${DONATION_MIN} to $${DONATION_MAX}.`)
    setBusy(true)
    setError(null)
    try {
      const { url } = await donation.checkout(value)
      window.location.assign(url)
    } catch (e) {
      setError(describeError(e).message)
      setBusy(false)
    }
  }

  return (
    <div className="container section donate-page">
      {thanks && (
        <div className="card card-ink donate-thanks" role="status">
          <h2 style={{ margin: 0 }}>Thank you.</h2>
          <p style={{ margin: '0.5rem 0 0' }}>Your gift went through. It keeps every tool free for the next person who needs one. A receipt is on its way from Stripe.</p>
        </div>
      )}
      <div className="donate-hero">
        <div>
          <span className="eyebrow">No plans. No paywall.</span>
          <h1>Every tool is free. Help keep it that way.</h1>
          <p className="lead">
            PrintxPDF has {tools.length} tools for PDFs, images and files, and none of them asks for an account, a card or a watermark. It is paid for by
            people who found it useful and chipped in.
          </p>
          <ul className="donate-promises">
            <li>All {tools.length} tools stay free, whether you give or not</li>
            <li>Browser tools have no limits; server tools have a generous fair-use ceiling</li>
            <li>One-off gift through Stripe. Nothing renews, nothing to cancel</li>
          </ul>
        </div>
        <div className="card donate-panel">
          <h2 style={{ marginTop: 0 }}>Give once</h2>
          <div className="donate-amounts donate-amounts-lg" role="group" aria-label="Donation amount in US dollars">
            {[...DONATION_PRESETS, 50].map((p) => (
              <button key={p} type="button" className={`donate-chip${amount === String(p) ? ' is-on' : ''}`} aria-pressed={amount === String(p)} onClick={() => setAmount(String(p))}>
                ${p}
              </button>
            ))}
            <label className="donate-custom">
              <span className="sr-only">Other amount in dollars</span>
              <span aria-hidden="true">$</span>
              <input
                inputMode="numeric"
                value={[...DONATION_PRESETS, 50].some((p) => String(p) === amount) ? '' : amount}
                placeholder="Other"
                onChange={(e) => setAmount(e.target.value.replace(/[^\d]/g, '').slice(0, 3))}
              />
            </label>
          </div>
          {error && (
            <p className="donate-error" role="alert">
              {error}
            </p>
          )}
          <button type="button" className="btn btn-acid btn-lg btn-block" disabled={busy || !value} onClick={give}>
            {busy ? 'Opening secure checkout…' : value ? `Donate $${value}` : 'Donate'}
          </button>
          <p className="muted" style={{ fontSize: '0.8rem', margin: '0.8rem 0 0' }}>
            Paid through Stripe. Card, Apple Pay or Google Pay where your browser offers them.
          </p>
        </div>
      </div>

      <h2 style={{ marginTop: '4rem' }}>Other ways to help, free</h2>
      <div className="grid grid-3">
        <div className="card card-flat">
          <h4 style={{ marginTop: 0 }}>Tell someone</h4>
          <p style={{ margin: 0 }}>Share a tool with the colleague who still pays for a PDF editor. Word of mouth is how most people find us.</p>
        </div>
        <div className="card card-flat">
          <h4 style={{ marginTop: 0 }}>Link to us</h4>
          <p style={{ margin: 0 }}>
            Add the <Link to="/website-button">print and PDF button</Link> to your site, or link a guide from your own writing.
          </p>
        </div>
        <div className="card card-flat">
          <h4 style={{ marginTop: 0 }}>Report a problem</h4>
          <p style={{ margin: 0 }}>
            A file that did not convert is a bug we want to fix. <Link to="/contact">Tell us</Link> what happened.
          </p>
        </div>
      </div>

      <h2 style={{ marginTop: '4rem' }}>Questions</h2>
      <div className="grid grid-2">
        {FAQS.map((f) => (
          <div key={f.q} className="card card-flat">
            <h4 style={{ margin: '0 0 0.5rem' }}>{f.q}</h4>
            <p style={{ margin: 0 }}>{f.a}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
