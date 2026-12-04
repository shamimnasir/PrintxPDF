import type { jsPDF } from 'jspdf'
import { KitError, bool, num, str, type KitField, type KitOpts, type KitOutput, type KitSpec } from '../types'

// Business documents: invoices, receipts, quotes and friends, drawn as real PDFs with jsPDF.
// The pure parts (money, parsing, totals) sit at the top and are unit-tested; one small layout
// engine below draws every invoice-like document so they all share the same look and the same
// page-break rules.

// ---------------------------------------------------------------- pure helpers (unit-tested)

/** Rounds to whole cents, half away from zero, without the 1.005 → 1.00 float trap. */
export function roundCents(n: number): number {
  if (!Number.isFinite(n)) return 0
  const r = Math.round(Number((Math.abs(n) * 100).toPrecision(12))) / 100
  return r === 0 ? 0 : Math.sign(n) * r
}

export type NumStyle = 'us' | 'eu' | 'space'
const NF = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/** "1,234.50" in the chosen style: us 1,234.50, eu 1.234,50, space 1 234,50. */
export function formatNumber(n: number, style: NumStyle = 'us'): string {
  const s = NF.format(Math.abs(roundCents(n)))
  if (style === 'us') return s
  const group = style === 'eu' ? '.' : ' '
  return s.replace(/[,.]/g, (c) => (c === ',' ? group : ','))
}

/**
 * Money with a currency symbol. Symbols go in front for the 1,234.50 style and after the number
 * for the European styles, the way each is usually written. Letter codes get a space: "EUR 5.00".
 */
export function formatMoney(amount: number, symbol = '$', style: NumStyle = 'us'): string {
  const v = roundCents(amount)
  const body = formatNumber(v, style)
  const sym = symbol.trim()
  const spaced = /^[A-Za-z]{2,}\.?$/.test(sym)
  const out = !sym ? body : style === 'us' ? (spaced ? `${sym} ${body}` : `${sym}${body}`) : `${body} ${sym}`
  return v < 0 ? `-${out}` : out
}

/** Reads "1,234.50", "1.234,50", "$12", "12,5" or "-40". Null when there is no number in it. */
export function parseAmount(raw: string): number | null {
  const t = raw.trim()
  if (!t) return null
  const neg = /^\(.*\)$/.test(t) || /^[^\d]*-/.test(t)
  let s = t.replace(/[^\d.,]/g, '')
  if (!/\d/.test(s)) return null
  const lastComma = s.lastIndexOf(',')
  const lastDot = s.lastIndexOf('.')
  if (lastComma >= 0 && lastDot >= 0) {
    s = lastComma > lastDot ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '')
  } else if (lastComma >= 0) {
    s = /^\d{1,3}(,\d{3})+$/.test(s) ? s.replace(/,/g, '') : s.replace(',', '.')
  } else if (/^\d{1,3}(\.\d{3}){2,}$/.test(s)) {
    s = s.replace(/\./g, '')
  }
  if ((s.match(/\./g) || []).length > 1) return null
  const n = Number(s)
  if (!Number.isFinite(n)) return null
  return neg ? -n : n
}

/** Hours as "7.5", "7,5", "7:30", "7h30", "7h 30m" or "45m". Null when unreadable. */
export function parseHours(raw: string): number | null {
  const t = raw.trim().toLowerCase()
  if (!t) return null
  let m = t.match(/^(\d+)(?::|\s*h\s*)([0-5]?\d)$/)
  if (m) return Number(m[1]) + Number(m[2]) / 60
  m = t.match(/^(?:(\d+(?:[.,]\d+)?)\s*h(?:rs?|ours?)?)?\s*(?:(\d+)\s*m(?:in(?:s|utes?)?)?)?$/)
  if (m && (m[1] || m[2])) return Number((m[1] || '0').replace(',', '.')) + Number(m[2] || 0) / 60
  if (!/^\d+([.,]\d+)?$/.test(t)) return null
  return Number(t.replace(',', '.'))
}

export type LineItem = { description: string; qty: number; price: number; amount: number }

const MAX_LINES = 2000

/** Splits one line on "|" or a tab (a row pasted from a spreadsheet). */
function cells(line: string): string[] {
  return (line.includes('|') ? line.split('|') : line.split('\t')).map((c) => c.trim())
}

/** Non-empty, non-comment lines with their 1-based line numbers. */
function contentLines(text: string): { n: number; line: string }[] {
  const out: { n: number; line: string }[] = []
  text.split(/\r?\n/).forEach((line, i) => {
    if (line.trim() && !line.trim().startsWith('#')) out.push({ n: i + 1, line })
  })
  if (out.length > MAX_LINES) throw new KitError(`That is ${out.length.toLocaleString('en-US')} lines. The limit is ${MAX_LINES.toLocaleString('en-US')} per document.`)
  return out
}

/**
 * Priced lines: "Description | quantity | unit price", or "Description | price" for a quantity
 * of one. A negative price is allowed (a discount line); a zero quantity is not.
 */
export function parseLineItems(text: string): LineItem[] {
  const items = contentLines(text).map(({ n, line }) => {
    const c = cells(line)
    if (c.length < 2 || c.length > 3)
      throw new KitError(`Line ${n} ("${line.trim().slice(0, 40)}") needs a description, a quantity and a unit price separated by |, like: Logo design | 1 | 450`)
    const [description, qtyRaw, priceRaw] = c.length === 3 ? c : [c[0], '1', c[1]]
    if (!description) throw new KitError(`Line ${n} has no description.`)
    const qty = parseAmount(qtyRaw)
    if (qty === null || qty === 0) throw new KitError(`Line ${n}: the quantity "${qtyRaw}" is not a number other than zero.`)
    const price = parseAmount(priceRaw)
    if (price === null) throw new KitError(`Line ${n}: the price "${priceRaw}" is not a number.`)
    return { description, qty, price, amount: roundCents(qty * price) }
  })
  if (!items.length) throw new KitError('Add at least one line item, one per line, like: Logo design | 1 | 450')
  return items
}

export type PackItem = { sku: string; description: string; qty: number }

