// Every logo file outside the React components, drawn from one source: src/design/logo.json.
//   node scripts/build-logo-assets.mjs
// Writes the favicons, the web app icons, the Chrome extension icons and popup header logo, the
// WordPress plugin icons and banners, and the reference SVGs in docs/design/logo. Rasters are drawn by Chromium from the
// same SVG paths the site uses, so a 16 px favicon and the header can never disagree.
import { chromium } from 'playwright'
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const at = (...p) => path.join(ROOT, ...p)
const logo = JSON.parse(readFileSync(at('src/design/logo.json'), 'utf8'))
const L = logo.lockup
const I = logo.icon

// the Light table desk, from src/design/table.css
const DESK = '#101c19'
const ON_DESK = '#f4f1ea'
const GRID = 'rgba(244, 241, 234, 0.045)'

/** The lockup. `letters` is any CSS colour, currentColor included. */
function lockupSvg({ letters = L.ink, height } = {}) {
  const size = height ? ` width="${Math.round((height * L.width) / L.height)}" height="${height}"` : ''
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${L.width} ${L.height}"${size} role="img" aria-label="PrintxPDF"><path fill="${letters}" d="${L.mark}${L.word}"/><path fill="${L.orange}" d="${L.slash}"/></svg>`
}

/** The app icon. `bleed` fills the square edge to edge, for platforms that round it themselves. */
function iconSvg({ bleed = false, zoom = 1 } = {}) {
  const tile = bleed ? `<rect width="${I.size}" height="${I.size}" fill="${I.background}"/>` : `<path fill="${I.background}" d="${I.tile}"/>`
  // tab-sized icons enlarge the letters inside the tile, or the PX is a few grey pixels at 16 px
  const c = I.size / 2
  const t = zoom === 1 ? '' : ` transform="translate(${c} ${c}) scale(${zoom}) translate(${-c} ${-c})"`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${I.size} ${I.size}">${tile}<g${t}><path fill="${I.letters}" d="${I.mark}"/><path fill="${I.orange}" d="${I.slash}"/></g></svg>`
}

function markSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${L.markWidth} ${L.height}"><path fill="${L.ink}" d="${L.mark}"/><path fill="${L.orange}" d="${L.slash}"/></svg>`
}

const font = readFileSync(at('node_modules/@fontsource-variable/inter-tight/files/inter-tight-latin-wght-normal.woff2')).toString('base64')
const FONT_FACE = `@font-face{font-family:'Inter Tight';font-weight:100 900;src:url(data:font/woff2;base64,${font}) format('woff2')}`

/** A WordPress.org banner: the desk, the lockup, the tagline and two sheets of paper. */
const banner = () => `<!doctype html><html><head><meta charset="utf-8"><style>
  ${FONT_FACE}
  *{margin:0;padding:0;box-sizing:border-box}
  html,body{width:772px;height:250px;overflow:hidden}
  body{background:${DESK};background-image:linear-gradient(${GRID} 1px,transparent 1px),linear-gradient(90deg,${GRID} 1px,transparent 1px);background-size:32px 32px;
    font-family:'Inter Tight',system-ui,sans-serif;color:${ON_DESK};position:relative}
  .brand{position:absolute;left:56px;top:62px}
  .brand svg{display:block}
  .tag{position:absolute;left:58px;top:142px;font-size:22px;font-weight:600;letter-spacing:-0.01em}
  .sheet{position:absolute;width:150px;height:200px;background:#fffdf8;border-radius:3px;box-shadow:0 18px 40px -18px rgba(0,0,0,.7);padding:22px 18px}
  .sheet i{display:block;height:7px;margin:0 0 9px;background:#e6e1d5;border-radius:2px}
  .s1{left:520px;top:44px;transform:rotate(-6deg)}
  .s2{left:596px;top:30px;transform:rotate(4deg)}
  .s2 b{display:block;height:12px;width:70%;margin:0 0 14px;background:#1c1b18;border-radius:2px}
  .crop{position:absolute;width:16px;height:16px;border:2px solid ${L.orange}}
</style></head><body>
  <div class="brand">${lockupSvg({ letters: ON_DESK, height: 52 })}</div>
  <div class="tag">Print clean pages. Fix any PDF.</div>
  <div class="sheet s1"><i></i><i></i><i style="width:80%"></i><i></i><i style="width:60%"></i></div>
  <div class="sheet s2"><b></b><i></i><i></i><i style="width:85%"></i><i></i><i></i><i style="width:55%"></i>
    <span class="crop" style="left:8px;top:8px;border-width:2px 0 0 2px"></span>
    <span class="crop" style="right:8px;bottom:8px;border-width:0 2px 2px 0"></span></div>
</body></html>`

