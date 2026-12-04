// Chrome Web Store listing screenshots (1280x800) from the built site: node scripts/store-shots.mjs
// Captured with a dark colour scheme so the site shows its default Light table desk.
// AUDIT_BASE=https://printxpdf.com captures the live site instead of a local build.
import { chromium } from 'playwright'
const BASE = process.env.AUDIT_BASE || 'http://localhost:4175'
const shots = [
  ['extension/store-assets/screenshot-1-cleaner.png', `${BASE}/print?url=${encodeURIComponent('https://en.wikipedia.org/wiki/Portable_Document_Format')}`, '.pxp-page, .ed-paper, main canvas, main article', 25000],
  ['extension/store-assets/screenshot-2-tools.png', `${BASE}/tools`, 'main h1', 10000],
  ['extension/store-assets/screenshot-3-extension-page.png', `${BASE}/extensions/chrome`, 'main h1', 10000],
]
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, colorScheme: 'dark' })
for (const [file, url, waitFor, timeout] of shots) {
  await page.goto(url, { waitUntil: 'load' })
  try { await page.locator(waitFor).first().waitFor({ timeout }) } catch { console.log('wait timed out for', url) }
  await page.waitForTimeout(1500)
  // the cleaner may open in delete mode; Esc leaves it, so the shot shows the page, not a red banner
  await page.keyboard.press('Escape')
  await page.waitForTimeout(300)
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.screenshot({ path: file })
  console.log('saved', file)
}
await browser.close()