/** Packing lines: "Description | quantity", "SKU | Description | quantity" or just "Description". */
export function parsePackItems(text: string): PackItem[] {
  const items = contentLines(text).map(({ n, line }) => {
    const c = cells(line)
    if (c.length > 3) throw new KitError(`Line ${n} has too many | separators. Use: Description | quantity, or SKU | Description | quantity.`)
    const [sku, description, qtyRaw] = c.length === 3 ? c : c.length === 2 ? ['', c[0], c[1]] : ['', c[0], '1']
    if (!description) throw new KitError(`Line ${n} has no description.`)
    const qty = parseAmount(qtyRaw)
    if (qty === null || qty <= 0) throw new KitError(`Line ${n}: the quantity "${qtyRaw}" is not a positive number.`)
    return { sku, description, qty }
  })
  if (!items.length) throw new KitError('Add at least one item, one per line, like: Ceramic mug | 2')
  return items
}

export type TimeEntry = { date: string; hours: number; description: string }

/** Timesheet lines: "date | hours | description". */
export function parseTimeEntries(text: string): TimeEntry[] {
  const items = contentLines(text).map(({ n, line }) => {
    const c = cells(line)
    if (c.length < 2 || c.length > 3) throw new KitError(`Line ${n} needs a date, hours and a description separated by |, like: 2026-12-01 | 7.5 | Site visit`)
    const hours = parseHours(c[1])
    if (hours === null || hours <= 0) throw new KitError(`Line ${n}: "${c[1]}" is not a number of hours. Write 7.5, 7:30 or 7h30.`)
    return { date: c[0], hours, description: c[2] || '' }
  })
  if (!items.length) throw new KitError('Add at least one line, like: 2026-12-01 | 7.5 | Site visit')
  return items
}

export type Totals = { subtotal: number; discount: number; taxable: number; tax: number; shipping: number; total: number }

/** Subtotal, then discount on the subtotal, then tax on what is left, then shipping. All in cents. */
export function computeTotals(amounts: number[], opts: { discountPct?: number; taxPct?: number; shipping?: number } = {}): Totals {
  const clampPct = (p = 0) => Math.min(100, Math.max(0, Number.isFinite(p) ? p : 0))
  const subtotal = roundCents(amounts.reduce((a, b) => a + roundCents(b), 0))
  const discount = roundCents((subtotal * clampPct(opts.discountPct)) / 100)
  const taxable = roundCents(subtotal - discount)
  const tax = roundCents((taxable * clampPct(opts.taxPct)) / 100)
  const shipping = roundCents(opts.shipping || 0)
  return { subtotal, discount, taxable, tax, shipping, total: roundCents(taxable + tax + shipping) }
}

/** "#1a73e8" or "#17e" to [r, g, b]; anything else falls back to near-black. */
export function hexToRgb(hex: string): [number, number, number] {
  let h = hex.trim().replace(/^#/, '')
  if (/^[0-9a-f]{3}$/i.test(h)) h = h.replace(/./g, '$&$&')
  if (!/^[0-9a-f]{6}$/i.test(h)) return [17, 17, 17]
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number]
}

/** "2026-12-04" as "4 Dec 2026"; anything that is not an ISO date is returned as typed. */
export function formatDate(value: string): string {
  const m = value.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (!m) return value.trim()
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])))
  if (Number.isNaN(d.getTime())) return value.trim()
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
}

/** Hours to two places without trailing zeros: 7.5, 8, 0.25. */
export const formatHours = (h: number) => String(Math.round(h * 100) / 100)

// The PDF standard fonts only carry Windows-1252 (Western European). Characters outside it are
// swapped for a readable stand-in, and the person is told, instead of printing as garbage.
// Written as code points so no editor or formatter can turn them into look-alike characters.
const CP1252_EXTRA = new Set([
  0x20ac, 0x201a, 0x0192, 0x201e, 0x2026, 0x2020, 0x2021, 0x02c6, 0x2030, 0x0160, 0x2039, 0x0152, 0x017d, 0x2018, 0x2019, 0x201c, 0x201d, 0x2022, 0x2013, 0x2014,
  0x02dc, 0x2122, 0x0161, 0x203a, 0x0153, 0x017e, 0x0178,
])
const STAND_INS = new Map<number, string>([
  [0x20b9, 'Rs.'], [0x09f3, 'Tk'], [0x20a6, 'NGN '], [0x20b1, 'PHP '], [0x20a9, 'KRW '], [0x20ba, 'TRY '], [0x20bd, 'RUB '], [0x20ab, 'VND '], [0x20b4, 'UAH '],
  [0x20aa, 'ILS '], [0x20b8, 'KZT '], [0x20bf, 'BTC '], [0x202f, ' '], [0x2009, ' '], [0x2002, ' '], [0x2003, ' '], [0x2212, '-'], [0x2011, '-'], [0x2192, '->'],
  [0x2713, 'x'], [0x2714, 'x'],
])

/** Makes text printable with the built-in PDF fonts. Records what could not be kept in `lost`. */
export function pdfSafe(s: string, lost?: Set<string>): string {
  let out = ''
  for (const ch of s) {
    const c = ch.codePointAt(0)!
    if (ch === '\n' || ch === '\t' || (c >= 0x20 && c <= 0x7e) || (c >= 0xa0 && c <= 0xff) || CP1252_EXTRA.has(c)) out += ch
    else if (STAND_INS.has(c)) out += STAND_INS.get(c)
    else {
      lost?.add(ch)
      out += '?'
    }
  }
  return out
}

/** A safe file name part: "INV-0042" stays, "Acme / Q4" becomes "Acme-Q4". */
export const fileSafe = (s: string, fallback: string) =>
  s.trim().replace(/[^\p{L}\p{N}._-]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 60) || fallback

// ---------------------------------------------------------------- layout engine

type RGB = [number, number, number]
const INK: RGB = [24, 24, 27]
const MUTED: RGB = [105, 105, 115]
const RULE: RGB = [222, 222, 228]
const tint = (c: RGB, k: number): RGB => c.map((v) => Math.round(v + (255 - v) * k)) as RGB

type Page = {
  doc: jsPDF
  W: number
  H: number
  M: number
  y: number
  accent: RGB
  lost: Set<string>
  /** called on every new page, e.g. to redraw a table header */
  onNewPage?: () => void
}

