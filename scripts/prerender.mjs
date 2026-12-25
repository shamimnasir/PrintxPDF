// Bakes static HTML for every content route after `vite build`.
//
// The site is a client-rendered SPA. Googlebot executes JavaScript, but most AI crawlers
// (GPTBot, ClaudeBot, PerplexityBot) and every social scraper do not, they would otherwise
// see an empty <div id="root">. This writes a real <title>, meta tags, JSON-LD and the full
// article text into dist/<route>/index.html. React replaces the markup on mount, so users
// get the interactive app and crawlers get the content.

import { build } from 'esbuild'
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const ROOT = path.resolve(import.meta.dirname, '..')
const DIST = path.join(ROOT, 'dist')

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// set from VITE_BASE in main(); GitHub Pages serves the site from /<repo>/
let BASE = ''
// the published design preset: crawlers and first paint should match what the runtime will apply
let DESIGN = 'blocks'
let DESIGN_FONT = null
// the published lamp state, so the served page is already lit the way a first visit will be ('system' ships none)
let THEME = null
let CONFIG_JSON = '{}'
let VERIFY_META = ''
let MANIFEST = {}
let SHELL = ''
// preload links for the self-hosted faces the page sets above the fold (see fontPreloads)
let FONT_PRELOADS = { all: '', home: '' }
const GUIDE_ART_FILES = {
  documents: 'document-guide-cover.jpg', print: 'web-to-print-cover.jpg', conversion: 'file-conversion-cover.jpg',
  scan: 'scan-ocr-cover.jpg', privacy: 'document-privacy-cover.jpg', qr: 'qr-print-cover.jpg',
}
const GUIDE_ART_TOOLS = {
  documents: ['edit-pdf', 'pdf-forms', 'pdf-reader', 'sign-pdf', 'merge-pdf', 'split-pdf', 'organize-pdf', 'rotate-pdf', 'delete-pages', 'extract-pages', 'crop-pdf', 'page-numbers', 'add-watermark', 'compare-pdf', 'repair-pdf'],
  print: ['html-to-pdf'],
  conversion: ['image-converter', 'jpg-to-pdf', 'pdf-to-jpg', 'pdf-to-word', 'word-to-pdf', 'pdf-to-excel', 'excel-to-pdf', 'pdf-to-ppt', 'ppt-to-pdf', 'ebook-converter', 'epub-to-pdf', 'mobi-to-pdf', 'create-zip', 'extract-zip', 'pdf-to-pdfa', 'compress-pdf', 'compress-image', 'pdf-to-markdown', 'pdf-to-text'],
  scan: ['ocr-pdf', 'scan-to-pdf'], privacy: ['redact-pdf', 'protect-pdf', 'unlock-pdf', 'remove-metadata'], qr: ['qr-code'],
}
const GUIDE_ART_CLUSTERS = {
  documents: ['merge', 'split', 'edit', 'sign', 'watermark-page-numbers'],
  print: ['print', 'save-pdf', 'recipes', 'students', 'publishers', 'save-ink', 'extensions'],
  conversion: ['from-pdf', 'to-pdf', 'images', 'files', 'archive', 'slides', 'ebooks', 'compress'],
  scan: ['ocr'], privacy: ['privacy'], qr: ['qr'],
}
const GUIDE_IMAGE_ALT = {
  documents: 'Blank pages, a blue document folder and a pen', print: 'A web page being prepared for clean printing',
  conversion: 'An image and documents being converted into a file', scan: 'A paper document being scanned and inspected',
  privacy: 'A private document protected by a blue padlock', qr: 'A printed QR code being scanned by a phone',
}
const guideImage = (art) => `/images/guides/${GUIDE_ART_FILES[art] || GUIDE_ART_FILES.documents}`
const guideArtForTool = (tool) => Object.entries(GUIDE_ART_TOOLS).find(([, tools]) => tools.includes(tool))?.[0] || 'documents'
const guideArtForCluster = (cluster) => Object.entries(GUIDE_ART_CLUSTERS).find(([, clusters]) => clusters.includes(cluster))?.[0] || 'documents'
const LOCALE_IMAGE_ALT = {
  en: 'Blank pages, a blue document folder and a pen',
  es: 'Hojas en blanco, una carpeta azul y un bolígrafo',
  'pt-BR': 'Folhas em branco, uma pasta azul e uma caneta', hi: 'खाली पन्ने, नीला दस्तावेज़ फ़ोल्डर और एक पेन',
  ar: 'أوراق فارغة ومجلد أزرق وقلم', bn: 'সাদা কাগজ, নীল ডকুমेंट ফোল্ডার ও একটি কলম', vi: 'Giấy trắng, bìa hồ sơ xanh và một cây bút', 'zh-CN': '空白纸张、蓝色文件夹和一支笔',
}

