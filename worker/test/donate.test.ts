import { describe, expect, it } from 'vitest'
import { donationParams, parseAmount } from '../src/donate'
import { formEncode } from '../src/stripe'

describe('parseAmount', () => {
  it('accepts whole dollars as numbers or strings', () => {
    expect(parseAmount(5)).toBe(5)
    expect(parseAmount('25')).toBe(25)
    expect(parseAmount(1)).toBe(1)
    expect(parseAmount(500)).toBe(500)
  })

  it('refuses anything that is not a whole amount in range', () => {
    for (const bad of [0, -3, 501, 2.5, '2.5', '', 'ten', null, undefined, NaN, Infinity, [5], { a: 5 }]) {
      expect(() => parseAmount(bad), String(bad)).toThrow(/whole amount/)
    }
  })
})

describe('donationParams', () => {
  const decoded = (p: ReturnType<typeof donationParams>) => decodeURIComponent(formEncode(p))

  it('builds a one-off payment in cents with no subscription or customer record', () => {
    const q = decoded(donationParams('https://printxpdf.com', 7, 'merge-pdf'))
    expect(q).toContain('mode=payment')
    expect(q).toContain('submit_type=donate')
    expect(q).toContain('line_items[0][price_data][unit_amount]=700')
    expect(q).toContain('line_items[0][price_data][currency]=usd')
    expect(q).toContain('success_url=https://printxpdf.com/donate?thanks=1')
    expect(q).toContain('cancel_url=https://printxpdf.com/tools/merge-pdf')
    expect(q).toContain('metadata[tool]=merge-pdf')
    expect(q).not.toContain('subscription')
    expect(q).not.toContain('customer_creation')
  })

  it('drops a tool label that is not a plain slug', () => {
    const q = decoded(donationParams('https://printxpdf.com', 3, '../evil?x=1'))
    expect(q).toContain('cancel_url=https://printxpdf.com/donate')
    expect(q).not.toContain('evil')
  })
})