async function newPage(o: KitOpts, orientation: 'portrait' | 'landscape' = 'portrait'): Promise<Page> {
  const { jsPDF } = await import('jspdf')
  const format = str(o, 'pageSize') === 'letter' ? 'letter' : 'a4'
  const doc = new jsPDF({ unit: 'pt', format, orientation })
  const W = doc.internal.pageSize.getWidth()
  const H = doc.internal.pageSize.getHeight()
  return { doc, W, H, M: 48, y: 48, accent: hexToRgb(str(o, 'accent') || '#1f4e79'), lost: new Set() }
}

const BOTTOM = 64
const T = (p: Page, s: string) => pdfSafe(s, p.lost)

function font(p: Page, size: number, style: 'normal' | 'bold' | 'italic' = 'normal', color: RGB = INK, family = 'helvetica') {
  p.doc.setFont(family, style)
  p.doc.setFontSize(size)
  p.doc.setTextColor(...color)
  p.doc.setCharSpace(0) // letter spacing given to one text() call otherwise sticks to the next
}

/** Starts a new page when `h` more points would run into the footer. */
function ensure(p: Page, h: number) {
  if (p.y + h <= p.H - BOTTOM) return
  p.doc.addPage()
  p.y = p.M
  p.onNewPage?.()
}

const lines = (p: Page, text: string, width: number) => (text.trim() ? (p.doc.splitTextToSize(T(p, text.trim()), width) as string[]) : [])

type Party = { label: string; name: string; address: string }

/** Business name and details on the left, title and meta rows on the right, then parties. */
function drawHeader(p: Page, d: { title: string; bizName: string; bizAddress: string; bizContact: string; meta: [string, string][]; parties: Party[] }) {
  const { doc, W, M } = p
  doc.setFillColor(...p.accent)
  doc.rect(0, 0, W, 6, 'F')

  // left column
  const leftW = W - 2 * M - 230
  let yl = M + 10
  font(p, 20, 'bold', p.accent)
  for (const l of lines(p, d.bizName || 'Your business', leftW).slice(0, 2)) {
    doc.text(l, M, yl)
    yl += 22
  }
  font(p, 9, 'normal', MUTED)
  for (const l of [...lines(p, d.bizAddress, leftW), ...lines(p, d.bizContact, leftW)].slice(0, 10)) {
    doc.text(l, M, yl)
    yl += 12
  }

  // right column
  let yr = M + 12
  font(p, 22, 'bold', INK)
  doc.text(T(p, d.title), W - M, yr, { align: 'right' })
  yr += 22
  for (const [k, v] of d.meta) {
    if (!v.trim()) continue
    font(p, 9, 'normal', MUTED)
    doc.text(T(p, k), W - M - 120, yr, { align: 'right' })
    font(p, 9, 'bold', INK)
    doc.text(T(p, v).slice(0, 40), W - M, yr, { align: 'right' })
    yr += 14
  }

  p.y = Math.max(yl, yr) + 18
  doc.setDrawColor(...RULE)
  doc.setLineWidth(0.75)
  doc.line(M, p.y, W - M, p.y)
  p.y += 22

  const parties = d.parties.filter((x) => x.name.trim() || x.address.trim())
  if (!parties.length) return
  const colW = (W - 2 * M) / Math.max(2, parties.length)
  let maxY = p.y
  parties.forEach((party, i) => {
    const x = M + i * colW
    let y = p.y
    font(p, 8, 'bold', p.accent)
    doc.text(T(p, party.label.toUpperCase()), x, y, { charSpace: 0.6 })
    y += 14
    font(p, 10.5, 'bold', INK)
    for (const l of lines(p, party.name, colW - 16).slice(0, 2)) {
      doc.text(l, x, y)
      y += 13
    }
    font(p, 9.5, 'normal', INK)
    for (const l of lines(p, party.address, colW - 16).slice(0, 8)) {
      doc.text(l, x, y)
      y += 12
    }
    maxY = Math.max(maxY, y)
  })
  p.y = maxY + 18
}

type Col = { title: string; w: number; align?: 'left' | 'right' | 'center'; wrap?: boolean; box?: boolean }

/** A table with a tinted header row, wrapping first column and page breaks that repeat the header. */
function drawTable(p: Page, cols: Col[], rows: string[][]) {
  const { doc, M, W } = p
  const total = cols.reduce((a, c) => a + c.w, 0)
  const widths = cols.map((c) => (c.w / total) * (W - 2 * M))
  const xs = widths.map((_, i) => M + widths.slice(0, i).reduce((a, b) => a + b, 0))
  const pad = 7
  const lineH = 12

  const head = () => {
    doc.setFillColor(...tint(p.accent, 0.88))
    doc.rect(M, p.y, W - 2 * M, 22, 'F')
    font(p, 8, 'bold', INK)
    cols.forEach((c, i) => {
      const x = c.align === 'right' ? xs[i] + widths[i] - pad : c.align === 'center' ? xs[i] + widths[i] / 2 : xs[i] + pad
      doc.text(T(p, c.title.toUpperCase()), x, p.y + 14.5, { align: c.align || 'left', charSpace: 0.3 })
    })
    p.y += 22
  }
  p.onNewPage = head
  ensure(p, 22 + 26)
  head()

  rows.forEach((row) => {
    font(p, 9.5, 'normal', INK)
    const cellLines = row.map((v, i) => (cols[i].wrap ? lines(p, v, widths[i] - 2 * pad).slice(0, 40) : [T(p, v)]))
    const h = Math.max(...cellLines.map((l) => l.length || 1)) * lineH + 2 * pad - 2
    ensure(p, h)
    font(p, 9.5, 'normal', INK) // a page break redraws the header in its own font
    cellLines.forEach((ls, i) => {
      const c = cols[i]
      if (c.box) {
        doc.setDrawColor(...MUTED)
        doc.setLineWidth(0.7)
        doc.rect(xs[i] + widths[i] / 2 - 5, p.y + pad, 10, 10, 'S')
        return
      }
      const x = c.align === 'right' ? xs[i] + widths[i] - pad : c.align === 'center' ? xs[i] + widths[i] / 2 : xs[i] + pad
      ls.forEach((l, k) => doc.text(l, x, p.y + pad + 8 + k * lineH, { align: c.align || 'left' }))
    })
    p.y += h
    doc.setDrawColor(...RULE)
    doc.setLineWidth(0.5)
    doc.line(M, p.y, W - M, p.y)
  })
  p.onNewPage = undefined
  p.y += 14
}

