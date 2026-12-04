// Replaces each guide's cover illustration with a screenshot of its first related tool, cropped
// to the cover's 3:2 frame (1200x800). Covers keep their filenames, so pages, schema and the
// SEO snapshot keep the same image URLs. Guides whose tool has no screenshot keep their artwork.
//
//   node scripts/build-guide-covers.mjs
import { chromium } from 'playwright'
import { readFile, readdir, writeFile, access } from 'node:fs/promises'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const POSTS = path.join(ROOT, 'src/content/posts')
const SHOTS = path.join(ROOT, 'public/screens/tools')
const COVERS = path.join(ROOT, 'public/images/guides')
const W = 1200
const H = 800

const exists = (p) => access(p).then(() => true, () => false)

/** every guide: slug -> its first related tool */
async function guides() {
  const out = []
  for (const f of (await readdir(POSTS)).filter((f) => f.endsWith('.json')).sort()) {
    const cluster = JSON.parse(await readFile(path.join(POSTS, f), 'utf8'))
    for (const post of cluster.posts || []) out.push({ slug: post.slug, tool: (post.relatedTools || [])[0] })
  }
  return out
}

async function main() {
  const jobs = []
  for (const g of await guides()) {
    if (!g.tool) continue
    const shot = path.join(SHOTS, `${g.tool}.jpg`)
    const cover = path.join(COVERS, `${g.slug}.jpg`)
    if (!(await exists(shot)) || !(await exists(cover))) continue
    jobs.push({ slug: g.slug, shot, cover })
  }
  const browser = await chromium.launch()
  const page = await browser.newPage()
  let done = 0
  for (const j of jobs) {
    const b64 = (await readFile(j.shot)).toString('base64')
    const jpeg = await page.evaluate(
      async ({ src, W, H }) => {
        const img = new Image()
        img.src = `data:image/jpeg;base64,${src}`
        await img.decode()
        // scale so the screenshot covers the frame, then keep the top of the workbench
        const scale = Math.max(W / img.naturalWidth, H / img.naturalHeight)
        const c = document.createElement('canvas')
        c.width = W
        c.height = H
        const ctx = c.getContext('2d')
        ctx.fillStyle = '#101c19'
        ctx.fillRect(0, 0, W, H)
        const dw = img.naturalWidth * scale
        const dh = img.naturalHeight * scale
        ctx.drawImage(img, (W - dw) / 2, 0, dw, dh)
        return c.toDataURL('image/jpeg', 0.84).split(',')[1]
      },
      { src: b64, W, H },
    )
    await writeFile(j.cover, Buffer.from(jpeg, 'base64'))
    done += 1
  }
  await browser.close()
  console.log(`replaced ${done} of ${(await guides()).length} guide covers`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
