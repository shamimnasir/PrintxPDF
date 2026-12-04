import { readFileSync } from 'node:fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { MegaMenu } from '../MegaMenu'
import { MENU_PER_CATEGORY, menuColumns } from '../menuLayout'
import { MENUS, TOOLS } from '../../../features/pdf/toolsMeta'
import { TOOL_ALIASES } from '../../../content/toolAliases'

const bySlug = new Map(TOOLS.map((t) => [t.slug, t]))
const render = (id: string) => {
  const menu = MENUS.find((m) => m.id === id)!
  const aliases = TOOL_ALIASES.filter((a) => menu.categories.includes(bySlug.get(a.baseSlug)!.category))
  return { menu, aliases, html: renderToStaticMarkup(createElement(MemoryRouter, null, createElement(MegaMenu, { categories: menu.categories, tools: TOOLS, aliases }))) }
}
const hrefs = (html: string) => [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1])

describe('MegaMenu', () => {
  it('heads every category with a link to its page, lists its first tools and links the rest', () => {
    const { menu, html } = render('pdf')
    const links = hrefs(html)
    for (const c of menu.categories) {
      const inCat = TOOLS.filter((t) => t.category === c)
      expect(links, c).toContain(`/tools/category/${c}`)
      for (const t of inCat.slice(0, MENU_PER_CATEGORY)) expect(links).toContain(`/tools/${t.slug}`)
      if (inCat.length > MENU_PER_CATEGORY) expect(html).toContain(`All ${inCat.length} →`)
    }
  })

  it('spreads a single-category menu over the columns with every tool in it', () => {
    const { html } = render('convert')
    expect(html).toContain('mega-grid is-single')
    for (const t of TOOLS.filter((x) => x.category === 'convert')) expect(hrefs(html)).toContain(`/tools/${t.slug}`)
  })

  it('puts popular searches, All tools and Guides in the foot', () => {
    for (const id of ['pdf', 'convert', 'files']) {
      const { aliases, html } = render(id)
      expect(aliases.length).toBeGreaterThan(0)
      for (const a of aliases) expect(hrefs(html)).toContain(`/tools/${a.slug}`)
      expect(hrefs(html)).toEqual(expect.arrayContaining(['/tools', '/blog']))
    }
    expect(render('kit').html).not.toContain('Popular searches')
  })

  it('picks columns that balance', () => {
    expect([1, 2, 3, 4, 6, 8].map(menuColumns)).toEqual([4, 2, 3, 4, 3, 4])
  })

  it('keeps the full search phrase as the pill text, for search engines', () => {
    const { aliases, html } = render('convert')
    for (const a of aliases) expect(html).toContain(`>${a.name.replace(/&/g, '&amp;')}</a>`)
  })

  it('separates a category name from its count in the link text', () => {
    const text = render('pdf').html.replace(/<[^>]+>/g, '')
    expect(text).toContain('Organize PDF 10')
    expect(text).not.toMatch(/Organize PDF10/)
  })

  it('opens one menu at a time behind the burger instead of expanding them all', () => {
    const css = readFileSync('src/index.css', 'utf8')
    expect(css).not.toMatch(/\.header\.menu-open \.nav-menu\s*{[^}]*display:\s*block/)
    expect(css).toMatch(/\.nav-item\.open > \.nav-menu\s*{[^}]*display:\s*block/)
  })
})