/** Right-aligned label/value rows; the last row is the bold, accented total. */
function drawTotals(p: Page, rows: [string, string][]) {
  const { doc, W, M } = p
  ensure(p, rows.length * 18 + 16)
  const x0 = W - M - 240
  rows.forEach(([k, v], i) => {
    const last = i === rows.length - 1
    if (last) {
      p.y += 4
      doc.setDrawColor(...p.accent)
      doc.setLineWidth(1.2)
      doc.line(x0, p.y - 10, W - M, p.y - 10)
      p.y += 6
    }
    font(p, last ? 12 : 9.5, last ? 'bold' : 'normal', last ? INK : MUTED)
    doc.text(T(p, k), x0, p.y)
    font(p, last ? 12 : 9.5, 'bold', last ? p.accent : INK)
    doc.text(T(p, v), W - M, p.y, { align: 'right' })
    p.y += last ? 20 : 16
  })
  p.y += 10
}

/** A labelled block of wrapped text that flows onto new pages line by line. */
function drawNotes(p: Page, label: string, text: string) {
  const ls = lines(p, text, p.W - 2 * p.M)
  if (!ls.length) return
  ensure(p, 40)
  font(p, 8, 'bold', p.accent)
  p.doc.text(T(p, label.toUpperCase()), p.M, p.y, { charSpace: 0.6 })
  p.y += 14
  font(p, 9.5, 'normal', INK)
  for (const l of ls) {
    ensure(p, 13)
    p.doc.text(l, p.M, p.y)
    p.y += 13
  }
  p.y += 12
}

/** "Page 1 of 3" and a short label on every page, then the PDF as a file. */
function finish(p: Page, footer: string, title: string, filename: string, note?: string): KitOutput {
  const { doc, W, H, M } = p
  const n = doc.getNumberOfPages()
  for (let i = 1; i <= n; i++) {
    doc.setPage(i)
    doc.setDrawColor(...RULE)
    doc.setLineWidth(0.5)
    doc.line(M, H - 40, W - M, H - 40)
    font(p, 8, 'normal', MUTED)
    doc.text(T(p, footer).slice(0, 110), M, H - 26)
    doc.text(`Page ${i} of ${n}`, W - M, H - 26, { align: 'right' })
  }
  doc.setProperties({ title: T(p, title), creator: 'PrintxPDF' })
  const lost = p.lost.size ? `Some characters (${[...p.lost].slice(0, 8).join(' ')}) are not in the built-in PDF font, which covers Western European languages only, and were replaced with "?".` : ''
  return {
    type: 'files',
    files: [{ name: filename, blob: doc.output('blob') }],
    note: [`${n} page${n === 1 ? '' : 's'}.`, note, lost].filter(Boolean).join(' '),
  }
}

// ---------------------------------------------------------------- shared fields

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const todayPlus = (days: number) => {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return iso(d)
}

const BIZ: KitField[] = [
  { key: 'bizName', label: 'Your business name', type: 'text', default: 'Northwind Studio' },
  { key: 'bizAddress', label: 'Your address', type: 'textarea', rows: 3, default: '12 Harbour Street\nBristol BS1 4ND\nUnited Kingdom' },
  { key: 'bizContact', label: 'Email, phone or tax number', type: 'text', default: 'hello@northwind.example · +44 117 496 0000' },
]
const CLIENT = (label = 'Client name'): KitField[] => [
  { key: 'clientName', label, type: 'text', default: 'Blue Fern Cafe Ltd' },
  { key: 'clientAddress', label: `${label.replace(/ name$/, '')} address`, type: 'textarea', rows: 3, default: '48 Queen Square\nBath BA1 2HN\nUnited Kingdom' },
]
const MONEY: KitField[] = [
  { key: 'currency', label: 'Currency symbol', type: 'text', default: '$', help: 'Any symbol or code, such as $, €, £ or USD.' },
  {
    key: 'numStyle',
    label: 'Number style',
    type: 'select',
    default: 'us',
    options: [
      ['us', '$1,234.56'],
      ['eu', '1.234,56 €'],
      ['space', '1 234,56 €'],
    ],
  },
]
const ITEMS = (def: string): KitField => ({
  key: 'items',
  label: 'Line items',
  type: 'textarea',
  rows: 6,
  default: def,
  help: 'One per line: Description | quantity | unit price. You can paste rows from a spreadsheet too.',
})
const TAX: KitField = { key: 'tax', label: 'Tax rate', type: 'number', default: 0, min: 0, max: 100, step: 0.01, suffix: '%' }
const DISCOUNT: KitField = { key: 'discount', label: 'Discount', type: 'number', default: 0, min: 0, max: 100, step: 0.01, suffix: '%' }
const LOOK: KitField[] = [
  { key: 'accent', label: 'Accent colour', type: 'color', default: '#1f4e79' },
  {
    key: 'pageSize',
    label: 'Page size',
    type: 'select',
    default: 'a4',
    options: [
      ['a4', 'A4'],
      ['letter', 'US Letter'],
    ],
  },
]
const SAMPLE_ITEMS = 'Brand identity design | 1 | 1,200\nMenu layout, two sides | 2 | 180\nPrint-ready file preparation | 3.5 | 45'

function pct(o: KitOpts, key: string, label: string) {
  const v = num(o, key)
  if (v < 0 || v > 100) throw new KitError(`${label} must be between 0 and 100 percent.`)
  return v
}

/** Money formatter bound to the person's currency and number style. */
const moneyFor = (o: KitOpts) => {
  const style = (['us', 'eu', 'space'].includes(str(o, 'numStyle')) ? str(o, 'numStyle') : 'us') as NumStyle
  const sym = str(o, 'currency')
  return { money: (n: number) => formatMoney(n, sym, style), qty: (n: number) => (Number.isInteger(n) ? String(n) : formatNumber(n, style).replace(/[.,]?0+$/, '')) }
}

type Priced = { title: string; footerLabel: string; numberKey: string; meta: (o: KitOpts) => [string, string][]; parties: (o: KitOpts) => Party[]; totalLabel: string; credit?: boolean; shipping?: boolean; notesLabel: string; extra?: (o: KitOpts, total: string) => string; beforeTotals?: (p: Page) => number }

