import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { donation, describeError, DONATION_MAX, DONATION_MIN } from '../../lib/api'
import { DOWNLOADED_EVENT } from '../../lib/download'

/** Suggested gifts in whole dollars. The middle one is preselected: it is what most people give. */
export const DONATION_PRESETS = [3, 5, 10, 25] as const

const COUNT_KEY = 'pxp:jobs'
const SNOOZE_KEY = 'pxp:donate-snooze'
const SNOOZE_MS = 24 * 60 * 60 * 1000

// Browser storage can be missing or throw (private windows, blocked site data). Every read and
// write is guarded and the box still renders without it; storage only remembers a count and a
// "not today", never anything that has to be true.
const read = (k: string) => {
  try {
    return window.localStorage.getItem(k)
  } catch {
    return null
  }
}
const write = (k: string, v: string) => {
  try {
    window.localStorage.setItem(k, v)
  } catch {
    /* storage unavailable: the box simply forgets */
  }
}

/** Counts one finished job in this browser and returns the new total. */
export function countJob(): number {
  const n = (Number(read(COUNT_KEY)) || 0) + 1
  write(COUNT_KEY, String(n))
  return n
}

export function parseDonation(v: string): number | null {
  const n = Number(v.trim().replace(/^\$/, ''))
  return Number.isInteger(n) && n >= DONATION_MIN && n <= DONATION_MAX ? n : null
}

/**
 * The thank-you that appears after every successful job. Nothing is locked behind it and nothing
 * nags: one card, under the download, that a visitor can wave away for a day.
 */
export function DonateBox({ compact = false }: { compact?: boolean }) {
  const { pathname } = useLocation()
  const tool = /^\/tools\/([a-z0-9-]+)/.exec(pathname)?.[1]
  const [jobs, setJobs] = useState(0)
  const [hidden, setHidden] = useState(false)
  const [amount, setAmount] = useState<string>('5')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setJobs(countJob())
    const snoozed = Number(read(SNOOZE_KEY)) || 0
    if (Date.now() - snoozed < SNOOZE_MS) setHidden(true)
  }, [])

  if (hidden) return null

  const value = parseDonation(amount)
  const give = async () => {
    if (!value) return setError(`Choose a whole amount from $${DONATION_MIN} to $${DONATION_MAX}.`)
    setBusy(true)
    setError(null)
    try {
      const { url } = await donation.checkout(value, tool)
      window.location.assign(url)
    } catch (e) {
      setError(describeError(e).message)
      setBusy(false)
    }
  }
  const snooze = () => {
    write(SNOOZE_KEY, String(Date.now()))
    setHidden(true)
  }

  return (
    <aside className={`donate-box${compact ? ' donate-box-compact' : ''}`} aria-labelledby="donate-title">
      <div className="donate-box-head">
        <span className="donate-heart" aria-hidden="true">♥</span>
        <div>
          <h4 id="donate-title">Done, and it cost you nothing.</h4>
          <p>
            PrintxPDF has no plans, no sign-up wall and no watermark.
            {jobs > 1 ? ` You have finished ${jobs} jobs here.` : ''} If it saved you time, a small gift keeps it free for everyone.
          </p>
        </div>
      </div>
      <div className="donate-amounts" role="group" aria-label="Donation amount in US dollars">
        {DONATION_PRESETS.map((p) => (
          <button key={p} type="button" className={`donate-chip${amount === String(p) ? ' is-on' : ''}`} aria-pressed={amount === String(p)} onClick={() => setAmount(String(p))}>
            ${p}
          </button>
        ))}
        <label className="donate-custom">
          <span className="sr-only">Other amount in dollars</span>
          <span aria-hidden="true">$</span>
          <input inputMode="numeric" value={DONATION_PRESETS.some((p) => String(p) === amount) ? '' : amount} placeholder="Other" onChange={(e) => setAmount(e.target.value.replace(/[^\d]/g, '').slice(0, 3))} />
        </label>
      </div>
      {error && <p className="donate-error" role="alert">{error}</p>}
      <div className="donate-actions">
        <button type="button" className="btn btn-acid" disabled={busy || !value} onClick={give}>
          {busy ? 'Opening secure checkout…' : value ? `Donate $${value}` : 'Donate'}
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={snooze}>
          Not today
        </button>
      </div>
      <p className="donate-fine">One-off payment through Stripe. Nothing is unlocked by it and nothing is held back without it.</p>
    </aside>
  )
}

/**
 * For tools that save straight to a download instead of listing results (sign, edit, organize,
 * forms, QR): shows the compact card after the first download.
 */
export function DonateAfterDownload() {
  const [done, setDone] = useState(false)
  useEffect(() => {
    const on = () => setDone(true)
    window.addEventListener(DOWNLOADED_EVENT, on)
    return () => window.removeEventListener(DOWNLOADED_EVENT, on)
  }, [])
  return done ? <DonateBox compact /> : null
}
