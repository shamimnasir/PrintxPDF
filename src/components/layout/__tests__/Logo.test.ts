import { readFileSync } from 'node:fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Logo } from '../Logo'
import logo from '../../../design/logo.json'

const html = (name: string) => renderToStaticMarkup(createElement(Logo, { name }))

describe('Logo', () => {
  it('draws the whole lockup for the site name, in any letter case', () => {
    for (const name of ['PrintxPDF', 'PRINTXPDF', ' printxpdf ', '']) {
      const out = html(name)
      expect(out).toContain('class="logo-lockup"')
      expect(out).toContain(logo.lockup.word)
      expect(out).not.toContain('<text')
    }
  })

  it('shows the mark and the name as text once the admin renames the site', () => {
    const out = html('Acme Docs')
    expect(out).toContain('class="logo-mark"')
    expect(out).not.toContain(logo.lockup.word)
    expect(out).toContain('<span>Acme Docs</span>')
  })

  it('paints the letters with currentColor and the slash with the logo orange', () => {
    const out = html('PrintxPDF')
    expect(out).toContain('fill="currentColor"')
    expect(out).toContain(`fill="${logo.lockup.orange}"`)
    expect(out).toContain('aria-label="PrintxPDF"')
  })

  it('is the same drawing in the Chrome extension popup, written there by build-logo-assets', () => {
    const popup = readFileSync('extension/popup.html', 'utf8')
    expect(popup).toContain(`viewBox="0 0 ${logo.lockup.width} ${logo.lockup.height}"`)
    expect(popup).toContain(`d="${logo.lockup.mark}${logo.lockup.word}"`)
    expect(popup).toContain(`d="${logo.lockup.slash}"`)
  })
})
