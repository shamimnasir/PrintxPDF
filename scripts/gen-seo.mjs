// Generates public/sitemap.xml, public/robots.txt and public/llms.txt from the real
// content and tool data. Runs before `vite build` so the files ship with the site.
//
// The content modules are plain TypeScript data with no React imports, so we bundle
// them with esbuild (an explicit devDependency) and import the result.

import { build } from 'esbuild'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const ROOT = path.resolve(import.meta.dirname, '..')
const PUBLIC = path.join(ROOT, 'public')

async function loadData() {
  const dir = await mkdtemp(path.join(tmpdir(), 'pxp-seo-'))
  const entry = path.join(dir, 'entry.mjs')
  const out = path.join(dir, 'bundle.mjs')
  await writeFile(
    entry,
    `export { CLUSTERS, ALL_POSTS } from ${JSON.stringify(path.join(ROOT, 'src/content/index.ts'))}
     export { TOOLS, CATEGORY_LABEL } from ${JSON.stringify(path.join(ROOT, 'src/features/pdf/toolsMeta.ts'))}
     export { TOOL_CONTENT } from ${JSON.stringify(path.join(ROOT, 'src/content/tools/index.ts'))}
     export { TOOL_ALIASES } from ${JSON.stringify(path.join(ROOT, 'src/content/toolAliases.ts'))}
     export { LANGUAGE_PACKS, guidePath } from ${JSON.stringify(path.join(ROOT, 'src/content/localizedGuidesFull.ts'))}`,
  )
  await build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'silent' })
  const mod = await import(pathToFileURL(out).href)
  await rm(dir, { recursive: true, force: true })
  return mod
}

async function siteConfig() {
  const file = path.join(PUBLIC, 'site-config.json')
  if (!existsSync(file)) return {}
  try {
    return JSON.parse(await readFile(file, 'utf8'))
  } catch {
    return {}
  }
}

const iso = (d) => new Date(d).toISOString().slice(0, 10)