/** Invoice, quote, purchase order, receipt and credit note all go through here. */
async function pricedDocument(o: KitOpts, d: Priced): Promise<KitOutput> {
  const items = parseLineItems(str(o, 'items'))
  const { money, qty } = moneyFor(o)
  const sign = d.credit ? -1 : 1
  const shipping = d.shipping ? parseAmount(String(o.shipping ?? '0')) ?? 0 : 0
  if (shipping < 0) throw new KitError('Shipping cannot be negative.')
  const t = computeTotals(
    items.map((i) => i.amount),
    { discountPct: o.discount === undefined ? 0 : pct(o, 'discount', 'The discount'), taxPct: pct(o, 'tax', 'The tax rate'), shipping },
  )
  const p = await newPage(o)
  const number = str(o, d.numberKey).trim()
  drawHeader(p, { title: d.title, bizName: str(o, 'bizName'), bizAddress: str(o, 'bizAddress'), bizContact: str(o, 'bizContact'), meta: d.meta(o), parties: d.parties(o) })
  drawTable(
    p,
    [
      { title: 'Description', w: 52, wrap: true },
      { title: 'Qty', w: 10, align: 'right' },
      { title: 'Unit price', w: 18, align: 'right' },
      { title: 'Amount', w: 20, align: 'right' },
    ],
    items.map((i) => [i.description, qty(i.qty), money(i.price), money(sign * i.amount)]),
  )
  const rows: [string, string][] = [['Subtotal', money(sign * t.subtotal)]]
  if (t.discount) rows.push([`Discount (${formatHours(num(o, 'discount'))}%)`, money(-sign * t.discount)])
  if (t.tax) rows.push([`Tax (${formatHours(num(o, 'tax'))}%)`, money(sign * t.tax)])
  if (t.shipping) rows.push(['Shipping', money(sign * t.shipping)])
  rows.push([d.totalLabel, money(sign * t.total)])
  ensure(p, rows.length * 18 + 16)
  const besideBottom = d.beforeTotals?.(p) ?? 0
  drawTotals(p, rows)
  p.y = Math.max(p.y, besideBottom + 20)
  const extra = d.extra?.(o, money(sign * t.total))
  if (extra) drawNotes(p, 'Please note', extra)
  drawNotes(p, d.notesLabel, str(o, 'notes'))
  const biz = str(o, 'bizName').trim()
  return finish(
    p,
    [`${d.footerLabel} ${number}`.trim(), biz].filter(Boolean).join(' · '),
    `${d.footerLabel} ${number}`.trim(),
    `${fileSafe(d.footerLabel.toLowerCase(), 'document')}-${fileSafe(number, 'draft')}.pdf`,
    `${items.length} line${items.length === 1 ? '' : 's'}, ${d.totalLabel.toLowerCase()} ${money(sign * t.total)}.`,
  )
}

/** A "PAID" stamp to the left of the totals block, with the date under it. */
function stampPaid(p: Page, date: string): number {
  const { doc, M } = p
  const x = M + 6
  const y = p.y - 6
  doc.setDrawColor(...p.accent)
  doc.setLineWidth(2.5)
  doc.roundedRect(x, y, 150, 58, 6, 6, 'S')
  doc.setLineWidth(0.8)
  doc.roundedRect(x + 5, y + 5, 140, 48, 4, 4, 'S')
  font(p, 26, 'bold', p.accent)
  doc.text('PAID', x + 75, y + (date ? 31 : 38), { align: 'center', charSpace: 3 })
  if (date) {
    font(p, 8.5, 'bold', p.accent)
    doc.text(T(p, date.toUpperCase()), x + 75, y + 45, { align: 'center', charSpace: 0.5 })
  }
  return y + 58
}

const billTo = (o: KitOpts, label = 'Bill to'): Party => ({ label, name: str(o, 'clientName'), address: str(o, 'clientAddress') })

// ---------------------------------------------------------------- certificate

/** Largest font size, from `max` down, at which `text` fits in `width`. */
function fitSize(p: Page, text: string, width: number, max: number, min: number) {
  let size = max
  while (size > min) {
    p.doc.setFontSize(size)
    if (p.doc.getTextWidth(text) <= width) break
    size -= 1
  }
  return size
}

