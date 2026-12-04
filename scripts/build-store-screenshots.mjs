// Chrome Web Store screenshots (1280x800), captured from real pages, never mocked.
//   node scripts/build-store-screenshots.mjs
// Shot 1 is the before/after the store cares about most: a real article as the browser
// renders it, beside the same article after the extension hands it to the cleaner.
import { chromium } from 'playwright'
import { readFile } from 'node:fs/promises'
import { readFileSync } from 'node:fs'
import path from 'node:path'

const OUT = path.resolve(import.meta.dirname, '../extension/store-assets')
const SITE = process.env.AUDIT_BASE || 'https://printxpdf.com'
const ARTICLE = 'https://en.wikipedia.org/wiki/Portable_Document_Format'
// the Light table: dark desk, cream words, one orange with dark text on it
const ACCENT = '#ff7a45'
const ACCENT_FG = '#231007'
const INK = '#101c19'
const ON = '#f4f1ea'
const fonts = path.resolve(import.meta.dirname, '../node_modules/@fontsource-variable')
const woff = (f) => readFileSync(path.join(fonts, f)).toString('base64')
const body = woff('inter-tight/files/inter-tight-latin-wght-normal.woff2')
const display = woff('fraunces/files/fraunces-latin-wght-normal.woff2')
const displayItalic = woff('fraunces/files/fraunces-latin-wght-italic.woff2')

const browser = await chromium.launch()
const shot = async (url, file, wait, colorScheme = 'light') => {
  const p = await browser.newPage({ viewport: { width: 1000, height: 1250 }, colorScheme })
  await p.goto(url, { waitUntil: 'domcontentloaded' })
  if (wait) await p.locator(wait).first().waitFor({ timeout: 45000 })
  await p.waitForTimeout(2500)
  await p.keyboard.press('Escape') // the cleaner may open in delete mode
  await p.waitForTimeout(300)
  await p.evaluate(() => window.scrollTo(0, 0))
  await p.screenshot({ path: file })
  await p.close()
}

// the two halves, captured separately from the real pages
await shot(ARTICLE, path.join(OUT, '.before.png'))
await shot(`${SITE}/print?url=${encodeURIComponent(ARTICLE)}`, path.join(OUT, '.after.png'), '.pxp-page, .paper', 'dark')

const dataUri = async (f) => `data:image/png;base64,${(await readFile(path.join(OUT, f))).toString('base64')}`
const before = await dataUri('.before.png')
const after = await dataUri('.after.png')

const composite = `<!doctype html><html><head><meta charset="utf-8">
<style>
  @font-face{font-family:'Inter Tight';font-weight:100 900;src:url(data:font/woff2;base64,${body}) format('woff2')}
  @font-face{font-family:'Fraunces';font-weight:100 900;src:url(data:font/woff2;base64,${display}) format('woff2')}
  @font-face{font-family:'Fraunces';font-style:italic;font-weight:100 900;src:url(data:font/woff2;base64,${displayItalic}) format('woff2')}
  *{margin:0;padding:0;box-sizing:border-box}
  html,body{width:1280px;height:800px;overflow:hidden;font-family:'Inter Tight',system-ui,sans-serif}
  body{background:${INK};position:relative;padding:52px 52px 0}
  body::before{content:'';position:absolute;inset:0;
    background:radial-gradient(110% 80% at 100% 0%, ${ACCENT}33 0%, transparent 60%)}
  .head{position:relative;text-align:center;margin-bottom:28px}
  h1{font-family:'Fraunces',Georgia,serif;font-size:38px;font-weight:600;color:${ON};letter-spacing:-0.015em}
  h1 .hl{color:${ACCENT};font-style:italic}
  p{font-size:18px;color:${ON}b0;margin-top:10px;font-weight:400}
  .row{position:relative;display:flex;gap:38px;align-items:flex-start;justify-content:center}
  .col{width:520px}
  .tag{display:inline-block;font-size:15px;font-weight:600;letter-spacing:.02em;
    padding:6px 14px;border-radius:999px;margin-bottom:14px}
  .tag.b{background:${ON}1a;color:${ON}cc}
  .tag.a{background:${ACCENT};color:${ACCENT_FG}}
  .frame{height:560px;border-radius:6px;overflow:hidden;background:#fffdf8;
    box-shadow:0 26px 60px -20px #000a}
  .frame img{width:100%;display:block}
  .arrow{align-self:center;margin-top:220px;font-size:34px;color:${ACCENT};font-weight:800}
</style></head><body>
  <div class="head">
    <h1>One click. The article, <span class="hl">nothing else.</span></h1>
    <p>Ads, menus, sidebars and comment walls removed, ready to print or save as a PDF.</p>
  </div>
  <div class="row">
    <div class="col"><span class="tag b">The page as it loads</span>
      <div class="frame"><img src="${before}"></div></div>
    <div class="arrow">&rsaquo;</div>
    <div class="col"><span class="tag a">After PrintxPDF</span>
      <div class="frame"><img src="${after}"></div></div>
  </div>
</body></html>`

const p = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 })
await p.setContent(composite, { waitUntil: 'load' })
await p.evaluate(() => document.fonts.ready)
await p.waitForTimeout(500)
await p.screenshot({ path: path.join(OUT, 'screenshot-1-before-after.png') })
console.log('screenshot-1-before-after.png  1280x800')
await p.close()
await browser.close()