// Which lazy route module renders a path (mirrors the routes in src/App.tsx). Its chunk and
// the chunks it imports are preloaded from the page head, so the route hydrates as soon as
// the main bundle runs instead of after a second round trip.
const ROUTE_MODULES = [
  [/^\/$/, 'src/pages/Home.tsx'],
  [/^\/print$/, 'src/features/webclip/WebClipPage.tsx'],
  [/^\/tools(\/category\/[^/]+)?$/, 'src/pages/ToolsIndex.tsx'],
  [/^\/tools\//, 'src/features/pdf/ToolPage.tsx'],
  [/^\/extensions/, 'src/pages/Extensions.tsx'],
  [/^\/extension-privacy$/, 'src/pages/ExtensionPrivacy.tsx'],
  [/^\/wordpress$/, 'src/pages/WordPress.tsx'],
  [/^\/website-button$/, 'src/pages/WebsiteButton.tsx'],
  [/^\/api$/, 'src/pages/Api.tsx'],
  [/^\/donate$/, 'src/pages/Donate.tsx'],
  [/^\/blog$/, 'src/pages/Blog.tsx'],
  [/^\/es\/guias(?:\/[^/]+)?$/, 'src/pages/localized/es.tsx'],
  [/^\/pt-br\/guias(?:\/[^/]+)?$/, 'src/pages/localized/pt-BR.tsx'],
  [/^\/hi\/guides(?:\/[^/]+)?$/, 'src/pages/localized/hi.tsx'],
  [/^\/ar\/adella(?:\/[^/]+)?$/, 'src/pages/localized/ar.tsx'],
  [/^\/bn\/guides(?:\/[^/]+)?$/, 'src/pages/localized/bn.tsx'],
  [/^\/vi\/guides(?:\/[^/]+)?$/, 'src/pages/localized/vi.tsx'],
  [/^\/zh-cn\/guides(?:\/[^/]+)?$/, 'src/pages/localized/zh-CN.tsx'],
  [/^\/blog\/[^/]+$/, 'src/pages/ClusterPage.tsx'],
  [/^\/blog\/[^/]+\/[^/]+$/, 'src/pages/PostPage.tsx'],
  [/^\/author\//, 'src/pages/AuthorPage.tsx'],
  [/^\/about$/, 'src/pages/About.tsx'],
  [/^\/(privacy|terms)$/, 'src/pages/Legal.tsx'],
  [/^\/contact$/, 'src/pages/Contact.tsx'],
  [/^\/(signin|signup)$/, 'src/features/account/SignIn.tsx'],
  [/^\/account/, 'src/features/account/Account.tsx'],
]
function preloadLinks(route) {
  const mod = ROUTE_MODULES.find(([re]) => re.test(route))?.[1]
  if (!mod) return ''
  // a page that is also imported statically elsewhere (PostPage exports Rich) is a plain chunk keyed by its output name
  const name = mod.split('/').pop().replace(/\.tsx?$/, '')
  const key = MANIFEST[mod] ? mod : Object.keys(MANIFEST).find((k) => MANIFEST[k].name === name)
  if (!key) throw new Error(`prerender: ${mod} is not in dist/.vite/manifest.json, the route map in ROUTE_MODULES is stale`)
  const files = new Set()
  const walk = (k) => {
    const e = MANIFEST[k]
    if (!e || files.has(e.file)) return
    files.add(e.file)
    ;(e.imports || []).forEach(walk)
  }
  walk(key)
  return [...files]
    .filter((f) => !SHELL.includes(f)) // the entry chunk and its imports are already in the shell
    .map((f) => `<link rel="modulepreload" href="${href(`/${f}`)}">`)
    .join('\n    ')
}
const href = (p) => (p.startsWith('/') ? `${BASE}${p}` : p)

/** Markdown stripped to plain text. Structured data is rendered verbatim by Google,
 *  so bracket-paren link syntax must never reach it. */
const plain = (x = '') =>
  String(x)
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')

const slugify = (s) =>
  String(s)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

async function loadData() {
  const dir = await mkdtemp(path.join(tmpdir(), 'pxp-pre-'))
  const entry = path.join(dir, 'entry.mjs')
  const out = path.join(dir, 'bundle.mjs')
  await writeFile(
    entry,
    `export { CLUSTERS, ALL_POSTS } from ${JSON.stringify(path.join(ROOT, 'src/content/index.ts'))}
     export { TOOLS, CATEGORY_LABEL, CATEGORY_BLURB, categoryDescription } from ${JSON.stringify(path.join(ROOT, 'src/features/pdf/toolsMeta.ts'))}
     export { TOOL_CONTENT } from ${JSON.stringify(path.join(ROOT, 'src/content/tools/index.ts'))}
     export { TOOL_ALIASES } from ${JSON.stringify(path.join(ROOT, 'src/content/toolAliases.ts'))}
     export { LANGUAGE_PACKS, guidePath } from ${JSON.stringify(path.join(ROOT, 'src/content/localizedGuidesFull.ts'))}
     export { guideAlternates, hubAlternates } from ${JSON.stringify(path.join(ROOT, 'src/content/localizedGuides.ts'))}
     export { toolAliasContent } from ${JSON.stringify(path.join(ROOT, 'src/content/toolAliasContent.ts'))}
     export { fontHref, isDesignId } from ${JSON.stringify(path.join(ROOT, 'src/design/presets.ts'))}`,
  )
  await build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'silent' })
  const mod = await import(pathToFileURL(out).href)
  await rm(dir, { recursive: true, force: true })
  return mod
}