async function certificate(o: KitOpts): Promise<KitOutput> {
  const recipient = str(o, 'recipient').trim()
  if (!recipient) throw new KitError('Add the name of the person receiving the certificate.')
  const p = await newPage(o, 'landscape')
  const { doc, W, H } = p
  const fam = str(o, 'font') === 'sans' ? 'helvetica' : 'times'
  const a = p.accent

  // border
  const style = str(o, 'border')
  doc.setDrawColor(...a)
  if (style === 'double') {
    doc.setLineWidth(3)
    doc.rect(24, 24, W - 48, H - 48, 'S')
    doc.setLineWidth(0.8)
    doc.rect(34, 34, W - 68, H - 68, 'S')
  } else if (style === 'classic') {
    doc.setFillColor(...tint(a, 0.93))
    doc.rect(0, 0, W, H, 'F')
    doc.setFillColor(255, 255, 255)
    doc.rect(30, 30, W - 60, H - 60, 'F')
    doc.setLineWidth(6)
    doc.rect(30, 30, W - 60, H - 60, 'S')
    doc.setLineWidth(0.8)
    doc.rect(44, 44, W - 88, H - 88, 'S')
    doc.setFillColor(...a)
    for (const [x, y] of [[44, 44], [W - 44, 44], [44, H - 44], [W - 44, H - 44]]) doc.rect(x - 7, y - 7, 14, 14, 'F')
  } else if (style === 'simple') {
    doc.setLineWidth(1.5)
    doc.rect(30, 30, W - 60, H - 60, 'S')
  }

  const cx = W / 2
  const maxW = W - 180
  let y = 128
  const org = str(o, 'org').trim()
  if (org) {
    font(p, 11, 'bold', a, fam)
    doc.text(T(p, org.toUpperCase()), cx, y - 22, { align: 'center', charSpace: 2 })
  }
  const title = T(p, str(o, 'title').trim() || 'Certificate')
  font(p, 34, 'bold', INK, fam)
  const ts = fitSize(p, title, maxW, 38, 18)
  doc.setFontSize(ts)
  doc.text(title, cx, (y += 24), { align: 'center' })
  doc.setDrawColor(...a)
  doc.setLineWidth(1.2)
  doc.line(cx - 40, y + 16, cx + 40, y + 16)
  y += 56
  font(p, 13, 'italic', MUTED, fam)
  doc.text(T(p, str(o, 'presented').trim()), cx, y, { align: 'center' })
  y += 52
  const name = T(p, recipient)
  font(p, 40, 'bold', a, fam)
  doc.setFontSize(fitSize(p, name, maxW, 44, 20))
  doc.text(name, cx, y, { align: 'center' })
  doc.setDrawColor(...RULE)
  doc.setLineWidth(0.8)
  doc.line(cx - 200, y + 14, cx + 200, y + 14)
  y += 42
  font(p, 13, 'normal', INK, fam)
  for (const l of lines(p, str(o, 'reason'), W - 260).slice(0, 4)) {
    doc.text(l, cx, y, { align: 'center' })
    y += 18
  }

  // signature row
  const by = H - 104
  const sig = (x: number, top: string, bottom: string, label: string) => {
    doc.setDrawColor(...INK)
    doc.setLineWidth(0.6)
    doc.line(x - 100, by, x + 100, by)
    font(p, 12, 'normal', INK, fam)
    if (top) doc.text(T(p, top), x, by - 8, { align: 'center' })
    font(p, 10, 'bold', INK, fam)
    doc.text(T(p, bottom || label), x, by + 16, { align: 'center' })
    if (bottom && label) {
      font(p, 9, 'normal', MUTED, fam)
      doc.text(T(p, label), x, by + 29, { align: 'center' })
    }
  }
  const date = formatDate(str(o, 'date'))
  if (date) sig(W * 0.28, date, 'Date', '')
  sig(W * 0.72, '', str(o, 'signer').trim(), str(o, 'signerTitle').trim())

  doc.setProperties({ title: `${title}: ${name}`, creator: 'PrintxPDF' })
  const lost = p.lost.size ? ` Some characters (${[...p.lost].slice(0, 8).join(' ')}) are not in the built-in PDF font and were replaced with "?".` : ''
  return { type: 'files', files: [{ name: `certificate-${fileSafe(recipient, 'recipient')}.pdf`, blob: doc.output('blob') }], note: `One landscape page.${lost}` }
}

// ---------------------------------------------------------------- specs

