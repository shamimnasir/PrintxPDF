import { describe, expect, it } from 'vitest'
import { computeTotals, fileSafe, formatDate, formatMoney, formatNumber, hexToRgb, parseAmount, parseHours, parseLineItems, parsePackItems, parseTimeEntries, pdfSafe, roundCents, SPECS } from '../specs/business'
import catalog from '../catalog/business'
import { KitError } from '../types'

describe('business specs', () => {
  it('has a spec for every listed tool and a listing for every spec', () => {
    expect(SPECS.map((s) => s.slug).sort()).toEqual(catalog.map((t) => t.slug).sort())
    expect(catalog.every((t) => t.category === 'business' && t.short.length <= 32)).toBe(true)
  })

  it('rounds to cents half away from zero, past float traps', () => {
    expect(roundCents(1.005)).toBe(1.01)
    expect(roundCents(2.675)).toBe(2.68)
    expect(roundCents(-1.005)).toBe(-1.01)
    expect(roundCents(0.1 + 0.2)).toBe(0.3)
    expect(roundCents(-0.001)).toBe(0)
    expect(Object.is(roundCents(-0.001), -0)).toBe(false)
    expect(roundCents(NaN)).toBe(0)
  })

  it('formats numbers and money in each style', () => {
    expect(formatNumber(1234567.891, 'us')).toBe('1,234,567.89')
    expect(formatNumber(1234.5, 'eu')).toBe('1.234,50')
    expect(formatNumber(1234.5, 'space')).toBe('1 234,50')
    expect(formatMoney(1234.5, '$')).toBe('$1,234.50')
    expect(formatMoney(-12, '$')).toBe('-$12.00')
    expect(formatMoney(3, 'EUR')).toBe('EUR 3.00')
    expect(formatMoney(1234.5, '€', 'eu')).toBe('1.234,50 €')
    expect(formatMoney(0.005, '£')).toBe('£0.01')
    expect(formatMoney(7, '')).toBe('7.00')
  })

  it('reads amounts written in different styles', () => {
    expect(parseAmount('1,234.50')).toBe(1234.5)
    expect(parseAmount('1.234,50')).toBe(1234.5)
    expect(parseAmount('12,5')).toBe(12.5)
    expect(parseAmount('1,234')).toBe(1234)
    expect(parseAmount('1.234.567')).toBe(1234567)
    expect(parseAmount('$ 45')).toBe(45)
    expect(parseAmount('-40')).toBe(-40)
    expect(parseAmount('(40)')).toBe(-40)
    expect(parseAmount('abc')).toBeNull()
    expect(parseAmount('')).toBeNull()
    expect(parseAmount('1.2.3')).toBeNull()
  })

  it('reads hours in decimal and clock forms', () => {
    expect(parseHours('7.5')).toBe(7.5)
    expect(parseHours('7,5')).toBe(7.5)
    expect(parseHours('7:30')).toBe(7.5)
    expect(parseHours('7h30')).toBe(7.5)
    expect(parseHours('7h 15m')).toBe(7.25)
    expect(parseHours('45m')).toBe(0.75)
    expect(parseHours('2 hours')).toBe(2)
    expect(parseHours('soon')).toBeNull()
  })

  it('parses line items and names the bad line', () => {
    const items = parseLineItems('# comment\nDesign | 2 | 1,200.50\n\nPrinting\t3\t0.333\nDeposit | -200')
    expect(items).toEqual([
      { description: 'Design', qty: 2, price: 1200.5, amount: 2401 },
      { description: 'Printing', qty: 3, price: 0.333, amount: 1 },
      { description: 'Deposit', qty: 1, price: -200, amount: -200 },
    ])
    expect(() => parseLineItems('Good | 1 | 2\nno separators here')).toThrow(/Line 2/)
    expect(() => parseLineItems('A | x | 2')).toThrow(/Line 1: the quantity "x"/)
    expect(() => parseLineItems('A | 0 | 2')).toThrow(KitError)
    expect(() => parseLineItems('A | 1 | free')).toThrow(/price "free"/)
    expect(() => parseLineItems('  \n# only a comment')).toThrow(/at least one/)
    expect(() => parseLineItems(' | 1 | 2')).toThrow(/no description/)
  })

  it('parses packing and time lines', () => {
    expect(parsePackItems('SKU-1 | Mug | 2\nTea | 3\nGift wrap')).toEqual([
      { sku: 'SKU-1', description: 'Mug', qty: 2 },
      { sku: '', description: 'Tea', qty: 3 },
      { sku: '', description: 'Gift wrap', qty: 1 },
    ])
    expect(() => parsePackItems('Mug | -1')).toThrow(/Line 1/)
    expect(parseTimeEntries('2026-12-01 | 7:30 | Visit\n2026-12-02 | 2')).toEqual([
      { date: '2026-12-01', hours: 7.5, description: 'Visit' },
      { date: '2026-12-02', hours: 2, description: '' },
    ])
    expect(() => parseTimeEntries('x | lots | y')).toThrow(/Line 1/)
  })

  it('computes totals in the right order, rounding each step', () => {
    const t = computeTotals([100, 33.335, 0.005], { discountPct: 10, taxPct: 20, shipping: 4.99 })
    // lines round to 100 + 33.34 + 0.01
    expect(t.subtotal).toBe(133.35)
    expect(t.discount).toBe(13.34) // 13.335 rounds up
    expect(t.taxable).toBe(120.01)
    expect(t.tax).toBe(24) // 24.002
    expect(t.shipping).toBe(4.99)
    expect(t.total).toBe(149)
    expect(computeTotals([10], { taxPct: 150, discountPct: -5 })).toMatchObject({ discount: 0, tax: 10, total: 20 })
    expect(computeTotals([0.1, 0.2]).total).toBe(0.3)
  })

  it('converts colours, dates and file names', () => {
    expect(hexToRgb('#1a73e8')).toEqual([26, 115, 232])
    expect(hexToRgb('#fff')).toEqual([255, 255, 255])
    expect(hexToRgb('nope')).toEqual([17, 17, 17])
    expect(formatDate('2026-12-04')).toBe('4 Dec 2026')
    expect(formatDate('Week 48')).toBe('Week 48')
    expect(fileSafe(' Acme / Q4 ', 'x')).toBe('Acme-Q4')
    expect(fileSafe('///', 'draft')).toBe('draft')
  })

  it('keeps PDF text inside the built-in font and reports what it replaced', () => {
    const lost = new Set<string>()
    expect(pdfSafe('Café €5 “quoted” – ok', lost)).toBe('Café €5 “quoted” – ok')
    expect(lost.size).toBe(0)
    expect(pdfSafe('₹500', lost)).toBe('Rs.500')
    expect(pdfSafe('日本', lost)).toBe('??')
    expect([...lost]).toEqual(['日', '本'])
  })
})

