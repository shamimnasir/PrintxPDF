// What a crawler sees on every built page, so a redesign can prove it changed only the paint.
import { readFile, writeFile, readdir } from 'node:fs/promises'
import path from 'node:path'

const DIST = path.resolve(import.meta.dirname, '../dist')
const all = (re, s) => [...s.matchAll(re)].map((m) => m[1])
const text = (s) => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()

async function snapshot() {
  const files = (await readdir(DIST, { recursive: true })).filter((f) => f.endsWith('index.html')).sort()
  const out = {}
  for (const f of files) {
    const html = await readFile(path.join(DIST, f), 'utf8')
    out[f] = {
      title: all(/<title>([\s\S]*?)<\/title>/g, html),
      description: all(/<meta name="description" content="([^"]*)"/g, html),
      canonical: all(/<link rel="canonical" href="([^"]*)"/g, html),
      h1: all(/<h1[^>]*>([\s\S]*?)<\/h1>/g, html).map(text),
      schema: all(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g, html),
      links: [...new Set(all(/<a [^>]*href="(\/[^"#]*)"/g, html))].sort(),
    }
  }
  return out
}

const [cmd, a, b] = process.argv.slice(2)
if (cmd === 'write') {
  const s = await snapshot()
  // an empty dist/ would record nothing, and two empty snapshots would compare as equal
  if (!Object.keys(s).length) {
    console.error(`No pages found in ${DIST}. Run npm run build first.`)
    process.exit(1)
  }
  await writeFile(a, JSON.stringify(s))
  console.log(`${Object.keys(s).length} pages recorded in ${a}`)
} else if (cmd === 'diff') {
  const x = JSON.parse(await readFile(a, 'utf8'))
  const y = JSON.parse(await readFile(b, 'utf8'))
  for (const [file, snap] of [[a, x], [b, y]]) {
    if (!Object.keys(snap).length) {
      console.error(`${file} holds no pages, so there is nothing to compare.`)
      process.exit(1)
    }
  }
  const problems = []
  for (const page of new Set([...Object.keys(x), ...Object.keys(y)])) {
    if (!x[page] || !y[page]) { problems.push(`${page}: ${x[page] ? 'removed' : 'added'}`); continue }
    for (const k of ['title', 'description', 'canonical', 'h1', 'schema']) {
      if (page === 'index.html' && k === 'h1') continue
      if (JSON.stringify(x[page][k]) !== JSON.stringify(y[page][k])) problems.push(`${page}: ${k} changed`)
    }
    const lost = x[page].links.filter((l) => !y[page].links.includes(l))
    if (lost.length) problems.push(`${page}: lost links ${lost.slice(0, 5).join(' ')}`)
  }
  console.log(problems.length ? problems.slice(0, 60).join('\n') + `\n${problems.length} differences` : 'No SEO differences')
  process.exit(problems.length ? 1 : 0)
} else {
  console.error('usage: seo-snapshot.mjs write <file> | diff <before> <after>')
  process.exit(2)
}