/** An ICO file holding PNG images, one per size. */
function ico(images) {
  const head = 6 + 16 * images.length
  const out = Buffer.alloc(head + images.reduce((s, i) => s + i.png.length, 0))
  out.writeUInt16LE(0, 0)
  out.writeUInt16LE(1, 2)
  out.writeUInt16LE(images.length, 4)
  let offset = head
  images.forEach((img, i) => {
    const e = 6 + 16 * i
    out[e] = img.size >= 256 ? 0 : img.size
    out[e + 1] = img.size >= 256 ? 0 : img.size
    out.writeUInt16LE(1, e + 4)
    out.writeUInt16LE(32, e + 6)
    out.writeUInt32LE(img.png.length, e + 8)
    out.writeUInt32LE(offset, e + 12)
    img.png.copy(out, offset)
    offset += img.png.length
  })
  return out
}

const browser = await chromium.launch()
async function png(svg, size) {
  const page = await browser.newPage({ viewport: { width: size, height: size } })
  await page.setContent(`<style>*{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${svg}`)
  const buf = await page.screenshot({ omitBackground: true })
  await page.close()
  return buf
}
async function shot(html, w, h, scale, file) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale })
  await page.setContent(html, { waitUntil: 'load' })
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: file })
  await page.close()
}
const write = (rel, data) => {
  writeFileSync(at(rel), data)
  console.log(rel)
}

const rounded = iconSvg()
const tab = iconSvg({ zoom: 1.32 })
const bleed = iconSvg({ bleed: true })

// reference copies of the vector logo
write('docs/design/logo/printxpdf-lockup.svg', lockupSvg() + '\n')
write('docs/design/logo/printxpdf-lockup-on-dark.svg', lockupSvg({ letters: '#ffffff' }) + '\n')
write('docs/design/logo/printxpdf-mark.svg', markSvg() + '\n')
write('docs/design/logo/printxpdf-app-icon.svg', rounded + '\n')

// the site
write('public/favicon.svg', tab + '\n')
const [i16, i32, i48] = await Promise.all([16, 32, 48].map((s) => png(tab, s)))
write('public/favicon.ico', ico([{ size: 16, png: i16 }, { size: 32, png: i32 }, { size: 48, png: i48 }]))
write('public/favicon-48.png', i48)
write('public/apple-touch-icon.png', await png(bleed, 180))
write('public/icon-192.png', await png(rounded, 192))
write('public/icon-512.png', await png(rounded, 512))

// the Chrome extension: its icons, and the lockup inlined in the popup header
const POPUP = 'extension/popup.html'
const popupLogo = [
  `<svg class="logo" viewBox="0 0 ${L.width} ${L.height}" width="${Math.round((22 * L.width) / L.height)}" height="22" role="img" aria-label="PrintxPDF">`,
  `          <path fill="currentColor" d="${L.mark}${L.word}" />`,
  `          <path fill="${L.orange}" d="${L.slash}" />`,
  `        </svg>`,
].join('\n')
const popup = readFileSync(at(POPUP), 'utf8')
const popupSvg = /<svg class="logo"[\s\S]*?<\/svg>/
if (!popupSvg.test(popup)) throw new Error(`${POPUP}: no <svg class="logo"> to replace`)
write(POPUP, popup.replace(popupSvg, popupLogo))
for (const s of [16, 32, 48, 128]) write(`extension/icons/icon-${s}.png`, await png(s <= 32 ? tab : rounded, s))

// the WordPress plugin directory
write('wordpress-plugin/assets/icon-128x128.png', await png(rounded, 128))
write('wordpress-plugin/assets/icon-256x256.png', await png(rounded, 256))
await shot(banner(), 772, 250, 1, at('wordpress-plugin/assets/banner-772x250.png'))
console.log('wordpress-plugin/assets/banner-772x250.png')
await shot(banner(), 772, 250, 2, at('wordpress-plugin/assets/banner-1544x500.png'))
console.log('wordpress-plugin/assets/banner-1544x500.png')

await browser.close()