describe('business documents end to end', () => {
  const defaults = (slug: string) => Object.fromEntries((SPECS.find((s) => s.slug === slug)!.fields || []).map((f) => [f.key, f.default]))
  const make = async (slug: string, over: Record<string, string | number | boolean> = {}) => {
    const spec = SPECS.find((s) => s.slug === slug)!
    const out = await spec.run({ text: '', text2: '', files: [], opts: { ...defaults(slug), ...over } })
    if (out.type !== 'files') throw new Error('expected files')
    const { PDFDocument } = await import('pdf-lib')
    const pdf = await PDFDocument.load(new Uint8Array(await out.files[0].blob.arrayBuffer()))
    return { out, pages: pdf.getPageCount(), size: pdf.getPage(0).getSize(), name: out.files[0].name }
  }

  it('makes every document with its default values', async () => {
    for (const s of SPECS) {
      const r = await make(s.slug)
      expect(r.pages, s.slug).toBe(1)
      expect(r.name, s.slug).toMatch(/\.pdf$/)
    }
  })

  it('breaks long invoices across pages and sizes pages as asked', async () => {
    const items = Array.from({ length: 120 }, (_, i) => `Item ${i + 1} with a description long enough to wrap onto a second line in the table | 1 | 10`).join('\n')
    const r = await make('invoice-generator', { items, pageSize: 'letter', tax: 10 })
    expect(r.pages).toBeGreaterThan(3)
    expect(Math.round(r.size.width)).toBe(612)
    expect(r.name).toBe('invoice-INV-0001.pdf')
    if (r.out.type === 'files') expect(r.out.note).toContain('total due $1,320.00')
    const cert = await make('certificate-generator')
    expect(cert.size.width).toBeGreaterThan(cert.size.height)
  })

  it('shows credit notes as negative and warns about characters the font lacks', async () => {
    const r = await make('credit-note-generator', { clientName: 'Zoë 日本' })
    if (r.out.type === 'files') {
      expect(r.out.note).toContain('total credit -$180.00')
      expect(r.out.note).toContain('replaced')
    }
  })
})
