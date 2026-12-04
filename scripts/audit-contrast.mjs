// Every visible run of text against the colour actually behind it, desk and daylight.
//   node scripts/audit-contrast.mjs            (site at http://localhost:4175, e.g. `npx serve dist -l 4175`)
//   AUDIT_BASE=http://localhost:4176 node scripts/audit-contrast.mjs
import { chromium } from 'playwright'

const BASE = process.env.AUDIT_BASE || 'http://localhost:4175'
const ROUTES = [
  '/', '/tools', '/tools/category/organize', '/tools/compress-pdf', '/tools/sign-pdf', '/tools/merge-pdf', '/tools/edit-pdf',
  '/tools/redact-pdf', '/tools/word-counter', '/tools/ppt-to-pdf', '/print', '/print?sample=sourdough', '/donate', '/blog',
  '/blog/edit/how-to-edit-a-pdf', '/privacy', '/signin', '/account/settings', '/api', '/wordpress', '/extensions',
  '/extensions/chrome', '/no-such-page',
]

const probe = () => {
  // Computed colours come back in several syntaxes: rgb(), rgba(), and color(srgb r g b / a) for
  // anything built with color-mix(). Let a canvas turn each into plain 0-255 RGBA.
  const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  const rgba = (c) => {
    ctx.clearRect(0, 0, 1, 1)
    ctx.fillStyle = '#000'
    ctx.fillStyle = c
    ctx.fillRect(0, 0, 1, 1)
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data
    // the canvas premultiplies; undo it so a half-transparent colour keeps its hue
    return a ? [(r * 255) / a, (g * 255) / a, (b * 255) / a, a / 255] : [0, 0, 0, 0]
  }
  const over = (top, under) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3]))
  const lum = ([r, g, b]) => {
    const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
  }
  // Stack the translucent layers up to the first solid one, then flatten them. A gradient or picture
  // behind the text cannot be read this way, so that text is left out.
  const behind = (el) => {
    const layers = []
    for (; el; el = el.parentElement) {
      const s = getComputedStyle(el)
      if (s.backgroundImage !== 'none' && el !== document.body && el !== document.documentElement) return null
      const c = rgba(s.backgroundColor)
      if (c[3] > 0) layers.push(c)
      if (c[3] >= 0.999) break
    }
    let base = layers.length && layers[layers.length - 1][3] >= 0.999 ? layers.pop() : [255, 255, 255, 1]
    for (const l of layers.reverse()) base = [...over(l, base), 1]
    return base
  }
  const bad = []
  for (const el of document.querySelectorAll('body *')) {
    const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1)
    if (!own || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || el.closest('[aria-hidden="true"], :disabled, .nav-menu, .sr-only')) continue
    const s = getComputedStyle(el)
    const bg = behind(el)
    if (!bg) continue
    const fgRaw = rgba(s.color)
    const fg = over(fgRaw, bg)
    const [a, b] = [lum(fg), lum(bg)].sort((m, n) => n - m)
    const ratio = (a + 0.05) / (b + 0.05)
    const large = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.66 && Number(s.fontWeight) >= 700)
    if (ratio < (large ? 3 : 4.5)) bad.push(`${ratio.toFixed(2)} ${el.tagName.toLowerCase()}.${String(el.className).trim().replace(/\s+/g, '.')} "${el.textContent.trim().slice(0, 40)}"`)
  }
  return [...new Set(bad)].slice(0, 12)
}

const browser = await chromium.launch()
let failures = 0
for (const theme of ['dark', 'light']) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' })
  await ctx.addInitScript((t) => localStorage.setItem('pxp:settings', JSON.stringify({ theme: t, defaultTextSize: 'M', defaultImageSize: 'large', defaultPageSize: 'A4' })), theme)
  const page = await ctx.newPage()
  for (const route of ROUTES) {
    await page.goto(BASE + route, { waitUntil: 'networkidle' })
    const bad = await page.evaluate(probe)
    if (bad.length) { failures += bad.length; console.log(`\n${theme} ${route}\n  ${bad.join('\n  ')}`) }
  }
  await ctx.close()
}
await browser.close()
console.log(failures ? `\n${failures} low-contrast items` : 'Contrast is fine')
process.exit(failures ? 1 : 0)