function pageHtml(shell, { route, title, description, canonical, keywords, schema, bodyHtml, published, updated, noindex, lang = 'en', dir = 'ltr', alternates = [], image, imageAlt }) {
  const head = [
    preloadLinks(route),
    VERIFY_META,
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}">`,
    canonical ? `<link rel="canonical" href="${esc(canonical)}">` : '',
    ...alternates.map((a) => `<link rel="alternate" hreflang="${esc(a.lang)}" href="${esc(a.url)}">`),
    keywords?.length ? `<meta name="keywords" content="${esc(keywords.join(', '))}">` : '',
    `<meta name="robots" content="${noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large, max-snippet:-1'}">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(description)}">`,
    `<meta property="og:url" content="${esc(canonical)}">`,
    `<meta property="og:type" content="${published ? 'article' : 'website'}">`,
    `<meta property="og:site_name" content="PrintxPDF">`,
    image ? `<meta property="og:image" content="${esc(image)}">` : '',
    image ? `<meta property="og:image:alt" content="${esc(imageAlt || GUIDE_IMAGE_ALT.documents)}">` : '',
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${esc(title)}">`,
    `<meta name="twitter:description" content="${esc(description)}">`,
    image ? `<meta name="twitter:image" content="${esc(image)}">` : '',
    published ? `<meta property="article:published_time" content="${esc(published)}">` : '',
    updated ? `<meta property="article:modified_time" content="${esc(updated)}">` : '',
    ...(schema || []).map((s) => `<script type="application/ld+json">${JSON.stringify(s)}</script>`),
  ]
    .filter(Boolean)
    .join('\n    ')

  if (!shell.includes('<div id="root"></div>')) {
    throw new Error('prerender: could not find <div id="root"></div> in dist/index.html, the shell changed, so no content would be baked in.')
  }
  if (!shell.includes('</head>')) throw new Error('prerender: no </head> in dist/index.html')
  const fontPreload = FONT_PRELOADS.all + (route === '/' ? FONT_PRELOADS.home : '')
  const fontLink = fontPreload + (DESIGN_FONT ? `<link id="pxp-design-font" rel="stylesheet" href="${esc(DESIGN_FONT)}">\n    ` : '')
  // the published config, inline, so the first client render matches this HTML (src/admin/config.ts reads it)
  const configScript = `<script id="pxp-config" type="application/json">${CONFIG_JSON.replace(/</g, '\\u003c')}</script>\n    `
  return shell
    .replace(/<html([^>]*)>/, (_m, attrs) => `<html${attrs.replace(/\s*data-design="[^"]*"/, '').replace(/\s*data-theme="[^"]*"/, '').replace(/\s*lang="[^"]*"/, '').replace(/\s*dir="[^"]*"/, '')} lang="${esc(lang)}"${dir === 'rtl' ? ' dir="rtl"' : ''} data-design="${DESIGN}"${THEME ? ` data-theme="${THEME}"` : ''}>`)
    .replace(/<title>[\s\S]*?<\/title>/, '')
    .replace(/<meta name="description"[^>]*>/, '')
    // function replacers: a "$&" or "$'" in page text must not be read as a replacement pattern
    .replace('</head>', () => `  ${fontLink}${configScript}${head}\n  </head>`)
    .replace('<div id="root"></div>', () => `<div id="root">${bodyHtml}</div>`)
}

// The table design sets its headings in Fraunces and its text in Inter Tight, both bundled from
// @fontsource. Vite hashes the file names, so index.html cannot name them; they are found in
// dist/assets here. Only the latin subsets are preloaded, and the italic only on the home page,
// whose headline is the one place it shows above the fold.
async function fontPreloads() {
  if (DESIGN !== 'table') return { all: '', home: '' }
  const files = await readdir(path.join(DIST, 'assets'))
  const link = (re) => {
    const f = files.find((name) => re.test(name))
    return f ? `<link rel="preload" href="${BASE}/assets/${f}" as="font" type="font/woff2" crossorigin>\n    ` : ''
  }
  return {
    all: link(/^fraunces-latin-wght-normal-[\w-]+\.woff2$/) + link(/^inter-tight-latin-wght-normal-[\w-]+\.woff2$/),
    home: link(/^fraunces-latin-wght-italic-[\w-]+\.woff2$/),
  }
}

