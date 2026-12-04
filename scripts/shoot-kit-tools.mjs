// Screenshots of every kit tool (src/features/kit/specs/*.ts) with an example loaded and its
// result on screen, for the tool page's "How to" section and the guide galleries. The 44 file
// tools are shot by scripts/audit-tools.mjs; this covers the rest, in the same 1280px frame.
//
//   node scripts/shoot-kit-tools.mjs            (built site at http://localhost:4175)
//   SHOOT_ONLY=qr-code-generator,word-counter node scripts/shoot-kit-tools.mjs
import { chromium } from 'playwright'
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const BASE = process.env.SHOOT_BASE || 'http://localhost:4175'
const FIX = path.join(ROOT, 'audit/fixtures')
const SHOTS = path.join(ROOT, 'public/screens/tools')
const ONLY = process.env.SHOOT_ONLY ? new Set(process.env.SHOOT_ONLY.split(',')) : null
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/** every kit slug, read from the spec files */
async function kitSlugs() {
  const dir = path.join(ROOT, 'src/features/kit/specs')
  const slugs = []
  for (const f of (await readdir(dir)).sort()) {
    const src = await readFile(path.join(dir, f), 'utf8')
    for (const m of src.matchAll(/^\s*slug:\s*'([a-z0-9-]+)'/gm)) slugs.push(m[1])
  }
  return [...new Set(slugs)]
}

/** pick sample files that match a file input's accept list */
function fixturesFor(accept, multiple) {
  const a = (accept || '').toLowerCase()
  const pick = (...names) => (multiple ? names : names.slice(0, 1)).map((n) => path.join(FIX, n))
  if (/pdf/.test(a)) return pick('a.pdf', 'b.pdf')
  if (/image|jpe?g|png|webp/.test(a)) return pick('photo.jpg', 'photo.png')
  if (/zip/.test(a)) return pick('bundle.zip')
  if (/csv|xlsx|sheet/.test(a)) return pick('sheet.xlsx')
  if (/docx|word/.test(a)) return pick('brief.docx')
  if (/html/.test(a)) return pick('page.html')
  if (/text|txt|md/.test(a)) return pick('notes.txt')
  return pick('notes.txt', 'photo.jpg')
}

async function shoot(context, slug) {
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 120)))
  const r = { slug, ok: false, note: '' }
  try {
    await page.goto(`${BASE}/tools/${slug}/`, { waitUntil: 'load' })
    await page.locator('main .kit').first().waitFor({ timeout: 30000 })
    const example = page.locator('main .kit button:has-text("Try an example")').first()
    if (await example.count()) await example.click()
    const file = page.locator('main .kit input[type=file]').first()
    if (await file.count()) {
      const accept = await file.getAttribute('accept')
      const multiple = (await file.getAttribute('multiple')) !== null
      await file.setInputFiles(fixturesFor(accept, multiple))
      await sleep(500)
    }
    const run = page.locator('main .kit button.btn-acid.btn-lg')
    if ((await run.count()) && (await run.isEnabled())) await run.click()
    // a result, or the inline result of an options-only tool
    await page
      .waitForFunction(() => !!document.querySelector('main .kit .kit-out, main .kit .kit-swatches, main .kit .card-alarm'), null, { timeout: 45000 })
      .catch(() => {})
    await sleep(900)
    if (await page.locator('main .kit .card-alarm').count()) r.note = 'tool showed an error'
    await page.evaluate(() => window.scrollTo(0, 0))
    await sleep(300)
    const bench = await page.locator('main .tool-head + *').boundingBox()
    const content = await page.locator('main .tool-content, main .section-tight').first().boundingBox()
    const top = Math.max(0, bench.y - 12)
    const height = Math.min(960, Math.max(400, (content ? content.y : bench.y + 900) - top - 12))
    await mkdir(SHOTS, { recursive: true })
    await page.screenshot({ path: path.join(SHOTS, `${slug}.jpg`), type: 'jpeg', quality: 80, fullPage: true, clip: { x: 0, y: top, width: 1280, height } })
    r.shot = { w: 1280, h: Math.round(height) }
    r.ok = !r.note
  } catch (e) {
    r.note = (e.message || String(e)).split('\n')[0].slice(0, 200)
  }
  if (errors.length) r.note += ` errors: ${errors.join(' | ')}`
  await page.close()
  return r
}

async function main() {
  const slugs = (await kitSlugs()).filter((s) => !ONLY || ONLY.has(s))
  const browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 })
  // two pages at a time keeps it quick without starving the canvas tools
  const results = []
  for (let i = 0; i < slugs.length; i += 2) {
    const batch = await Promise.all(slugs.slice(i, i + 2).map((s) => shoot(context, s)))
    for (const r of batch) {
      results.push(r)
      console.log(`${r.ok ? 'SHOT' : 'MISS'}  ${r.slug.padEnd(28)} ${r.note}`)
    }
  }
  await browser.close()
  const manifestPath = path.join(ROOT, 'src/content/tools/screens.json')
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8').catch(() => '{}'))
  for (const r of results) if (r.shot) manifest[r.slug] = r.shot
  await writeFile(manifestPath, JSON.stringify(Object.fromEntries(Object.entries(manifest).sort()), null, 2) + '\n')
  const missed = results.filter((r) => !r.ok)
  console.log(`\n${results.length - missed.length}/${results.length} shot cleanly${missed.length ? '; check: ' + missed.map((m) => m.slug).join(', ') : ''}`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
