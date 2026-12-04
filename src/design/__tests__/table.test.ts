/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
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
      const pairs = [['on', 'desk'], ['dim', 'desk'], ['desk-link', 'desk'], ['sheet-ink', 'sheet'], ['sheet-soft', 'sheet'], ['sheet-link', 'sheet'], ['acid-fg', 'acid']]
      for (const [fg, bg] of pairs) expect(contrast(t[fg], t[bg]), `${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5)
    })
  }
})