async function writeRoute(route, html) {
  const dir = path.join(DIST, route.replace(/^\//, ''))
  await mkdir(dir, { recursive: true })
  await writeFile(path.join(dir, 'index.html'), html)
}

async function main() {
  const { CLUSTERS, ALL_POSTS, TOOLS, CATEGORY_LABEL, CATEGORY_BLURB, categoryDescription, TOOL_CONTENT, TOOL_ALIASES, toolAliasContent, LANGUAGE_PACKS, guidePath, guideAlternates, hubAlternates, fontHref, isDesignId } = await loadData()
  let cfg = {}
  try {
    cfg = JSON.parse(await readFile(path.join(ROOT, 'public/site-config.json'), 'utf8'))
  } catch {
    /* defaults */
  }
  const SITE = (process.env.VITE_SITE_URL || cfg?.site?.url || 'https://printxpdf.com').replace(/\/$/, '')
  BASE = (process.env.VITE_BASE || '/').replace(/\/$/, '')
  DESIGN = isDesignId(cfg?.theme?.design) ? cfg.theme.design : 'blocks'
  DESIGN_FONT = fontHref(DESIGN)
  THEME = ['dark', 'light'].includes(cfg?.theme?.defaultMode) ? cfg.theme.defaultMode : null
  const hiddenTools = new Set(cfg?.tools?.hidden || [])
  const hiddenPosts = new Set(cfg?.content?.hidden || [])
  const noindexAll = !!cfg?.seo?.noindexAll
  const shell = await readFile(path.join(DIST, 'index.html'), 'utf8')
  // real tool screenshots (scripts/audit-tools.mjs) double as the HowTo schema image
  const SCREENS = JSON.parse(await readFile(path.join(ROOT, 'src/content/tools/screens.json'), 'utf8').catch(() => '{}'))
  SHELL = shell
  FONT_PRELOADS = await fontPreloads()
  MANIFEST = JSON.parse(await readFile(path.join(DIST, '.vite/manifest.json'), 'utf8'))
  CONFIG_JSON = JSON.stringify(cfg)
  // site-verification metas are read from the raw HTML by the crawler, so they are baked in here
  VERIFY_META = [
    cfg?.seo?.googleVerification && `<meta name="google-site-verification" content="${esc(cfg.seo.googleVerification)}">`,
    cfg?.seo?.bingVerification && `<meta name="msvalidate.01" content="${esc(cfg.seo.bingVerification)}">`,
  ]
    .filter(Boolean)
    .join('\n    ')
  // the app rendered to HTML (vite build --ssr), so every page ships its real markup and React hydrates it
  const { render } = await import(pathToFileURL(path.join(ROOT, 'dist-ssr/entry-server.js')).href)
  const ssr = async (route) => {
    const html = await render(route, cfg)
    if (html.includes('$RC') || html.includes('<div hidden id="S:')) throw new Error(`prerender: ${route} rendered with streaming instructions instead of inline HTML`)
    return html
  }
  const publisher = { '@type': 'Organization', name: 'PrintxPDF', url: SITE, logo: { '@type': 'ImageObject', url: `${SITE}/favicon.svg` } }
  // the founder is credited on every guide; the runtime reads the same block from site-config.json
  const author = { name: 'Nasir Uddin Shamim', title: 'Founder, PrintxPDF', bio: '', photo: '', links: {}, ...(cfg?.author || {}) }
  const authorRoute = `/author/${slugify(author.name)}`
  const person = {
    '@type': 'Person',
    '@id': `${SITE}${authorRoute}#person`,
    name: author.name,
    jobTitle: author.title,
    url: `${SITE}${authorRoute}`,
    ...(author.photo ? { image: author.photo } : {}),
    ...(author.bio ? { description: author.bio } : {}),
    sameAs: Object.values(author.links || {}).filter(Boolean),
    worksFor: publisher,
  }
  const org = { ...publisher, founder: person }
  const crumbs = (trail) => ({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, item: `${SITE}${t.path}` })),
  })

  let count = 0

  // ---------- posts ----------
  for (const p of ALL_POSTS.filter((x) => !hiddenPosts.has(x.slug))) {
    const cluster = CLUSTERS.find((c) => c.slug === p.cluster)
    const route = `/blog/${p.cluster}/${p.slug}`
    const stepBlocks = p.body.flatMap((b, i) => (b.t === 'steps' ? [{ block: b, index: i }] : []))
    const allSteps = stepBlocks.flatMap(({ block }) => block.items)
    const stepAnchors = stepBlocks.flatMap(({ block, index }) => block.items.map((_, i) => `step-${index}-${i + 1}`))
    const schema = [
      crumbs([
        { name: 'Home', path: '/' },
        { name: 'Guides', path: '/blog' },
        { name: cluster?.name || p.cluster, path: `/blog/${p.cluster}` },
        { name: p.title, path: route },
      ]),
      {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: p.title,
        description: p.metaDescription,
        image: `${SITE}${guideImage(guideArtForCluster(p.cluster))}`,
        abstract: plain(p.answer),
        mainEntityOfPage: { '@type': 'WebPage', '@id': `${SITE}${route}` },
        datePublished: p.published,
        dateModified: p.updated,
        author: person,
        publisher: org,
        keywords: [p.primaryKeyword, ...p.secondaryKeywords, ...p.entities].join(', '),
        timeRequired: `PT${p.readMinutes}M`,
        inLanguage: 'en',
        isAccessibleForFree: true,
        speakable: { '@type': 'SpeakableSpecification', cssSelector: ['.post-answer', 'h1'] },
      },
      p.faqs?.length && {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: p.faqs.map((f) => ({ '@type': 'Question', name: plain(f.q), acceptedAnswer: { '@type': 'Answer', text: plain(f.a) } })),
      },
      allSteps.length && {
        '@context': 'https://schema.org',
        '@type': 'HowTo',
        name: p.title,
        description: p.metaDescription,
        image: `${SITE}${guideImage(guideArtForCluster(p.cluster))}`,
        totalTime: 'PT3M',
        estimatedCost: { '@type': 'MonetaryAmount', currency: 'USD', value: '0' },
        step: allSteps.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: plain(s.h), text: plain(s.x), url: `${SITE}${route}#${stepAnchors[i]}` })),
      },
    ].filter(Boolean)

    const bodyHtml = await ssr(route)

    await writeRoute(
      route,
      pageHtml(shell, { route, noindex: noindexAll, title: p.metaTitle, description: p.metaDescription, canonical: `${SITE}${route}`, keywords: [p.primaryKeyword, ...p.secondaryKeywords], schema, bodyHtml, published: p.published, updated: p.updated, alternates: guideAlternates(p.slug, SITE, LANGUAGE_PACKS), image: `${SITE}${guideImage(guideArtForCluster(p.cluster))}`, imageAlt: GUIDE_IMAGE_ALT[guideArtForCluster(p.cluster)] }),
    )
    count++
  }

  // ---------- localized guide pilot ----------
  // Each locale has its own static HTML, canonical URL and reciprocal hreflang set.
  for (const pack of LANGUAGE_PACKS) {
    const hubRoute = guidePath(pack)
    const hubAlternatesForSite = hubAlternates(SITE)
    const hubBody = await ssr(hubRoute)
    const hubSchema = [
      crumbs([{ name: pack.homeLabel, path: '/' }, { name: pack.hubTitle, path: hubRoute }]),
      { '@context': 'https://schema.org', '@type': 'CollectionPage', name: pack.hubTitle, description: pack.hubDescription, url: `${SITE}${hubRoute}`, inLanguage: pack.locale, hasPart: pack.guides.map((g) => ({ '@type': 'Article', headline: g.title, url: `${SITE}${guidePath(pack, g.slug)}` })) },
    ]
    await writeRoute(hubRoute, pageHtml(shell, { route: hubRoute, noindex: noindexAll, title: pack.hubTitle, description: pack.hubDescription, canonical: `${SITE}${hubRoute}`, schema: hubSchema, bodyHtml: hubBody, lang: pack.locale, dir: pack.dir, alternates: hubAlternatesForSite, image: `${SITE}${guideImage('documents')}`, imageAlt: LOCALE_IMAGE_ALT[pack.locale] }))
    count++

    for (const guide of pack.guides) {
      const route = guidePath(pack, guide.slug)
      const alternates = guideAlternates(guide.topic, SITE, LANGUAGE_PACKS)
      const bodyHtml = await ssr(route)
      const schema = [
        crumbs([{ name: pack.homeLabel, path: '/' }, { name: pack.hubTitle, path: hubRoute }, { name: guide.title, path: route }]),
        { '@context': 'https://schema.org', '@type': 'Article', headline: guide.title, description: guide.metaDescription, image: `${SITE}${guideImage(guideArtForTool(guide.tool))}`, abstract: guide.answer, mainEntityOfPage: { '@type': 'WebPage', '@id': `${SITE}${route}` }, datePublished: guide.published, dateModified: guide.updated, author: person, publisher: org, keywords: [guide.keyword, ...guide.secondaryKeywords].join(', '), inLanguage: pack.locale, isAccessibleForFree: true },
        { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: guide.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
      ]
      await writeRoute(route, pageHtml(shell, { route, noindex: noindexAll, title: guide.metaTitle, description: guide.metaDescription, canonical: `${SITE}${route}`, keywords: [guide.keyword, ...guide.secondaryKeywords], schema, bodyHtml, published: guide.published, updated: guide.updated, lang: pack.locale, dir: pack.dir, alternates, image: `${SITE}${guideImage(guideArtForTool(guide.tool))}`, imageAlt: GUIDE_IMAGE_ALT[guideArtForTool(guide.tool)] }))
      count++
    }
  }

  // ---------- cluster pillars ----------
  for (const c of CLUSTERS) {
    const route = `/blog/${c.slug}`
    const schema = [
      crumbs([
        { name: 'Home', path: '/' },
        { name: 'Guides', path: '/blog' },
        { name: c.name, path: route },
      ]),
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: c.title,
        description: c.metaDescription,
        image: `${SITE}${guideImage(guideArtForCluster(c.slug))}`,
        url: `${SITE}${route}`,
        about: c.entities.map((e) => ({ '@type': 'Thing', name: e })),
        hasPart: c.posts.map((p) => ({ '@type': 'Article', headline: p.title, url: `${SITE}/blog/${c.slug}/${p.slug}` })),
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: c.posts.map((p) => ({ '@type': 'Question', name: plain(p.title), acceptedAnswer: { '@type': 'Answer', text: plain(p.answer) } })),
      },
    ]
    const bodyHtml = await ssr(route)
    await writeRoute(route, pageHtml(shell, { route, noindex: noindexAll, title: c.metaTitle, description: c.metaDescription, canonical: `${SITE}${route}`, keywords: [c.primaryKeyword, ...c.entities], schema, bodyHtml, image: `${SITE}${guideImage(guideArtForCluster(c.slug))}`, imageAlt: GUIDE_IMAGE_ALT[guideArtForCluster(c.slug)] }))
    count++
  }

  // ---------- blog hub ----------
  {
    const route = '/blog'
    const bodyHtml = await ssr(route)
    await writeRoute(
      route,
      pageHtml(shell, { route,
        noindex: noindexAll,
        title: 'Printing & PDF Guides | PrintxPDF Blog',
        description: `${ALL_POSTS.length} free guides on printing web pages without ads, merging and compressing PDFs, e-signatures, OCR and more.`,
        canonical: `${SITE}${route}`,
        alternates: hubAlternates(SITE),
        schema: [
          crumbs([
            { name: 'Home', path: '/' },
            { name: 'Guides', path: '/blog' },
          ]),
          { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'PrintxPDF guides', url: `${SITE}/blog`, image: `${SITE}${guideImage('documents')}`, hasPart: CLUSTERS.map((c) => ({ '@type': 'WebPage', name: c.title, url: `${SITE}/blog/${c.slug}` })) },
        ],
        image: `${SITE}${guideImage('documents')}`,
        bodyHtml,
      }),
    )
    count++
  }

  // ---------- tools ----------
  for (const t of TOOLS.filter((x) => !hiddenTools.has(x.slug))) {
    const route = `/tools/${t.slug}`
    const guides = ALL_POSTS.filter((p) => p.relatedTools?.includes(t.slug)).slice(0, 5)
    const tc = TOOL_CONTENT[t.slug]
    const c = tc && tc.answer.trim() ? tc : null
    const contentSchema = c
      ? [
          { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: c.faqs.map((f) => ({ '@type': 'Question', name: plain(f.q), acceptedAnswer: { '@type': 'Answer', text: plain(f.a) } })) },
          { '@context': 'https://schema.org', '@type': 'HowTo', name: c.howHeading || `How to use ${t.name}`, description: plain(c.answer), ...(SCREENS[t.slug] ? { image: `${SITE}/screens/tools/${t.slug}.jpg` } : {}), totalTime: 'PT2M', estimatedCost: { '@type': 'MonetaryAmount', currency: 'USD', value: '0' }, tool: [{ '@type': 'HowToTool', name: 'A web browser' }], step: c.how.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: plain(s.h), text: plain(s.x), url: `${SITE}${route}#how-step-${i + 1}` })) },
        ]
      : []
    const schema = [
      crumbs([
        { name: 'Home', path: '/' },
        { name: 'Tools', path: '/tools' },
        { name: t.name, path: route },
      ]),
      {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: t.name,
        description: t.description,
        url: `${SITE}${route}`,
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'Any (web browser)',
        browserRequirements: 'Requires JavaScript',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        publisher,
      },
      ...contentSchema,
      !c && guides.length && {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: guides.map((g) => ({ '@type': 'Question', name: plain(g.title), acceptedAnswer: { '@type': 'Answer', text: plain(g.answer) } })),
      },
    ].filter(Boolean)
    const bodyHtml = await ssr(route)
    await writeRoute(route, pageHtml(shell, { route, noindex: noindexAll, title: c?.metaTitle || `${t.name} | ${t.status === 'server' ? 'Free Online Converter' : 'Free, In Your Browser'}`, description: c?.metaDescription || `${t.description} ${t.status === 'server' ? 'Free for 5 files a month.' : 'No upload, no sign-up.'}`.slice(0, 158), canonical: `${SITE}${route}`, keywords: [t.name.toLowerCase(), `${t.name.toLowerCase()} free`, `${t.name.toLowerCase()} online`], schema, bodyHtml }))
    count++
  }

  // ---------- format-specific image conversion landing pages ----------
  for (const a of TOOL_ALIASES) {
    const base = TOOLS.find((t) => t.slug === a.baseSlug)
    if (!base || hiddenTools.has(base.slug)) continue
    const route = `/tools/${a.slug}`
    const c = toolAliasContent(a)
    const schema = [
      crumbs([
        { name: 'Home', path: '/' },
        { name: 'Tools', path: '/tools' },
        { name: a.name, path: route },
      ]),
      {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: a.name,
        description: a.metaDescription,
        url: `${SITE}${route}`,
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'Any (web browser)',
        browserRequirements: 'Requires JavaScript',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        publisher,
      },
      { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: c.faqs.map((f) => ({ '@type': 'Question', name: plain(f.q), acceptedAnswer: { '@type': 'Answer', text: plain(f.a) } })) },
      { '@context': 'https://schema.org', '@type': 'HowTo', name: c.howHeading, description: plain(c.answer), ...(SCREENS[base.slug] ? { image: `${SITE}/screens/tools/${base.slug}.jpg` } : {}), totalTime: 'PT2M', estimatedCost: { '@type': 'MonetaryAmount', currency: 'USD', value: '0' }, tool: [{ '@type': 'HowToTool', name: 'A web browser' }], step: c.how.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: plain(s.h), text: plain(s.x), url: `${SITE}${route}#how-step-${i + 1}` })) },
    ]
    const bodyHtml = await ssr(route)
    await writeRoute(route, pageHtml(shell, { route, noindex: noindexAll, title: a.metaTitle, description: a.metaDescription, canonical: `${SITE}${route}`, keywords: a.keywords, schema, bodyHtml }))
    count++
  }

  // ---------- tools index ----------
  {
    const route = '/tools'
    const bodyHtml = await ssr(route)
    await writeRoute(
      route,
      pageHtml(shell, { route,
        noindex: noindexAll,
        title: `All ${TOOLS.length} Free Online Tools: PDF, Image, Text and More`,
        description: `${TOOLS.length} free tools for PDFs, images, text, data, code and everyday jobs. ${TOOLS.filter((t) => t.status !== 'server').length} run entirely in your browser; every server tool is labelled.`,
        canonical: `${SITE}${route}`,
        schema: [
          crumbs([
            { name: 'Home', path: '/' },
            { name: 'Tools', path: '/tools' },
          ]),
          { '@context': 'https://schema.org', '@type': 'ItemList', numberOfItems: TOOLS.length, itemListElement: TOOLS.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, url: `${SITE}/tools/${t.slug}` })) },
        ],
        bodyHtml,
      }),
    )
    count++
  }

  // ---------- tool category pages ----------
  for (const [cat, label] of Object.entries(CATEGORY_LABEL)) {
    const list = TOOLS.filter((t) => t.category === cat)
    if (!list.length) continue
    const route = `/tools/category/${cat}`
    const bodyHtml = await ssr(route)
    await writeRoute(
      route,
      pageHtml(shell, { route,
        noindex: noindexAll,
        title: `${label} Tools: ${list.length} Free Online Tools | PrintxPDF`,
        description: categoryDescription(cat, list.length),
        canonical: `${SITE}${route}`,
        schema: [
          crumbs([
            { name: 'Home', path: '/' },
            { name: 'Tools', path: '/tools' },
            { name: label, path: route },
          ]),
          { '@context': 'https://schema.org', '@type': 'ItemList', numberOfItems: list.length, itemListElement: list.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, url: `${SITE}/tools/${t.slug}` })) },
        ],
        bodyHtml,
      }),
    )
    count++
  }

  // ---------- marketing + legal routes ----------
  // The page markup comes from the app itself; only the head (title, description, schema) lives here.
  const STATIC_PAGES = [
    {
      route: '/',
      title: `${cfg?.site?.name || 'PrintxPDF'}, Print Only What Matters. Fix Any PDF.`,
      description: cfg?.site?.description || 'Turn any web page into a clean printout or PDF, then merge, sign, shrink, protect or convert any PDF free. Most tools run in your browser; server tools are labelled. No account.',
      h1: 'Drop anything on the table. Keep only what matters.',
      schema: [
        { '@context': 'https://schema.org', '@type': 'WebSite', name: cfg?.site?.name || 'PrintxPDF', url: SITE, description: cfg?.site?.description || '', publisher: org },
        { '@context': 'https://schema.org', '@type': 'WebApplication', name: cfg?.site?.name || 'PrintxPDF', url: SITE, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any (web browser)', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, publisher },
      ],
    },
    {
      route: '/print',
      title: 'Print Any Web Page as Just the Article',
      description: 'Paste a link and get a clean, printable version of any web page. Ads, menus and comments removed. Print it, save it as a PDF or email it. Free, nothing uploaded.',
      h1: 'Paste a link. Print just the article.',
    },
    {
      route: '/donate',
      title: 'Donate | Keep PrintxPDF Free for Everyone',
      description: 'Every PrintxPDF tool is free, with no account, no watermark and no plan to buy. A one-off donation keeps every tool free and pays for new ones.',
      h1: 'Every tool is free. Help keep it that way.',
    },
    {
      route: '/about',
      title: 'About PrintxPDF | Documents You Control',
      description: `PrintxPDF is a print and PDF toolkit founded by ${author.name}. Browser tools keep files on your computer, and server jobs delete them right after.`,
      h1: 'Your documents. Your computer. Your call.',
      schema: [{ '@context': 'https://schema.org', ...org }],
    },
    {
      route: authorRoute,
      title: `${author.name} | ${author.title}`,
      description: (author.bio || `${author.name} is the founder of PrintxPDF and writes its guides on printing web pages cleanly and working with PDF files.`).slice(0, 158),
      h1: author.name,
      schema: [{ '@context': 'https://schema.org', '@type': 'ProfilePage', url: `${SITE}${authorRoute}`, mainEntity: { ...person, knowsAbout: CLUSTERS.map((c) => c.name) } }],
    },
    {
      route: '/support',
      title: 'Support | PrintxPDF Help and Contact',
      description:
        'Get help with PrintxPDF: fixes for the most common problems with the PDF tools, the web page cleaner, server conversions, your account and billing.',
      h1: 'Something not working? Tell us and we will fix it.',
    },
    {
      route: '/contact',
      title: 'Contact PrintxPDF Support',
      description: 'Contact the PrintxPDF team for product questions, accessibility issues, privacy requests, technical support, or billing help. Email support directly.',
      h1: 'Talk to a person.',
    },
    {
      route: '/api',
      title: 'PDF Conversion API | PowerPoint, EPUB and MOBI to PDF',
      description: 'A simple web API for developers: send a PowerPoint, EPUB or MOBI file and get a PDF back, or turn a PDF into PowerPoint. 5 free a month; the API plan has 5,000.',
      h1: 'Convert files from your own software.',
    },
    {
      route: '/wordpress',
      title: 'WordPress Print & PDF Button Plugin',
      description: 'Install the free PrintxPDF plugin from WordPress.org. Add Print, Save as PDF and Email buttons to posts and pages, with no plugin account or API key.',
      h1: 'A print button your readers will actually use.',
    },
    {
      route: '/website-button',
      title: 'Print Button Generator for Any Website',
      description: 'Make a print and PDF button for your website in seconds. Copy one small piece of code and paste it into WordPress, Squarespace, Wix, Shopify or any other site.',
      h1: 'A print button for any site.',
    },
    {
      route: '/privacy',
      title: 'Privacy and Cookie Policy | PrintxPDF',
      description: 'Learn what PrintxPDF collects, how Google Analytics and cookies work, when files are processed locally or by our server, and how to contact us about privacy.',
      h1: 'Privacy and cookies.',
    },
    {
      route: '/terms',
      title: 'Terms of Use',
      description: 'Terms for using PrintxPDF: free browser tools, a monthly allowance of server conversions, and Pro and API plans billed by Stripe with a 14-day refund.',
      h1: 'Terms, briefly.',
    },
    {
      route: '/extensions/chrome',
      title: 'PrintxPDF for Chrome | Print Any Page Clean',
      description: 'A free Chrome extension that opens the page you are on in the PrintxPDF cleaner: ads, menus and comments removed, ready to print or save as a PDF.',
      h1: 'Turn any page into a clean PDF',
    },
    { route: '/signin', title: 'Log in | PrintxPDF', description: 'Log in to PrintxPDF to keep your saved pages, signatures and settings on this device. No password is needed and nothing is sent to us.', h1: 'Log in', noindex: true },
    { route: '/signup', title: 'Sign up | PrintxPDF', description: 'Create a free PrintxPDF account. No password: your saved pages, signatures and settings stay on this device.', h1: 'Sign up', noindex: true },
    { route: '/account', title: 'Your account | PrintxPDF', description: 'Your PrintxPDF account: your plan, monthly usage, saved documents, signatures and settings, all kept in this browser and never sent anywhere.', h1: 'Account', noindex: true },
    {
      route: '/extension-privacy',
      title: 'Chrome Extension Privacy Policy',
      description: 'The PrintxPDF Chrome extension collects nothing and sends nothing. It reads the address of the tab you click on and stores one preference on your machine.',
      h1: 'It collects nothing. It sends nothing.',
    },
  ]

  for (const pg of STATIC_PAGES) {
    const route = pg.route
    const bodyHtml = await ssr(route)
    const schema = [
      crumbs(pg.route === '/' ? [{ name: 'Home', path: '/' }] : [{ name: 'Home', path: '/' }, { name: pg.h1, path: pg.route }]),
      ...(pg.schema || []),
    ]
    const html = pageHtml(shell, { route, noindex: noindexAll || !!pg.noindex, title: pg.title, description: pg.description, canonical: pg.noindex ? '' : `${SITE}${pg.route}`, schema, bodyHtml })
    if (pg.route === '/') await writeFile(path.join(DIST, 'index.html'), html)
    else await writeRoute(pg.route, html)
    count++
  }

  // ---------- SPA shell ----------
  // Routes with no prerendered file (/account/billing, /admin/*, unknown URLs) fall back to this.
  // It must never carry another page's content: serving the home page here once flashed the
  // hero before React swapped in the real route. /account renders as header, a loading badge
  // and footer, which is the right first paint for any of those routes.
  const shellHtml = pageHtml(shell, {
    route: '/account',
    noindex: true,
    title: `${cfg?.site?.name || 'PrintxPDF'}, ${cfg?.site?.tagline || 'Print web pages clean. Master your PDFs.'}`,
    description: cfg?.site?.description || '',
    canonical: '',
    bodyHtml: await ssr('/account'),
  })
  await writeFile(path.join(DIST, 'app.html'), shellHtml)
  await writeFile(path.join(DIST, '404.html'), shellHtml)

  console.log(`prerender: ${count} static pages written into dist/ (plus app.html and 404.html shells)`)

}

main().catch((e) => {
  console.error('prerender failed:', e)
  process.exit(1)
})
