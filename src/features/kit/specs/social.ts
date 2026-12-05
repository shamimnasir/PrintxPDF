import { KitError, bool, num, str, type KitSpec } from '../types'
import { against, graphemes, slugify, xLength } from './text'

// ---------------------------------------------------------------- pure helpers (unit-tested)

const fmt = (n: number) => n.toLocaleString('en-US')

export const PLATFORM_LIMITS: { label: string; limit: number; x?: boolean }[] = [
  { label: 'X post', limit: 280, x: true },
  { label: 'Threads post', limit: 500 },
  { label: 'Instagram caption', limit: 2200 },
  { label: 'LinkedIn post', limit: 3000 },
  { label: 'Facebook post', limit: 63206 },
  { label: 'TikTok caption', limit: 4000 },
  { label: 'YouTube title', limit: 100 },
  { label: 'YouTube description', limit: 5000 },
  { label: 'Meta description', limit: 160 },
]

/** Count per platform: X weighs links and wide characters, the rest count what you see. */
export function platformCounts(text: string) {
  const seen = graphemes(text).length
  const xl = xLength(text)
  return PLATFORM_LIMITS.map((p) => ({ ...p, used: p.x ? xl : seen }))
}

/** The invisible character Instagram does not strip: Braille Pattern Blank. */
export const BLANK = '⠀'

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Keeps empty lines in an Instagram caption by putting an invisible character on each one. */
export function instagramBreaks(text: string, filler = BLANK) {
  return text
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((l) => l.replace(/[ \t ]+$/, ''))
    .map((l) => (l.trim() ? l : filler))
    .join('\n')
    .replace(new RegExp(`^(?:${esc(filler)}\\n)+|(?:\\n${esc(filler)})+$`, 'g'), '')
}

export type NumberStyle = 'end-slash' | 'end-paren' | 'start-slash' | 'start-dot' | 'thread' | 'none'

export function numberLabel(style: NumberStyle, i: number, total: number) {
  switch (style) {
    case 'end-slash':
      return { pre: '', post: ` ${i}/${total}` }
    case 'end-paren':
      return { pre: '', post: ` (${i}/${total})` }
    case 'start-slash':
      return { pre: `${i}/${total} `, post: '' }
    case 'start-dot':
      return { pre: `${i}. `, post: '' }
    case 'thread':
      return { pre: '', post: i === 1 ? ` \u{1F9F5} ${i}/${total}` : ` ${i}/${total}` }
    default:
      return { pre: '', post: '' }
  }
}