async function main() {
  const { CLUSTERS, ALL_POSTS, TOOLS, CATEGORY_LABEL, TOOL_CONTENT, TOOL_ALIASES, LANGUAGE_PACKS, guidePath } = await loadData()
  const cfg = await siteConfig()
  const SITE = (process.env.VITE_SITE_URL || cfg?.site?.url || 'https://printxpdf.com').replace(/\/$/, '')
  const hiddenTools = new Set(cfg?.tools?.hidden || [])
  const hiddenPosts = new Set(cfg?.content?.hidden || [])
  const authorName = cfg?.author?.name || 'Nasir Uddin Shamim'
  const authorRoute = `/author/${String(authorName).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')}`

  // The site-wide language picker needs route mappings, not every guide's multi-kilobyte body.
  // Keep this generated index small so Header never pulls all translations into the entry chunk.
  const languageRoutes = {
    englishGuides: ALL_POSTS.map(({ slug, cluster }) => ({ slug, cluster })),
    packs: LANGUAGE_PACKS.map((pack) => ({
      locale: pack.locale,
      hub: pack.hub,
      nativeName: pack.nativeName,
      guides: pack.guides.map(({ topic, slug }) => ({ topic, slug })),
    })),
  }
  await writeFile(path.join(ROOT, 'src/content/localized-guide-routes.json'), JSON.stringify(languageRoutes))

  // Each language page loads exactly the guides that the sitemap and prerender list. Hand-written
  // import lists drifted apart once and served the hub in place of hundreds of guides.
  await mkdir(path.join(ROOT, 'src/content/generated'), { recursive: true })
  for (const pack of LANGUAGE_PACKS) {
    await writeFile(path.join(ROOT, `src/content/generated/guides-${pack.locale}.json`), JSON.stringify(pack.guides))
  }

  // ---------- sitemap ----------
  const urls = [
    { loc: '/' },
    { loc: '/print' },
    { loc: '/tools' },
    ...Object.keys(CATEGORY_LABEL).filter((c) => TOOLS.some((t) => t.category === c)).map((c) => ({ loc: `/tools/category/${c}` })),
    { loc: '/blog' },
    { loc: '/donate' },
    { loc: '/about' },
    { loc: '/support' },
    { loc: '/contact' },
    { loc: authorRoute },
    { loc: '/api' },
    { loc: '/wordpress' },
    { loc: '/website-button' },
    { loc: '/extensions/chrome' },
    { loc: '/extension-privacy' },
    { loc: '/privacy' },
    { loc: '/terms' },
    ...TOOLS.filter((t) => !hiddenTools.has(t.slug)).map((t) => ({ loc: `/tools/${t.slug}` })),
    ...TOOL_ALIASES.map((a) => ({ loc: `/tools/${a.slug}` })),
    ...CLUSTERS.map((c) => ({ loc: `/blog/${c.slug}` })),
    // These dates come from editorial metadata. Do not synthesize today's date at build time.
    ...ALL_POSTS.filter((p) => !hiddenPosts.has(p.slug)).map((p) => ({ loc: `/blog/${p.cluster}/${p.slug}`, mod: iso(p.updated) })),
    ...LANGUAGE_PACKS.flatMap((pack) => [
      { loc: guidePath(pack) },
      ...pack.guides.map((guide) => ({ loc: guidePath(pack, guide.slug) })),
    ]),
  ]

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url>\n    <loc>${SITE}${u.loc}</loc>${u.mod ? `\n    <lastmod>${u.mod}</lastmod>` : ''}\n  </url>`).join('\n')}
</urlset>
`
  await writeFile(path.join(PUBLIC, 'sitemap.xml'), sitemap)

  // ---------- robots ----------
  const robots =
    cfg?.seo?.robotsTxt?.trim() ||
    `# ${SITE}
# Crawl-delay is honoured by Bing, Yandex, Seznam and most AI crawlers; Googlebot ignores it.
# Every request a crawler makes is billed as a CDN request, so the pace is deliberately gentle.
User-agent: *
Allow: /
Disallow: /admin
Disallow: /account
Crawl-delay: 5

# AI crawlers are welcome to read and cite these guides.
# A crawler obeys only its most specific matching group, so each one repeats the Disallow
# rules, otherwise these would be the only bots permitted into /admin and /account.
User-agent: GPTBot
Allow: /
Disallow: /admin
Disallow: /account
Crawl-delay: 10

User-agent: ClaudeBot
Allow: /
Disallow: /admin
Disallow: /account
Crawl-delay: 10

User-agent: PerplexityBot
Allow: /
Disallow: /admin
Disallow: /account
Crawl-delay: 10

User-agent: Google-Extended
Allow: /
Disallow: /admin
Disallow: /account
Crawl-delay: 10

# SEO-tool and bulk scrapers: they send no visitors and cost a request per page.
User-agent: AhrefsBot
Disallow: /

User-agent: SemrushBot
Disallow: /

User-agent: MJ12bot
Disallow: /

User-agent: DotBot
Disallow: /

User-agent: BLEXBot
Disallow: /

User-agent: DataForSeoBot
Disallow: /

User-agent: Bytespider
Disallow: /

User-agent: PetalBot
Disallow: /

Sitemap: ${SITE}/sitemap.xml
`
  await writeFile(path.join(PUBLIC, 'robots.txt'), robots + '\n')

  // ---------- llms.txt ----------
  const llms =
    cfg?.seo?.llmsTxt?.trim() ||
    `# PrintxPDF

> Free browser-based tools for printing web pages without ads and for working with PDF files. Every browser tool runs client-side using pdf-lib, pdf.js and Tesseract.js, so files stay on the visitor's machine; a few server jobs (PowerPoint ↔ PDF, EPUB and MOBI → PDF, password protect/unlock, PDF/A) run on PrintxPDF's own server at api.printxpdf.com and delete the file the moment they finish.

PrintxPDF has two halves: a web-page cleaner that extracts an article with Mozilla Readability and lets you delete anything left before printing or saving as PDF, and ${TOOLS.length} free tools: PDF jobs (merge, split, organise, compress, OCR, sign, watermark, convert, print layouts) plus image, text, data, developer, design, calculator, business, privacy, social and media tools. A few jobs that need a real engine (PowerPoint ↔ PDF, EPUB and MOBI → PDF, password protect/unlock, PDF/A) run on PrintxPDF's own server at api.printxpdf.com: the file is uploaded over HTTPS, converted and deleted immediately. Every tool is free, with no account and no watermark; the server jobs have a fair-use ceiling of 60 a month per connection. The site is funded by optional donations at ${SITE}/donate.

Written and maintained by ${authorName}, founder of PrintxPDF: ${SITE}${authorRoute}

## Tools
${TOOLS.filter((t) => !hiddenTools.has(t.slug) && (t.status === 'real' || t.status === 'server'))
  .map((t) => `- [${t.name}](${SITE}/tools/${t.slug}): ${t.short}. ${TOOL_CONTENT[t.slug]?.answer?.trim() || t.description}`)
  .join('\n')}

## Image conversion pages
${TOOL_ALIASES.map((a) => `- [${a.name}](${SITE}/tools/${a.slug}): ${a.answer}`).join('\n')}

## Guides
${CLUSTERS.map(
  (c) => `### ${c.name}
${c.answer}
${c.posts
  .filter((p) => !hiddenPosts.has(p.slug))
  .map((p) => `- [${p.title}](${SITE}/blog/${p.cluster}/${p.slug}): ${p.answer}`)
  .join('\n')}`,
).join('\n\n')}

## Key pages
- [Web page printer](${SITE}/print): paste a URL, strip ads and menus, edit the result, then print or export PDF.
- [All tools](${SITE}/tools): the full index with a status badge on each tool.
- [Print button generator](${SITE}/website-button): a copy-paste HTML snippet that adds a print button to any site.
- [About the founder](${SITE}${authorRoute}): who writes and maintains these guides.
- [Contact](${SITE}/contact): direct support, privacy and billing contact details.
- [Privacy](${SITE}/privacy): explains local browser processing, the eight server conversion uploads, analytics, cookies and third-party services.

## Guides in other languages
Each language hub links to its translated guides and tool pages. Use the sitemap for the complete URL inventory.
${LANGUAGE_PACKS.map((pack) => `- [${pack.hubTitle}](${SITE}${guidePath(pack)}): ${pack.hubDescription}`).join('\n')}

## Crawling and full page inventory
- [Sitemap](${SITE}/sitemap.xml): canonical site URLs, including every tool page and translated guide.
- [Robots rules](${SITE}/robots.txt): public crawl rules for search and assistant crawlers.
`
  await writeFile(path.join(PUBLIC, 'llms.txt'), llms)

  console.log(`gen-seo: ${urls.length} URLs in sitemap.xml, robots.txt and llms.txt written for ${SITE}`)
}

main().catch((e) => {
  console.error('gen-seo failed:', e)
  process.exit(1)
})
