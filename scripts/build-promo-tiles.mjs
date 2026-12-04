// Chrome Web Store promotional tiles, rendered from the site's own brand tokens.
//   node scripts/build-promo-tiles.mjs
// Store rules these follow: no screenshots inside a tile, no text under 18px, no browser
// chrome, no other company's marks, the full canvas filled edge to edge.
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
import path from 'node:path'

const OUT = path.resolve(import.meta.dirname, '../extension/store-assets')
const L = JSON.parse(readFileSync(path.resolve(import.meta.dirname, '../src/design/logo.json'), 'utf8')).lockup
const ACCENT = L.orange
const INK = '#101c19' // the Light table desk
const ON = '#f4f1ea'
const font = readFileSync(path.resolve(import.meta.dirname, '../node_modules/@fontsource-variable/inter-tight/files/inter-tight-latin-wght-normal.woff2')).toString('base64')
const lockup = (h) => `<svg viewBox="0 0 ${L.width} ${L.height}" width="${Math.round((h * L.width) / L.height)}" height="${h}" role="img" aria-label="PrintxPDF"><path fill="${ON}" d="${L.mark}${L.word}"/><path fill="${L.orange}" d="${L.slash}"/></svg>`

/** @param {{w:number,h:number,logo:number,line:number,gap:number,pad:number,stack:boolean}} s */
const page = (s) => `<!doctype html><html><head><meta charset="utf-8">
<style>
  @font-face{ font-family:'Inter Tight'; font-weight:100 900; src:url(data:font/woff2;base64,${font}) format('woff2') }
  *{ margin:0; padding:0; box-sizing:border-box }
  html,body{ width:${s.w}px; height:${s.h}px; overflow:hidden }
  body{
    font-family:'Inter Tight',system-ui,sans-serif; background:${INK};
    display:flex; align-items:center; justify-content:${s.stack ? 'center' : 'flex-start'};
    padding:${s.pad}px; position:relative;
  }
  /* a soft brand wash so the tile is not a flat rectangle */
  body::before{
    content:''; position:absolute; inset:0;
    background:
      radial-gradient(120% 90% at 100% 0%, ${ACCENT}33 0%, transparent 60%),
      radial-gradient(90% 80% at 0% 100%, ${ACCENT}14 0%, transparent 55%);
  }
  .inner{ position:relative; display:flex; flex-direction:${s.stack ? 'column' : 'row'};
    align-items:${s.stack ? 'flex-start' : 'center'}; gap:${s.gap}px; width:100% }
  .brand svg{ display:block }
  .copy{ display:flex; flex-direction:column; gap:${Math.round(s.line * 0.45)}px; min-width:0 }
  .line{ font-size:${s.line}px; font-weight:600; color:${ON}; line-height:1.25; letter-spacing:-0.01em }
  .sub{ font-size:${Math.round(s.line * 0.72)}px; font-weight:400; color:${ON}b0; line-height:1.35 }
</style></head><body><div class="inner">
  <div class="brand">${lockup(s.logo)}</div>
  <div class="copy">
    <div class="line">Print any article<br>without the clutter</div>
    <div class="sub">Ads, menus and comments removed. Print it or save a clean PDF.</div>
  </div>
</div></body></html>`

const TILES = [
  { file: 'promo-small-440x280.png', w: 440, h: 280, logo: 40, line: 22, gap: 22, pad: 32, stack: true },
  { file: 'promo-marquee-1400x560.png', w: 1400, h: 560, logo: 92, line: 46, gap: 64, pad: 80, stack: false },
]

const browser = await chromium.launch()
for (const t of TILES) {
  const p = await browser.newPage({ viewport: { width: t.w, height: t.h }, deviceScaleFactor: 1 })
  await p.setContent(page(t), { waitUntil: 'load' })
  await p.evaluate(() => document.fonts.ready)
  await p.waitForTimeout(400)
  await p.screenshot({ path: path.join(OUT, t.file) })
  console.log(`${t.file}  ${t.w}x${t.h}`)
  await p.close()
}
await browser.close()