/** Splits text into pieces no longer than `max`, preferring paragraph, then sentence, then word breaks. */
function pack(text: string, budget: (i: number) => number, measure: (s: string) => number): string[] {
  const paras = text
    .replace(/\r\n?/g, '\n')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
  // atoms: sentences, broken further into words, broken further into characters if one is still too long
  type Atom = { text: string; join: string; para?: string }
  const atoms: Atom[] = []
  for (const p of paras) {
    // a sentence ends at . ! or ? followed by a space, or at the end of a line
    const pieces = p.match(/[^\n]+?(?:[.!?]+["')\]]*(?=\s|$)\s*|(?=\n)|$)|\n+/g) || [p]
    let join = '\n\n'
    for (const piece of pieces) {
      if (piece.startsWith('\n')) {
        join = '\n'
        continue
      }
      atoms.push({ text: piece, join, para: join === '\n\n' ? p : undefined })
      join = ' '
    }
  }
  const posts: string[] = []
  let cur = ''
  const flush = () => {
    if (cur.trim()) posts.push(cur.trim())
    cur = ''
  }
  const fits = (s: string) => measure(s.trim()) <= budget(posts.length + 1)
  const addPiece = (piece: string, joiner: string) => {
    const next = cur ? cur.replace(/\s+$/, '') + joiner + piece.replace(/^\s+/, '') : piece.replace(/^\s+/, '')
    if (fits(next)) {
      cur = next
      return
    }
    flush()
    if (fits(piece)) {
      cur = piece.replace(/^\s+/, '')
      return
    }
    // too long for a post of its own: go word by word, then character by character
    for (const word of piece.trim().split(/(?<=\s)/)) {
      const tryWord = cur + word
      if (fits(tryWord)) {
        cur = tryWord
        continue
      }
      flush()
      if (fits(word)) {
        cur = word
        continue
      }
      for (const g of graphemes(word)) {
        if (!fits(cur + g)) flush()
        cur += g
      }
    }
  }
  for (const a of atoms) {
    // start a new post at a paragraph break when this one is already half full and the paragraph will not fit
    if (a.para && cur && !fits(`${cur}\n\n${a.para}`) && measure(cur.trim()) >= budget(posts.length + 1) / 2) flush()
    addPiece(a.text, a.join)
  }
  flush()
  return posts
}

/**
 * Splits long text into numbered posts that each fit `max`, counting the number label too.
 * The total changes the label width ("9/9" vs "10/10"), so it repeats until the count settles.
 */
export function splitThread(text: string, max: number, style: NumberStyle, measure: (s: string) => number = (s) => graphemes(s).length) {
  if (!text.trim()) return []
  if (max < 20) throw new KitError('Allow at least 20 characters per post.')
  let total = 1
  for (let round = 0; round < 6; round++) {
    const posts = pack(text, (i) => max - measure(numberLabel(style, i, total).pre + numberLabel(style, i, total).post), measure)
    if (posts.length === total || style === 'none' || style === 'start-dot') {
      const n = posts.length
      return posts.map((p, i) => {
        const l = numberLabel(style, i + 1, n)
        return l.pre + p + l.post
      })
    }
    total = posts.length
  }
  throw new KitError('Could not settle on a number of posts. Try a larger limit.')
}

/** Cleans a list of words or phrases into hashtags. */
export function formatHashtags(input: string, o: { camel?: boolean; splitSpaces?: boolean; lower?: boolean; max?: number } = {}) {
  const items = input
    .split(o.splitSpaces ? /[\s,;]+/ : /[\n,;]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    // Pasted hashtags such as "#coffee #tea" are separate tags, even without a comma between them.
    .flatMap((s) => s.split(/\s+(?=#)/))
  const seen = new Set<string>()
  const tags: string[] = []
  for (const item of items) {
    const words = item
      .replace(/^#+/, '')
      .split(/[^\p{L}\p{N}_]+/u)
      .filter(Boolean)
    if (!words.length) continue
    let tag = o.camel ? words.map((w) => w.charAt(0).toLocaleUpperCase() + w.slice(1)).join('') : words.join('')
    if (o.lower) tag = tag.toLocaleLowerCase()
    if (!/[\p{L}_]/u.test(tag)) continue // a hashtag of only digits does not link
    const key = tag.toLocaleLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    tags.push(`#${tag}`)
  }
  const max = o.max && o.max > 0 ? o.max : Infinity
  return { tags: tags.slice(0, max), dropped: Math.max(0, tags.length - max) }
}

const TRACKING_EXACT = new Set([
  'fbclid', 'gclid', 'gclsrc', 'dclid', 'gbraid', 'wbraid', 'msclkid', 'yclid', 'twclid', 'ttclid', 'li_fat_id', 'igshid', 'igsh',
  'mc_eid', 'mc_cid', '_hsenc', '_hsmi', '__hssc', '__hstc', '__hsfp', 'hsctatracking', 'mkt_tok', 'oly_anon_id', 'oly_enc_id', 'vero_id', 'vero_conv',
  '_ga', '_gl', 'rb_clickid', 's_cid', 'srsltid', 'wickedid', 'ef_id', 'epik', 'pk_campaign', 'pk_kwd', 'pk_source', 'pk_medium', 'pk_content',
  'mtm_campaign', 'mtm_source', 'mtm_medium', 'mtm_keyword', 'mtm_content', 'ref_src', 'ref_url', 'cmpid', 'icid', 'sc_cid', 'trk', 'trkcampaign',
])
const TRACKING_HOST: [RegExp, string[]][] = [
  [/(^|\.)(youtube\.com|youtu\.be|spotify\.com)$/i, ['si', 'feature', 'pp']],
  [/(^|\.)(x\.com|twitter\.com)$/i, ['s', 't']],
  [/(^|\.)amazon\.[a-z.]+$/i, ['ref', 'ref_', 'pd_rd_r', 'pd_rd_w', 'pd_rd_wg', 'pf_rd_p', 'pf_rd_r', 'pd_rd_i', 'psc', 'content-id', 'crid', 'sprefix', 'dib', 'dib_tag', 'qid', 'sr']],
  [/(^|\.)linkedin\.com$/i, ['trackingid', 'lipi', 'refid', 'trk', 'trackingId']],
  [/(^|\.)instagram\.com$/i, ['igshid', 'igsh', 'utm_source']],
  [/(^|\.)tiktok\.com$/i, ['_t', '_r', 'is_from_webapp', 'sender_device', 'sender_web_id']],
]

const isTracking = (key: string, host: string) => {
  const k = key.toLowerCase()
  if (k.startsWith('utm_') || k.startsWith('hsa_') || TRACKING_EXACT.has(k)) return true
  return TRACKING_HOST.some(([re, keys]) => re.test(host) && keys.some((x) => x.toLowerCase() === k))
}

/** Removes tracking parameters from one link, leaving everything else exactly as it was. */
export function cleanUrl(url: string): { url: string; removed: string[] } {
  const hashAt = url.indexOf('#')
  const hash = hashAt >= 0 ? url.slice(hashAt) : ''
  const beforeHash = hashAt >= 0 ? url.slice(0, hashAt) : url
  const qAt = beforeHash.indexOf('?')
  if (qAt < 0) return { url, removed: [] }
  const base = beforeHash.slice(0, qAt)
  const host = (base.match(/^(?:[a-z][a-z0-9+.-]*:)?\/\/([^/:?#]+)/i) || base.match(/^(?:www\.)?([^/:?#]+)/i) || [])[1] || ''
  const removed: string[] = []
  const kept = beforeHash
    .slice(qAt + 1)
    .split('&')
    .filter((pair) => {
      if (!pair) return false
      let key = pair.split('=')[0]
      try {
        key = decodeURIComponent(key.replace(/\+/g, ' '))
      } catch {
        /* keep the raw key */
      }
      if (isTracking(key, host)) {
        removed.push(key)
        return false
      }
      return true
    })
  // Amazon tucks a tracking ref into the path too: /dp/B0.../ref=sr_1_1
  let cleanBase = base
  if (/amazon\./i.test(host)) cleanBase = base.replace(/\/ref=[^/?#]*$/i, () => (removed.push('ref (in path)'), ''))
  return { url: cleanBase + (kept.length ? `?${kept.join('&')}` : '') + hash, removed }
}

/** Cleans every link found in a block of text, leaving the rest of the text untouched. */
export function cleanUrlsInText(text: string) {
  let links = 0
  let params = 0
  const out = text.replace(/\b(?:https?:\/\/|www\.)[^\s<>"'`]+/gi, (m) => {
    const tail = m.match(/[.,;:!?)]+$/)?.[0] || ''
    const core = tail ? m.slice(0, -tail.length) : m
    const r = cleanUrl(core)
    links++
    params += r.removed.length
    return r.url + tail
  })
  return { text: out, links, params }
}

/** Adds UTM tags to a link, replacing any that were there and keeping other parameters. */
export function buildUtm(url: string, tags: { source: string; medium: string; campaign: string; term?: string; content?: string }, o: { lower?: boolean; spaces?: string } = {}) {
  let u = url.trim()
  if (!u) throw new KitError('Enter the address of the page you are linking to.')
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(u)) u = `https://${u}`
  let parsed: URL
  try {
    parsed = new URL(u)
  } catch {
    throw new KitError('That does not look like a web address. Check it starts with a domain such as example.com.')
  }
  if (!/^https?:$/.test(parsed.protocol)) throw new KitError('Use an http or https address.')
  const tidy = (v: string) => {
    let t = v.trim()
    if (o.lower) t = t.toLocaleLowerCase()
    if (o.spaces === 'underscore') t = t.replace(/\s+/g, '_')
    else if (o.spaces === 'hyphen') t = t.replace(/\s+/g, '-')
    return t
  }
  const hash = parsed.hash
  const noHash = u.split('#')[0]
  const qAt = noHash.indexOf('?')
  const existing = qAt >= 0 ? noHash.slice(qAt + 1).split('&').filter((p) => p && !/^utm_/i.test(p.split('=')[0])) : []
  const pairs: [string, string][] = [
    ['utm_source', tidy(tags.source)],
    ['utm_medium', tidy(tags.medium)],
    ['utm_campaign', tidy(tags.campaign)],
    ['utm_term', tidy(tags.term || '')],
    ['utm_content', tidy(tags.content || '')],
  ]
  const added = pairs.filter(([, v]) => v).map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
  const base = `${parsed.origin}${parsed.pathname}`
  const query = [...existing, ...added]
  return base + (query.length ? `?${query.join('&')}` : '') + hash
}

/** Where to draw an image of size iw x ih inside a box of bw x bh: cover crops, contain pads. */
export function fitRect(iw: number, ih: number, bw: number, bh: number, mode: 'cover' | 'contain') {
  const scale = mode === 'cover' ? Math.max(bw / iw, bh / ih) : Math.min(bw / iw, bh / ih)
  const w = iw * scale
  const h = ih * scale
  return { x: (bw - w) / 2, y: (bh - h) / 2, w, h }
}

/** Greedy word wrap with a caller-supplied measure, so it can be tested without a canvas. */
export function wrapText(text: string, maxWidth: number, measure: (s: string) => number): string[] {
  const out: string[] = []
  // a single word wider than the line is broken by character; returns what is left over
  const breakLong = (word: string) => {
    let part = ''
    for (const g of graphemes(word)) {
      if (part && measure(part + g) > maxWidth) {
        out.push(part)
        part = ''
      }
      part += g
    }
    return part
  }
  for (const para of text.split('\n')) {
    let line = ''
    for (const w of para.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${w}` : w
      if (measure(next) <= maxWidth) line = next
      else {
        if (line) out.push(line)
        line = measure(w) > maxWidth ? breakLong(w) : w
      }
    }
    out.push(line)
  }
  while (out.length > 1 && !out[out.length - 1]) out.pop()
  return out
}

/** The largest font size from `sizes` at which `text` wraps into at most `maxLines`; the smallest otherwise. */
export function fitFont(text: string, maxWidth: number, maxLines: number, sizes: number[], measureAt: (size: number) => (s: string) => number) {
  for (const size of sizes) {
    const lines = wrapText(text, maxWidth, measureAt(size))
    if (lines.length <= maxLines) return { size, lines }
  }
  const size = sizes[sizes.length - 1]
  const lines = wrapText(text, maxWidth, measureAt(size))
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines)
    kept[maxLines - 1] = kept[maxLines - 1].replace(/\s*\S*$/, '') + '…'
    return { size, lines: kept }
  }
  return { size, lines }
}

export const IMAGE_PRESETS: [id: string, label: string, w: number, h: number][] = [
  ['ig-post', 'Instagram post, square', 1080, 1080],
  ['ig-portrait', 'Instagram post, portrait', 1080, 1350],
  ['story', 'Instagram or TikTok story, Reels', 1080, 1920],
  ['x-post', 'X post image', 1600, 900],
  ['x-header', 'X header', 1500, 500],
  ['li-post', 'LinkedIn post image', 1200, 627],
  ['li-banner', 'LinkedIn profile banner', 1584, 396],
  ['fb-cover', 'Facebook page cover', 851, 315],
  ['yt-thumb', 'YouTube thumbnail', 1280, 720],
  ['yt-banner', 'YouTube channel banner', 2560, 1440],
  ['og', 'Open Graph link preview', 1200, 630],
  ['pin', 'Pinterest pin', 1000, 1500],
]

// ---------------------------------------------------------------- canvas plumbing (browser only)

type Canvas = HTMLCanvasElement | OffscreenCanvas
type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D

function makeCanvas(w: number, h: number): { canvas: Canvas; ctx: Ctx } {
  const canvas: Canvas = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h })
  const ctx = canvas.getContext('2d') as Ctx | null
  if (!ctx) throw new KitError('This browser cannot draw images. Try a current version of Chrome, Firefox, Safari or Edge.')
  return { canvas, ctx }
}

async function toBlob(canvas: Canvas, type: string, quality?: number): Promise<Blob> {
  if ('convertToBlob' in canvas) return canvas.convertToBlob({ type, quality })
  return new Promise((resolve, reject) => (canvas as HTMLCanvasElement).toBlob((b) => (b ? resolve(b) : reject(new KitError('The image could not be saved.'))), type, quality))
}

async function loadImage(file: File): Promise<ImageBitmap | HTMLImageElement> {
  try {
    return await createImageBitmap(file)
  } catch {
    const url = URL.createObjectURL(file)
    try {
      const img = new Image()
      img.src = url
      await img.decode()
      return img
    } catch {
      throw new KitError(`${file.name} could not be opened as a picture. Use a JPG, PNG, WebP or GIF. HEIC photos from an iPhone need converting first.`)
    } finally {
      URL.revokeObjectURL(url)
    }
  }
}

const dims = (img: ImageBitmap | HTMLImageElement) => ('naturalWidth' in img ? { w: img.naturalWidth, h: img.naturalHeight } : { w: img.width, h: img.height })
const baseName = (name: string) => name.replace(/\.[^.]+$/, '') || 'image'
const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
const HEX = /^#[0-9a-f]{6}$/i
const colour = (v: string, fallback: string) => (HEX.test(v.trim()) ? v.trim() : fallback)

// ---------------------------------------------------------------- specs

const LONG_SAMPLE =
  'We rebuilt our onboarding from scratch this quarter, and the numbers surprised us. Sign-ups that finished setup went from 41% to 68%.\n\nThe biggest change was the smallest: we asked for one thing per screen instead of five. People stopped bouncing at the billing step because it moved to the end.\n\nWe also cut the welcome email from 900 words to 90. Replies went up, not down. Short beats complete when someone is busy.\n\nNext we are testing a checklist that remembers where you stopped. More on that soon.'

export const SPECS: KitSpec[] = [
  {
    slug: 'social-character-counter',
    input: { kind: 'text', placeholder: 'Write or paste your post…', sample: 'Our new guide is live: how to cut a 40-page PDF down to what matters 📄✂️ https://example.com/guides/trim-pdf-pages-fast #pdf #productivity' },
    live: true,
    run: ({ text }) => {
      const counts = platformCounts(text)
      const seen = graphemes(text).length
      const over = counts.filter((c) => c.used > c.limit).map((c) => c.label)
      const notes = ['X counts every link as 23 characters however long it is, and most emoji and Chinese, Japanese or Korean characters as 2. The other platforms count each character you see once.']
      if (/[<>]/.test(text)) notes.push('YouTube does not allow < or > in titles and descriptions.')
      notes.push('Search engines cut meta descriptions by width rather than by an exact count, so treat 160 as a guide.')
      return {
        type: 'rows',
        headline: `${fmt(seen)} character${seen === 1 ? '' : 's'}${over.length ? `, too long for ${over.length === 1 ? over[0] : `${over.length} platforms`}` : ''}`,
        rows: counts.map((c) => [c.label, against(c.used, c.limit)]),
        note: notes.join(' '),
      }
    },
  },
  {
    slug: 'instagram-line-breaks',
    input: { kind: 'text', placeholder: 'Write your caption with blank lines where you want them…', sample: 'Sunday reset ☀️   \n\nThree things that helped this week:\n\n1. Phone in another room\n2. A walk before email\n3. Saying no once\n\n\nWhat would you add?\n\n#sundayreset #slowliving' },
    live: true,
    fields: [
      {
        key: 'filler',
        label: 'Put on each empty line',
        type: 'select',
        default: 'braille',
        options: [
          ['braille', 'Invisible character (recommended)'],
          ['dot', 'A small dot (·)'],
          ['period', 'A full stop (.)'],
        ],
        help: 'The invisible character is the Braille blank, U+2800. Instagram keeps it, so your spacing survives.',
      },
    ],
    run: ({ text, opts }) => {
      const filler = { braille: BLANK, dot: '·', period: '.' }[str(opts, 'filler')] || BLANK
      return { type: 'text', text: instagramBreaks(text, filler), mono: false, filename: 'caption.txt' }
    },
  },
  {
    slug: 'thread-splitter',
    input: { kind: 'text', placeholder: 'Paste your long post…', sample: LONG_SAMPLE },
    live: true,
    fields: [
      {
        key: 'preset',
        label: 'Post length',
        type: 'select',
        default: '280',
        options: [
          ['280', 'X, 280'],
          ['500', 'Threads, 500'],
          ['300', 'Bluesky, 300'],
          ['500m', 'Mastodon, 500'],
          ['custom', 'Custom'],
        ],
      },
      { key: 'max', label: 'Characters per post', type: 'number', default: 280, min: 20, max: 10000, step: 1, show: (o) => o.preset === 'custom' },
      {
        key: 'style',
        label: 'Numbering',
        type: 'select',
        default: 'end-slash',
        options: [
          ['end-slash', 'At the end: 1/5'],
          ['end-paren', 'At the end: (1/5)'],
          ['start-slash', 'At the start: 1/5'],
          ['start-dot', 'At the start: 1.'],
          ['thread', 'Thread emoji on the first: 🧵 1/5'],
          ['none', 'No numbers'],
        ],
      },
    ],
    run: ({ text, opts }) => {
      const preset = str(opts, 'preset')
      const max = preset === 'custom' ? num(opts, 'max') : parseInt(preset, 10)
      const measure = preset === '280' ? xLength : (s: string) => graphemes(s).length
      const posts = splitThread(text, max, str(opts, 'style') as NumberStyle, measure)
      if (!posts.length) return { type: 'empty' }
      return {
        type: 'rows',
        headline: `${posts.length} post${posts.length === 1 ? '' : 's'}`,
        rows: posts.map((p, i) => [`Post ${i + 1} · ${measure(p)} chars`, p]),
        note: preset === '280' ? 'Counted the way X counts: links are 23 and most emoji are 2. Splits fall at paragraph and sentence ends where possible, then between words.' : 'Splits fall at paragraph and sentence ends where possible, then between words.',
      }
    },
  },
  {
    slug: 'hashtag-formatter',
    input: { kind: 'text', placeholder: 'One word or phrase per line, or separated by commas…', sample: 'social media marketing\n#Small Business, content tips\nsocial media marketing\ncafé life\n2025\nbehind the scenes' },
    live: true,
    fields: [
      { key: 'camel', label: 'Capitalise each word (#SocialMediaMarketing)', type: 'checkbox', default: true, help: 'Easier to read and better for screen readers, which read each word separately.' },
      { key: 'lower', label: 'All lower case instead', type: 'checkbox', default: false, show: (o) => o.camel !== true },
      { key: 'split', label: 'Treat every word as its own hashtag', type: 'checkbox', default: false },
      { key: 'max', label: 'Most hashtags', type: 'number', default: 30, min: 0, max: 100, step: 1, help: 'Instagram allows up to 30. 0 means no limit.' },
      {
        key: 'join',
        label: 'Put between hashtags',
        type: 'select',
        default: ' ',
        options: [
          [' ', 'A space'],
          ['\n', 'A new line'],
        ],
      },
    ],
    run: ({ text, opts }) => {
      const r = formatHashtags(text, { camel: bool(opts, 'camel'), lower: !bool(opts, 'camel') && bool(opts, 'lower'), splitSpaces: bool(opts, 'split'), max: num(opts, 'max') })
      if (!r.tags.length) return { type: 'empty', message: 'No usable words. A hashtag needs at least one letter.' }
      return { type: 'text', text: r.tags.join(str(opts, 'join') || ' '), mono: false, filename: 'hashtags.txt' }
    },
  },
  {
    slug: 'url-cleaner',
    input: { kind: 'text', placeholder: 'Paste one or more links, or text that contains them…', sample: 'https://example.com/blog/post?utm_source=newsletter&utm_medium=email&utm_campaign=june&id=42#comments\nhttps://shop.example.org/item?ref=home&fbclid=IwAR0abc123&gclid=Cj0KCQ\nhttps://youtu.be/dQw4w9WgXcQ?si=Ab12Cd34&t=42' },
    live: true,
    run: ({ text }) => {
      const r = cleanUrlsInText(text)
      if (!r.links) return { type: 'empty', message: 'No links found. Links need to start with http://, https:// or www.' }
      return {
        type: 'html',
        html: `<p><strong>${fmt(r.params)} tracking parameter${r.params === 1 ? '' : 's'} removed from ${fmt(r.links)} link${r.links === 1 ? '' : 's'}</strong></p><pre style="white-space:pre-wrap;overflow-wrap:anywhere">${r.text.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</pre>`,
        text: r.text,
        filename: 'clean-links.html',
      }
    },
  },
  {
    slug: 'utm-builder',
    input: { kind: 'none' },
    live: true,
    fields: [
      { key: 'url', label: 'Website address', type: 'text', default: '', placeholder: 'https://example.com/spring-sale' },
      { key: 'source', label: 'Campaign source (utm_source)', type: 'text', default: '', placeholder: 'newsletter, instagram, google', help: 'Where the visit comes from.' },
      { key: 'medium', label: 'Campaign medium (utm_medium)', type: 'text', default: '', placeholder: 'email, social, cpc', help: 'The kind of channel.' },
      { key: 'campaign', label: 'Campaign name (utm_campaign)', type: 'text', default: '', placeholder: 'spring_sale' },
      { key: 'term', label: 'Campaign term (utm_term), optional', type: 'text', default: '', placeholder: 'paid search keyword' },
      { key: 'content', label: 'Campaign content (utm_content), optional', type: 'text', default: '', placeholder: 'header_button', help: 'Tells apart two links in the same message.' },
      { key: 'lower', label: 'Make values lower case', type: 'checkbox', default: true, help: 'Analytics treats "Email" and "email" as different sources.' },
      {
        key: 'spaces',
        label: 'Spaces in values',
        type: 'select',
        default: 'underscore',
        options: [
          ['underscore', 'Replace with _'],
          ['hyphen', 'Replace with -'],
          ['keep', 'Keep (encoded as %20)'],
        ],
      },
    ],
    run: ({ opts }) => {
      if (!str(opts, 'url').trim()) return { type: 'empty', message: 'Enter a website address and a source to build the link.' }
      if (!str(opts, 'source').trim()) return { type: 'empty', message: 'Add a campaign source, such as newsletter or instagram. Analytics needs it to credit the visit.' }
      if (!str(opts, 'medium').trim()) return { type: 'empty', message: 'Add a campaign medium, such as email, social or cpc. Analytics groups visits by it, and a link without one is not tagged properly.' }
      if (!str(opts, 'campaign').trim()) return { type: 'empty', message: 'Add a campaign name, such as spring_sale. Without it, the visits cannot be told apart from other campaigns.' }
      const url = buildUtm(str(opts, 'url'), { source: str(opts, 'source'), medium: str(opts, 'medium'), campaign: str(opts, 'campaign'), term: str(opts, 'term'), content: str(opts, 'content') }, { lower: bool(opts, 'lower'), spaces: str(opts, 'spaces') })
      return { type: 'text', text: url }
    },
  },
  {
    slug: 'social-image-resizer',
    input: { kind: 'files', accept: 'image/*', multiple: true, label: 'Drop pictures here' },
    action: 'Resize the pictures',
    fields: [
      { key: 'preset', label: 'Size', type: 'select', default: 'ig-post', options: IMAGE_PRESETS.map(([id, label, w, h]) => [id, `${label}, ${w} × ${h}`]) },
      {
        key: 'fit',
        label: 'Fit',
        type: 'select',
        default: 'cover',
        options: [
          ['cover', 'Fill the frame (crops the edges)'],
          ['contain', 'Show the whole picture (adds a border)'],
        ],
      },
      { key: 'bg', label: 'Border colour', type: 'color', default: '#ffffff', show: (o) => o.fit === 'contain' },
      {
        key: 'format',
        label: 'Save as',
        type: 'select',
        default: 'jpg',
        options: [
          ['jpg', 'JPG (smaller, best for photos)'],
          ['png', 'PNG (sharp, best for text and graphics)'],
        ],
      },
      { key: 'quality', label: 'JPG quality', type: 'range', default: 90, min: 50, max: 100, step: 1, suffix: '%', show: (o) => o.format !== 'png' },
    ],
    run: async ({ files, opts }) => {
      const preset = IMAGE_PRESETS.find((p) => p[0] === str(opts, 'preset')) || IMAGE_PRESETS[0]
      const [, , W, H] = preset
      const png = str(opts, 'format') === 'png'
      const fit = str(opts, 'fit') === 'contain' ? 'contain' : 'cover'
      const out = []
      let upscaled = 0
      for (const file of files) {
        const img = await loadImage(file)
        const { w, h } = dims(img)
        const { canvas, ctx } = makeCanvas(W, H)
        if (fit === 'contain' || !png) {
          // a JPG has no transparency, so a cropped picture still needs a white base under it
          ctx.fillStyle = fit === 'contain' ? colour(str(opts, 'bg'), '#ffffff') : '#ffffff'
          ctx.fillRect(0, 0, W, H)
        }
        ctx.imageSmoothingEnabled = true
        ctx.imageSmoothingQuality = 'high'
        const r = fitRect(w, h, W, H, fit)
        if (r.w > w * 1.05) upscaled++
        ctx.drawImage(img, r.x, r.y, r.w, r.h)
        if ('close' in img) img.close()
        const blob = await toBlob(canvas, png ? 'image/png' : 'image/jpeg', png ? undefined : num(opts, 'quality') / 100)
        out.push({ name: `${baseName(file.name)}-${W}x${H}.${png ? 'png' : 'jpg'}`, blob })
      }
      const soft = upscaled ? ` ${upscaled === files.length ? (files.length === 1 ? 'This picture is' : 'These pictures are') : `${upscaled} of these pictures are`} smaller than the frame, so ${upscaled === 1 ? 'it was' : 'they were'} enlarged and may look soft.` : ''
      return { type: 'files', files: out, preview: true, note: `${W} × ${H} pixels.${soft}` }
    },
  },
  {
    slug: 'og-image-maker',
    input: { kind: 'none' },
    action: 'Make the image',
    fields: [
      { key: 'title', label: 'Title', type: 'textarea', default: 'How to shrink a PDF without losing quality', rows: 3 },
      { key: 'subtitle', label: 'Subtitle', type: 'textarea', default: 'A practical guide to compression settings', rows: 2 },
      { key: 'site', label: 'Site name or address', type: 'text', default: 'example.com' },
      {
        key: 'layout',
        label: 'Layout',
        type: 'select',
        default: 'left',
        options: [
          ['left', 'Left aligned, accent bar'],
          ['center', 'Centred'],
          ['band', 'Accent band along the bottom'],
          ['split', 'Accent panel on the left'],
        ],
      },
      { key: 'bg', label: 'Background colour', type: 'color', default: '#101828' },
      { key: 'fg', label: 'Text colour', type: 'color', default: '#ffffff' },
      { key: 'accent', label: 'Accent colour', type: 'color', default: '#d4ff3a' },
    ],
    run: async ({ opts }) => {
      const title = str(opts, 'title').trim()
      if (!title) throw new KitError('Add a title. It is the main line people see in the link preview.')
      const W = 1200
      const H = 630
      const { canvas, ctx } = makeCanvas(W, H)
      const bg = colour(str(opts, 'bg'), '#101828')
      const fg = colour(str(opts, 'fg'), '#ffffff')
      const accent = colour(str(opts, 'accent'), '#d4ff3a')
      const layout = str(opts, 'layout')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, W, H)
      let left = 80
      let width = W - 160
      const center = layout === 'center'
      if (layout === 'split') {
        ctx.fillStyle = accent
        ctx.fillRect(0, 0, 300, H)
        left = 360
        width = W - left - 80
      } else if (layout === 'band') {
        ctx.fillStyle = accent
        ctx.fillRect(0, H - 90, W, 90)
      } else if (layout === 'left') {
        ctx.fillStyle = accent
        ctx.fillRect(80, 80, 120, 12)
      } else if (center) {
        ctx.fillStyle = accent
        ctx.fillRect(W / 2 - 60, 80, 120, 12)
      }
      const measureAt = (weight: number) => (size: number) => {
        ctx.font = `${weight} ${size}px ${FONT}`
        return (s: string) => ctx.measureText(s).width
      }
      const sub = str(opts, 'subtitle').trim()
      const site = str(opts, 'site').trim()
      const t = fitFont(title, width, sub ? 3 : 4, [76, 68, 60, 54, 48, 42], measureAt(800))
      const s = sub ? fitFont(sub, width, 2, [36, 32, 28], measureAt(500)) : null
      const titleLead = t.size * 1.12
      const subLead = s ? s.size * 1.3 : 0
      const blockH = t.lines.length * titleLead + (s ? 28 + s.lines.length * subLead : 0)
      const bottom = layout === 'band' ? H - 90 : H - (site ? 110 : 60)
      const top = 130
      let y = Math.max(top, top + (bottom - top - blockH) / 2)
      ctx.textBaseline = 'top'
      ctx.textAlign = center ? 'center' : 'left'
      const x = center ? W / 2 : left
      ctx.fillStyle = fg
      ctx.font = `800 ${t.size}px ${FONT}`
      for (const line of t.lines) {
        ctx.fillText(line, x, y)
        y += titleLead
      }
      if (s) {
        y += 28
        ctx.globalAlpha = 0.78
        ctx.font = `500 ${s.size}px ${FONT}`
        for (const line of s.lines) {
          ctx.fillText(line, x, y)
          y += subLead
        }
        ctx.globalAlpha = 1
      }
      if (site) {
        ctx.font = `700 28px ${FONT}`
        ctx.textBaseline = 'middle'
        if (layout === 'band') {
          ctx.fillStyle = bg
          ctx.fillText(site, x, H - 45)
        } else {
          ctx.fillStyle = layout === 'split' ? fg : accent
          ctx.fillText(site, x, H - 70)
        }
      }
      const blob = await toBlob(canvas, 'image/png')
      return { type: 'files', files: [{ name: `${slugify(title, { maxLength: 60 }) || 'og-image'}-1200x630.png`, blob }], preview: true, note: 'Put it on your page with <meta property="og:image" content="https://your-site/image.png">.' }
    },
  },
  {
    slug: 'profile-picture-maker',
    input: { kind: 'files', accept: 'image/*', label: 'Drop a photo here' },
    action: 'Make the picture',
    fields: [
      {
        key: 'shape',
        label: 'Shape',
        type: 'select',
        default: 'circle',
        options: [
          ['circle', 'Circle'],
          ['rounded', 'Rounded square'],
          ['square', 'Square'],
        ],
      },
      {
        key: 'size',
        label: 'Size',
        type: 'select',
        default: '800',
        options: [
          ['400', '400 × 400'],
          ['800', '800 × 800'],
          ['1024', '1024 × 1024'],
        ],
      },
      { key: 'zoom', label: 'Zoom in', type: 'range', default: 100, min: 100, max: 250, step: 5, suffix: '%' },
      { key: 'shiftY', label: 'Move up or down', type: 'range', default: 0, min: -50, max: 50, step: 1, suffix: '%', help: 'Negative moves the crop up, towards the top of the photo, which helps keep a face centred.' },
      { key: 'border', label: 'Border width', type: 'range', default: 0, min: 0, max: 60, step: 1, suffix: ' px' },
      { key: 'borderColor', label: 'Border colour', type: 'color', default: '#ffffff', show: (o) => Number(o.border) > 0 },
    ],
    run: async ({ files, opts }) => {
      const S = parseInt(str(opts, 'size'), 10) || 800
      const img = await loadImage(files[0])
      const { w, h } = dims(img)
      const { canvas, ctx } = makeCanvas(S, S)
      const shape = str(opts, 'shape')
      const border = Math.max(0, Math.min(num(opts, 'border'), S / 4))
      const path = (inset: number) => {
        const size = S - inset * 2
        ctx.beginPath()
        if (shape === 'circle') ctx.arc(S / 2, S / 2, size / 2, 0, Math.PI * 2)
        else if (shape === 'rounded') {
          const r = size * 0.18
          const a = inset
          const b = inset + size
          ctx.moveTo(a + r, a)
          ctx.arcTo(b, a, b, b, r)
          ctx.arcTo(b, b, a, b, r)
          ctx.arcTo(a, b, a, a, r)
          ctx.arcTo(a, a, b, a, r)
        }
        else ctx.rect(inset, inset, size, size)
        ctx.closePath()
      }
      // crop a centred square, zoomed, nudged vertically
      const zoom = Math.max(1, num(opts, 'zoom') / 100)
      const side = Math.min(w, h) / zoom
      const sx = (w - side) / 2
      const room = (h - side) / 2
      const sy = Math.max(0, Math.min(h - side, room + (num(opts, 'shiftY') / 50) * room))
      ctx.save()
      path(border)
      ctx.clip()
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(img, sx, sy, side, side, 0, 0, S, S)
      ctx.restore()
      if (border > 0) {
        ctx.lineWidth = border
        ctx.strokeStyle = colour(str(opts, 'borderColor'), '#ffffff')
        path(border / 2)
        ctx.stroke()
      }
      if ('close' in img) img.close()
      const blob = await toBlob(canvas, 'image/png')
      return {
        type: 'files',
        files: [{ name: `${baseName(files[0].name)}-${shape}-${S}.png`, blob }],
        preview: true,
        note: `${S} × ${S} PNG with a transparent background outside the shape.${Math.min(w, h) / zoom < S ? ' The crop is smaller than the output, so it has been enlarged and may look soft.' : ''}`,
      }
    },
  },
]
