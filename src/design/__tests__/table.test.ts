/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { DEFAULT_CONFIG } from '../../admin/config'
import { DESIGNS, isDesignId, fontHref } from '../presets'

const css = readFileSync('src/design/table.css', 'utf8')

function tokens(selector: string) {
  const start = css.indexOf(selector + ' {')
  expect(start, selector).toBeGreaterThanOrEqual(0)
  const body = css.slice(start, css.indexOf('}', start))
  return Object.fromEntries([...body.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]))
}
function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m)
  return (x + 0.05) / (y + 0.05)
}

describe('table design', () => {
  it('is a registered preset that needs no font host', () => {
    expect(isDesignId('table')).toBe(true)
    expect(DESIGNS.table.theme.accent).toBe('#ff7a45')
    expect(fontHref('table')).toBeNull()
  })

  const desk = tokens("[data-design='table']")
  const day = { ...desk, ...tokens("[data-design='table'][data-theme='light']") }
  for (const [name, t] of [['desk', desk], ['daylight', day]] as const) {
    it(`${name}: every text pair reaches 4.5:1`, () => {
      const pairs = [['on', 'desk'], ['dim', 'desk'], ['desk-link', 'desk'], ['sheet-ink', 'sheet'], ['sheet-soft', 'sheet'], ['sheet-link', 'sheet'], ['acid-fg', 'acid'], ['sheet-soft', 'sheet-2'], ['sheet-soft', 'sheet-rule'], ['desk-link', 'desk-2'], ['on', 'desk-2'], ['dim', 'desk-2']]
      for (const [fg, bg] of pairs) expect(contrast(t[fg], t[bg]), `${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5)
    })
  }

  const rule = (selector: string) => {
    const start = css.indexOf(selector)
    expect(start, selector).toBeGreaterThanOrEqual(0)
    return css.slice(start, css.indexOf('}', start))
  }
  const root = rule("[data-design='table'] {")
  const paper = rule("[data-design='table'] :is(.card:not(.card-ink):not(.card-acid)")

  it('makes --card a desk surface by default and paper only inside the paper scope', () => {
    expect(root).toContain('--card: var(--desk-2);')
    expect(paper).toContain('--card: var(--sheet);')
    expect(paper).toContain('--bg-2: var(--sheet-2);')
    expect(rule("[data-design='table'] .card-acid {")).toContain('--card: var(--sheet);')
    expect(rule("[data-design='table'] .card-ink {")).toContain('--card: var(--desk);')
  })

  it('paints emphasis with --mark-fg, which each surface resolves for itself', () => {
    expect(rule("[data-design='table'] .acid-mark,")).toContain('color: var(--mark-fg);')
    expect(root).toContain('--mark-fg: var(--desk-link);')
    expect(paper).toContain('--mark-fg: var(--sheet-link);')
    expect(rule("[data-design='table'] .card-ink {")).toContain('--mark-fg: var(--desk-link);')
    expect(rule("[data-design='table'] .card-acid {")).toContain('--mark-fg: var(--acid-fg);')
  })

  it('daylight focus ring reaches 3:1 on the desk and on paper', () => {
    const name = rule("[data-design='table'][data-theme='light'] {").match(/--focus-ring: 0 0 0 3px var\(--([\w-]+)\);/)?.[1]
    expect(name).toBeDefined()
    for (const bg of ['desk', 'desk-2', 'sheet']) expect(contrast(day[name!], day[bg]), bg).toBeGreaterThanOrEqual(3)
    expect(paper).toContain('--focus-ring: 0 0 0 3px var(--sheet-link);')
  })

  it('labels the destructive button in a colour that reads on the alarm red', () => {
    expect(rule("[data-design='table'] .btn-alarm {")).toContain('--btn-fg: var(--acid-fg);')
    expect(contrast(desk['acid-fg'], DEFAULT_CONFIG.theme.alarm)).toBeGreaterThanOrEqual(4.5)
  })

  it('keeps the highlighted palette row on paper, so its icon stays readable', () => {
    const row = rule("[data-design='table'] .cmdk .cmdk-item.is-active {")
    expect(row).toContain('background: var(--bg-3);')
    expect(row).toContain('color: var(--sheet-ink);')
    expect(contrast(desk['sheet-ink'], desk['sheet-rule'])).toBeGreaterThanOrEqual(4.5)
  })
})