export const SPECS: KitSpec[] = [
  {
    slug: 'invoice-generator',
    input: { kind: 'none' },
    action: 'Make the invoice',
    fields: [
      ...BIZ,
      ...CLIENT(),
      { key: 'number', label: 'Invoice number', type: 'text', default: 'INV-0001' },
      { key: 'issue', label: 'Issue date', type: 'date', default: todayPlus(0) },
      { key: 'due', label: 'Due date', type: 'date', default: todayPlus(14) },
      ...MONEY,
      ITEMS(SAMPLE_ITEMS),
      TAX,
      DISCOUNT,
      { key: 'notes', label: 'Notes and payment terms', type: 'textarea', rows: 3, default: 'Payment within 14 days by bank transfer.\nAccount name: Northwind Studio. Please quote the invoice number.' },
      ...LOOK,
    ],
    run: ({ opts: o }) =>
      pricedDocument(o, {
        title: 'INVOICE',
        footerLabel: 'Invoice',
        numberKey: 'number',
        meta: (o) => [
          ['Invoice no.', str(o, 'number')],
          ['Issue date', formatDate(str(o, 'issue'))],
          ['Due date', formatDate(str(o, 'due'))],
        ],
        parties: (o) => [billTo(o)],
        totalLabel: 'Total due',
        notesLabel: 'Notes and payment terms',
      }),
  },
  {
    slug: 'receipt-generator',
    input: { kind: 'none' },
    action: 'Make the receipt',
    fields: [
      ...BIZ,
      { key: 'clientName', label: 'Customer name (optional)', type: 'text', default: '' },
      { key: 'clientAddress', label: 'Customer address (optional)', type: 'textarea', rows: 2, default: '' },
      { key: 'number', label: 'Receipt number', type: 'text', default: 'R-1001' },
      { key: 'paid', label: 'Date paid', type: 'date', default: todayPlus(0) },
      { key: 'method', label: 'Payment method', type: 'text', default: 'Card', placeholder: 'Cash, card, bank transfer…' },
      ...MONEY,
      ITEMS('Flat white | 2 | 3.40\nAlmond croissant | 1 | 2.95\nBag of house blend, 250 g | 1 | 8.50'),
      TAX,
      { key: 'stamp', label: 'Show a PAID stamp', type: 'checkbox', default: true },
      { key: 'notes', label: 'Message', type: 'textarea', rows: 2, default: 'Thank you for your purchase.' },
      ...LOOK,
    ],
    run: ({ opts: o }) =>
      pricedDocument(o, {
        title: 'RECEIPT',
        footerLabel: 'Receipt',
        numberKey: 'number',
        meta: (o) => [
          ['Receipt no.', str(o, 'number')],
          ['Date paid', formatDate(str(o, 'paid'))],
          ['Paid by', str(o, 'method')],
        ],
        parties: (o) => [billTo(o, 'Customer')],
        totalLabel: 'Total paid',
        notesLabel: 'Message',
        beforeTotals: bool(o, 'stamp') ? (p) => stampPaid(p, formatDate(str(o, 'paid'))) : undefined,
      }),
  },
  {
    slug: 'quote-generator',
    input: { kind: 'none' },
    action: 'Make the quote',
    fields: [
      { key: 'kind', label: 'Call it', type: 'select', default: 'QUOTE', options: [['QUOTE', 'Quote'], ['ESTIMATE', 'Estimate']] },
      ...BIZ,
      ...CLIENT(),
      { key: 'number', label: 'Quote number', type: 'text', default: 'Q-0001' },
      { key: 'issue', label: 'Date', type: 'date', default: todayPlus(0) },
      { key: 'valid', label: 'Valid until', type: 'date', default: todayPlus(30) },
      ...MONEY,
      ITEMS(SAMPLE_ITEMS),
      TAX,
      DISCOUNT,
      { key: 'notes', label: 'Terms', type: 'textarea', rows: 3, default: '50% deposit on acceptance, balance on delivery.\nPrices include two rounds of revisions.' },
      ...LOOK,
    ],
    run: ({ opts: o }) => {
      const label = str(o, 'kind') === 'ESTIMATE' ? 'Estimate' : 'Quote'
      return pricedDocument(o, {
        title: label.toUpperCase(),
        footerLabel: label,
        numberKey: 'number',
        meta: (o) => [
          [`${label} no.`, str(o, 'number')],
          ['Date', formatDate(str(o, 'issue'))],
          ['Valid until', formatDate(str(o, 'valid'))],
        ],
        parties: (o) => [billTo(o, 'Prepared for')],
        totalLabel: label === 'Estimate' ? 'Estimated total' : 'Total',
        notesLabel: 'Terms',
        extra: (o) => (str(o, 'valid').trim() ? `This ${label.toLowerCase()} is valid until ${formatDate(str(o, 'valid'))}.` : ''),
      })
    },
  },
  {
    slug: 'purchase-order-generator',
    input: { kind: 'none' },
    action: 'Make the purchase order',
    fields: [
      ...BIZ,
      { key: 'vendorName', label: 'Vendor name', type: 'text', default: 'Riverside Paper Supply' },
      { key: 'vendorAddress', label: 'Vendor address', type: 'textarea', rows: 3, default: '7 Mill Lane\nSwindon SN1 3AA\nUnited Kingdom' },
      { key: 'shipTo', label: 'Ship to (leave empty to use your address)', type: 'textarea', rows: 3, default: '' },
      { key: 'number', label: 'PO number', type: 'text', default: 'PO-2026-001' },
      { key: 'issue', label: 'Order date', type: 'date', default: todayPlus(0) },
      { key: 'delivery', label: 'Deliver by', type: 'date', default: todayPlus(10) },
      ...MONEY,
      ITEMS('A4 copier paper, 80 gsm, box of 5 reams | 10 | 24.99\nKraft envelopes C5, pack of 500 | 2 | 38.00\nPackaging tape, 6 rolls | 4 | 9.75'),
      TAX,
      { key: 'shipping', label: 'Shipping cost', type: 'number', default: 0, min: 0, step: 0.01 },
      { key: 'notes', label: 'Instructions', type: 'textarea', rows: 3, default: 'Please quote the PO number on your invoice and delivery note.' },
      ...LOOK,
    ],
    run: ({ opts: o }) =>
      pricedDocument(o, {
        title: 'PURCHASE ORDER',
        footerLabel: 'Purchase order',
        numberKey: 'number',
        shipping: true,
        meta: (o) => [
          ['PO no.', str(o, 'number')],
          ['Order date', formatDate(str(o, 'issue'))],
          ['Deliver by', formatDate(str(o, 'delivery'))],
        ],
        parties: (o) => [
          { label: 'Vendor', name: str(o, 'vendorName'), address: str(o, 'vendorAddress') },
          { label: 'Ship to', name: str(o, 'shipTo').trim() ? '' : str(o, 'bizName'), address: str(o, 'shipTo').trim() || str(o, 'bizAddress') },
        ],
        totalLabel: 'Order total',
        notesLabel: 'Instructions',
      }),
  },
  {
    slug: 'packing-slip-generator',
    input: { kind: 'none' },
    action: 'Make the packing slip',
    fields: [
      ...BIZ,
      { key: 'clientName', label: 'Ship to name', type: 'text', default: 'Amara Okafor' },
      { key: 'clientAddress', label: 'Ship to address', type: 'textarea', rows: 3, default: '22 Elm Road\nLeeds LS6 2AB\nUnited Kingdom' },
      { key: 'number', label: 'Order number', type: 'text', default: '#10482' },
      { key: 'shipDate', label: 'Ship date', type: 'date', default: todayPlus(0) },
      { key: 'method', label: 'Shipping method', type: 'text', default: 'Royal Mail Tracked 48' },
      {
        key: 'items',
        label: 'Items',
        type: 'textarea',
        rows: 6,
        default: 'MUG-BLU | Stoneware mug, blue | 2\nTEA-EB-100 | English breakfast tea, 100 g | 1\nGift wrap',
        help: 'One per line: Description | quantity, or SKU | Description | quantity. A line with no quantity counts as one.',
      },
      { key: 'notes', label: 'Message', type: 'textarea', rows: 2, default: 'Thank you for your order. Questions? Reply to your order email.' },
      ...LOOK,
    ],
    run: async ({ opts: o }) => {
      const items = parsePackItems(str(o, 'items'))
      const hasSku = items.some((i) => i.sku)
      const p = await newPage(o)
      const number = str(o, 'number').trim()
      drawHeader(p, {
        title: 'PACKING SLIP',
        bizName: str(o, 'bizName'),
        bizAddress: str(o, 'bizAddress'),
        bizContact: str(o, 'bizContact'),
        meta: [
          ['Order no.', number],
          ['Ship date', formatDate(str(o, 'shipDate'))],
          ['Method', str(o, 'method')],
        ],
        parties: [billTo(o, 'Ship to')],
      })
      const cols: Col[] = [...(hasSku ? [{ title: 'SKU', w: 20 }] : []), { title: 'Item', w: hasSku ? 56 : 76, wrap: true }, { title: 'Qty', w: 12, align: 'right' }, { title: 'Packed', w: 12, align: 'center', box: true }]
      const qty = moneyFor({ numStyle: 'us' }).qty
      drawTable(p, cols, items.map((i) => [...(hasSku ? [i.sku] : []), i.description, qty(i.qty), '']))
      const units = items.reduce((a, i) => a + i.qty, 0)
      drawTotals(p, [
        ['Lines', String(items.length)],
        ['Total units', qty(units)],
      ])
      drawNotes(p, 'Message', str(o, 'notes'))
      return finish(p, [`Packing slip ${number}`.trim(), str(o, 'bizName').trim()].filter(Boolean).join(' · '), `Packing slip ${number}`, `packing-slip-${fileSafe(number, 'order')}.pdf`, `${items.length} lines, ${qty(units)} units.`)
    },
  },
  {
    slug: 'credit-note-generator',
    input: { kind: 'none' },
    action: 'Make the credit note',
    fields: [
      ...BIZ,
      ...CLIENT('Customer name'),
      { key: 'number', label: 'Credit note number', type: 'text', default: 'CN-0001' },
      { key: 'issue', label: 'Date', type: 'date', default: todayPlus(0) },
      { key: 'invoiceRef', label: 'Original invoice number', type: 'text', default: 'INV-0001' },
      ...MONEY,
      ITEMS('Menu layout, two sides (cancelled) | 1 | 180'),
      TAX,
      { key: 'notes', label: 'Reason and how it will be settled', type: 'textarea', rows: 3, default: 'One menu layout was cancelled before work began. This amount will be refunded to the original payment method.' },
      ...LOOK,
    ],
    run: ({ opts: o }) => {
      if (!str(o, 'invoiceRef').trim()) throw new KitError('Add the number of the invoice this credit note corrects.')
      return pricedDocument(o, {
        title: 'CREDIT NOTE',
        footerLabel: 'Credit note',
        numberKey: 'number',
        credit: true,
        meta: (o) => [
          ['Credit note no.', str(o, 'number')],
          ['Date', formatDate(str(o, 'issue'))],
          ['For invoice', str(o, 'invoiceRef')],
        ],
        parties: (o) => [billTo(o, 'Credit to')],
        totalLabel: 'Total credit',
        notesLabel: 'Reason',
        extra: (o, total) => `This credit note reduces the amount owed on invoice ${str(o, 'invoiceRef').trim()} by ${total.replace(/^-/, '')}.`,
      })
    },
  },
  {
    slug: 'timesheet-invoice',
    input: { kind: 'none' },
    action: 'Make the invoice',
    fields: [
      ...BIZ,
      ...CLIENT(),
      { key: 'number', label: 'Invoice number', type: 'text', default: 'INV-0002' },
      { key: 'issue', label: 'Issue date', type: 'date', default: todayPlus(0) },
      { key: 'due', label: 'Due date', type: 'date', default: todayPlus(14) },
      { key: 'rate', label: 'Hourly rate', type: 'number', default: 65, min: 0, step: 0.01 },
      ...MONEY,
      {
        key: 'entries',
        label: 'Time entries',
        type: 'textarea',
        rows: 7,
        default: '2026-12-01 | 7.5 | Discovery workshop and notes\n2026-12-02 | 6:15 | Wireframes for checkout\n2026-12-03 | 3h30 | Client review call and revisions',
        help: 'One per line: date | hours | description. Hours can be 7.5, 7:30 or 7h30.',
      },
      TAX,
      { key: 'notes', label: 'Notes and payment terms', type: 'textarea', rows: 3, default: 'Payment within 14 days by bank transfer.' },
      ...LOOK,
    ],
    run: async ({ opts: o }) => {
      const entries = parseTimeEntries(str(o, 'entries'))
      const rate = num(o, 'rate')
      if (rate <= 0) throw new KitError('Set an hourly rate above zero.')
      const { money } = moneyFor(o)
      const amounts = entries.map((e) => roundCents(e.hours * rate))
      const hours = entries.reduce((a, e) => a + e.hours, 0)
      const t = computeTotals(amounts, { taxPct: pct(o, 'tax', 'The tax rate') })
      const p = await newPage(o)
      const number = str(o, 'number').trim()
      drawHeader(p, {
        title: 'INVOICE',
        bizName: str(o, 'bizName'),
        bizAddress: str(o, 'bizAddress'),
        bizContact: str(o, 'bizContact'),
        meta: [
          ['Invoice no.', number],
          ['Issue date', formatDate(str(o, 'issue'))],
          ['Due date', formatDate(str(o, 'due'))],
          ['Hourly rate', money(rate)],
        ],
        parties: [billTo(o)],
      })
      drawTable(
        p,
        [
          { title: 'Date', w: 16 },
          { title: 'Description', w: 52, wrap: true },
          { title: 'Hours', w: 12, align: 'right' },
          { title: 'Amount', w: 20, align: 'right' },
        ],
        entries.map((e, i) => [formatDate(e.date), e.description, formatHours(e.hours), money(amounts[i])]),
      )
      const rows: [string, string][] = [
        ['Total hours', formatHours(hours)],
        ['Subtotal', money(t.subtotal)],
      ]
      if (t.tax) rows.push([`Tax (${formatHours(num(o, 'tax'))}%)`, money(t.tax)])
      rows.push(['Total due', money(t.total)])
      drawTotals(p, rows)
      drawNotes(p, 'Notes and payment terms', str(o, 'notes'))
      return finish(p, [`Invoice ${number}`.trim(), str(o, 'bizName').trim()].filter(Boolean).join(' · '), `Invoice ${number}`, `invoice-${fileSafe(number, 'draft')}.pdf`, `${formatHours(hours)} hours, total due ${money(t.total)}.`)
    },
  },
  {
    slug: 'certificate-generator',
    input: { kind: 'none' },
    action: 'Make the certificate',
    fields: [
      { key: 'title', label: 'Title', type: 'text', default: 'Certificate of Achievement' },
      { key: 'presented', label: 'Line above the name', type: 'text', default: 'This certificate is proudly presented to' },
      { key: 'recipient', label: 'Recipient name', type: 'text', default: 'Jordan Ellis' },
      { key: 'reason', label: 'What it is for', type: 'textarea', rows: 3, default: 'for completing the Advanced Spreadsheet Skills course with distinction.' },
      { key: 'org', label: 'Organisation (optional)', type: 'text', default: 'Northwind Training' },
      { key: 'date', label: 'Date', type: 'date', default: todayPlus(0) },
      { key: 'signer', label: 'Signed by', type: 'text', default: 'Priya Shah' },
      { key: 'signerTitle', label: 'Their title', type: 'text', default: 'Head of Learning' },
      {
        key: 'border',
        label: 'Border',
        type: 'select',
        default: 'classic',
        options: [
          ['classic', 'Classic frame with corners'],
          ['double', 'Double line'],
          ['simple', 'Single line'],
          ['none', 'No border'],
        ],
      },
      { key: 'font', label: 'Lettering', type: 'select', default: 'serif', options: [['serif', 'Serif (Times)'], ['sans', 'Sans serif (Helvetica)']] },
      { key: 'accent', label: 'Accent colour', type: 'color', default: '#8a6d1f' },
      { key: 'pageSize', label: 'Page size', type: 'select', default: 'a4', options: [['a4', 'A4 landscape'], ['letter', 'US Letter landscape']] },
    ],
    run: ({ opts }) => certificate(opts),
  },
]
