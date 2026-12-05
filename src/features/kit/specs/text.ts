import { KitError, bool, num, str, type KitOutput, type KitSpec } from '../types'

// ---------------------------------------------------------------- pure helpers (unit-tested)

export function countText(text: string) {
  const trimmed = text.trim()
  const words = trimmed ? trimmed.split(/\s+/u).filter((w) => /[\p{L}\p{N}]/u.test(w)).length : 0
  // A full stop ends a sentence only when a space or the end of the text follows it, so decimals
  // (3.14), addresses (example.com) and initials inside a word (D.C.) do not add sentences.
  const sentences = trimmed ? trimmed.split(/(?<=[.!?]+)(?=\s|$)|(?<=[。！？]+)/u).filter((s) => /[\p{L}\p{N}]/u.test(s)).length : 0
  const paragraphs = trimmed ? trimmed.split(/\n\s*\n/).filter((p) => p.trim()).length : 0
  const chars = [...text].length
  const charsNoSpaces = [...text.replace(/\s/g, '')].length
  return { words, sentences, paragraphs, chars, charsNoSpaces, lines: text ? text.split('\n').length : 0 }
}

/** Minutes as "2 min 30 s", or "under 1 s". */
export function duration(minutes: number) {
  const s = Math.round(minutes * 60)
  if (s < 1) return 'under 1 s'
  const m = Math.floor(s / 60)
  return m ? `${m} min${s % 60 ? ` ${s % 60} s` : ''}` : `${s} s`
}

/** Splits any identifier or phrase into lower-case words: "parseHTTPResponse_v2" → parse http response v2. */
export function splitWords(text: string): string[] {
  return text
    .replace(/([\p{Ll}\p{N}])(\p{Lu})/gu, '$1 $2')
    .replace(/(\p{Lu})(\p{Lu}\p{Ll})/gu, '$1 $2')
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
    .map((w) => w.toLowerCase())
}

const SMALL = new Set(['a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'in', 'nor', 'of', 'on', 'or', 'so', 'the', 'to', 'up', 'yet', 'via', 'vs'])
const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1)

export function convertCase(text: string, mode: string): string {
  const perLine = (fn: (line: string) => string) => text.split('\n').map(fn).join('\n')
  switch (mode) {
    case 'upper':
      return text.toUpperCase()
    case 'lower':
      return text.toLowerCase()
    case 'title':
      return perLine((line) =>
        line
          .toLowerCase()
          .split(/(\s+)/)
          .map((w, i, all) => (/\s/.test(w) || (i > 0 && i < all.length - 1 && SMALL.has(w)) ? w : cap(w)))
          .join(''),
      )
    case 'sentence':
      return text.toLowerCase().replace(/(^\s*\p{L}|[.!?]\s+\p{L})/gu, (m) => m.toUpperCase())
    case 'alternating':
      return [...text].map((c, i) => (i % 2 ? c.toUpperCase() : c.toLowerCase())).join('')
    case 'inverse':
      return [...text].map((c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase())).join('')
    case 'camel':
      return perLine((line) => splitWords(line).map((w, i) => (i ? cap(w) : w)).join(''))
    case 'pascal':
      return perLine((line) => splitWords(line).map(cap).join(''))
    case 'snake':
      return perLine((line) => splitWords(line).join('_'))
    case 'constant':
      return perLine((line) => splitWords(line).join('_').toUpperCase())
    case 'kebab':
      return perLine((line) => splitWords(line).join('-'))
    case 'dot':
      return perLine((line) => splitWords(line).join('.'))
    default:
      return text
  }
}

const fmt = (n: number) => n.toLocaleString('en-US')

/** Escapes text for use inside HTML, attributes included. */
export const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')

/** User-perceived characters: an emoji with a skin tone or a flag is one, not four. */
export function graphemes(text: string): string[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) return [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text)].map((s) => s.segment)
  return [...text]
}

// ------------------------------------------------ character counting (shared with the social tools)

/** Links the way X finds them: with a scheme, starting www., or a bare domain with a common ending. */
const X_URL = /(?<![@\p{L}\p{N}._-])(?:https?:\/\/[^\s<>"]+|www\.[^\s<>"]+|(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+(?:com|org|net|io|co|ai|app|dev|me|ly|gl|gg|tv|uk|us|de|fr|es|it|nl|ca|au|in|jp|info|biz|edu|gov|news|blog|shop|xyz)(?![\p{L}\p{N}-])(?:\/[^\s<>"]*)?)(?![\w.-]*@)/giu

/** Strips punctuation that ends a sentence rather than the link. */
export function trimUrl(url: string) {
  let u = url.replace(/[.,;:!?'"]+$/, '')
  while (u.endsWith(')') && (u.match(/\(/g) || []).length < (u.match(/\)/g) || []).length) u = u.slice(0, -1).replace(/[.,;:!?'"]+$/, '')
  return u
}

/** Finds every link X would shorten. */
export function findXUrls(text: string): string[] {
  return [...text.matchAll(X_URL)].map((m) => trimUrl(m[0])).filter((u) => u.length > 3)
}

const X_LIGHT: [number, number][] = [
  [0, 4351],
  [8192, 8205],
  [8208, 8223],
  [8242, 8247],
]

/**
 * Length as X counts it: every link is 23, emoji are 2, CJK and most other scripts are 2 per
 * character, Latin, Cyrillic, Greek, Arabic, Hebrew and the like are 1. The limit is 280.
 */
export function xLength(text: string): number {
  let rest = text.normalize('NFC')
  let total = 0
  for (const url of findXUrls(rest)) {
    const at = rest.indexOf(url)
    if (at < 0) continue
    total += 23
    rest = rest.slice(0, at) + '\n' + rest.slice(at + url.length)
    total -= 1 // the placeholder newline is counted below
  }
  for (const g of graphemes(rest)) {
    if (/\p{Extended_Pictographic}/u.test(g) || /\p{Regional_Indicator}/u.test(g)) {
      total += 2
      continue
    }
    for (const ch of g) {
      const cp = ch.codePointAt(0)!
      total += X_LIGHT.some(([a, b]) => cp >= a && cp <= b) ? 1 : 2
    }
  }
  return total
}

// The GSM 03.38 alphabet. Anything outside it forces an SMS into UCS-2, with far fewer characters.
const GSM_BASIC = '@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !"#¤%&\'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà'
const GSM_EXT = '^{}\\[~]|€\f'

/** How an SMS gets split: the encoding, the characters it costs, and the number of messages. */
export function smsInfo(text: string) {
  const chars = [...text]
  const gsm = chars.every((c) => GSM_BASIC.includes(c) || GSM_EXT.includes(c))
  if (gsm) {
    const units = chars.reduce((n, c) => n + (GSM_EXT.includes(c) ? 2 : 1), 0)
    const segments = units === 0 ? 0 : units <= 160 ? 1 : Math.ceil(units / 153)
    return { encoding: 'GSM-7' as const, units, segments, perSegment: segments > 1 ? 153 : 160 }
  }
  const units = text.length // UTF-16 code units, which is what UCS-2 messages are measured in
  const segments = units <= 70 ? 1 : Math.ceil(units / 67)
  return { encoding: 'Unicode' as const, units, segments, perSegment: segments > 1 ? 67 : 70 }
}

export const utf8Bytes = (text: string) => new TextEncoder().encode(text).length

/** "12 / 280 (268 left)" or "300 / 280 (20 over)". */
export function against(used: number, limit: number) {
  return `${fmt(used)} / ${fmt(limit)} ${used > limit ? `(${fmt(used - limit)} over)` : `(${fmt(limit - used)} left)`}`
}

// ---------------------------------------------------------------- lines

const splitLines = (text: string) => text.replace(/\r\n?/g, '\n').split('\n')

export function removeDuplicateLines(text: string, o: { ignoreCase?: boolean; trim?: boolean; keepOrder?: boolean; removeEmpty?: boolean }) {
  const seen = new Set<string>()
  const kept: string[] = []
  const lines = splitLines(text)
  for (const raw of lines) {
    const line = o.trim ? raw.trim() : raw
    if (o.removeEmpty && !line.trim()) continue
    let key = o.trim ? line : raw
    if (o.ignoreCase) key = key.toLocaleLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    kept.push(line)
  }
  if (o.keepOrder === false) kept.sort(new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' }).compare)
  return { text: kept.join('\n'), removed: lines.length - kept.length, kept: kept.length }
}

export function sortLines(text: string, mode: string, o: { ignoreCase?: boolean; removeEmpty?: boolean; random?: () => number } = {}) {
  let lines = splitLines(text)
  if (o.removeEmpty) lines = lines.filter((l) => l.trim())
  const plain = new Intl.Collator(undefined, { sensitivity: o.ignoreCase ? 'base' : 'variant', caseFirst: 'upper' })
  const natural = new Intl.Collator(undefined, { numeric: true, sensitivity: o.ignoreCase ? 'base' : 'variant' })
  const glen = (s: string) => graphemes(s).length
  switch (mode) {
    case 'az':
      return lines.sort(plain.compare).join('\n')
    case 'za':
      return lines.sort((a, b) => plain.compare(b, a)).join('\n')
    case 'natural':
      return lines.sort(natural.compare).join('\n')
    case 'natural-desc':
      return lines.sort((a, b) => natural.compare(b, a)).join('\n')
    case 'length':
      return lines.sort((a, b) => glen(a) - glen(b) || plain.compare(a, b)).join('\n')
    case 'length-desc':
      return lines.sort((a, b) => glen(b) - glen(a) || plain.compare(a, b)).join('\n')
    case 'reverse':
      return lines.reverse().join('\n')
    case 'shuffle': {
      const rnd = o.random || secureRandom
      for (let i = lines.length - 1; i > 0; i--) {
        const j = Math.floor(rnd() * (i + 1))
        ;[lines[i], lines[j]] = [lines[j], lines[i]]
      }
      return lines.join('\n')
    }
    default:
      return lines.join('\n')
  }
}

/** A float in [0, 1) from the system's secure generator, so shuffles are not predictable. */
export function secureRandom() {
  const a = new Uint32Array(1)
  crypto.getRandomValues(a)
  return a[0] / 2 ** 32
}

export function addLineNumbers(text: string, o: { start?: number; sep?: string; skipEmpty?: boolean; pad?: boolean }) {
  const lines = splitLines(text)
  const start = Number.isFinite(o.start) ? Math.trunc(o.start!) : 1
  const sep = o.sep ?? '. '
  const numbered = o.skipEmpty ? lines.filter((l) => l.trim()).length : lines.length
  const width = o.pad ? String(start + Math.max(0, numbered - 1)).length : 0
  let n = start
  return lines
    .map((l) => {
      if (o.skipEmpty && !l.trim()) return l
      return `${String(n++).padStart(width, ' ')}${sep}${l}`
    })
    .join('\n')
}

export function reverseText(text: string, mode: string) {
  switch (mode) {
    case 'words':
      return splitLines(text)
        .map((l) => l.split(/(\s+)/).reverse().join(''))
        .join('\n')
    case 'each-word':
      return splitLines(text)
        .map((l) => l.split(/(\s+)/).map((w) => (/^\s+$/.test(w) ? w : graphemes(w).reverse().join(''))).join(''))
        .join('\n')
    case 'lines':
      return splitLines(text).reverse().join('\n')
    default:
      return graphemes(text).reverse().join('')
  }
}

export function repeatText(text: string, times: number, sep: string) {
  const n = Math.floor(times)
  if (!(n >= 1)) throw new KitError('Repeat at least once.')
  if (n > 100000) throw new KitError('That is more than 100,000 repeats. Pick a smaller number.')
  const size = (text.length + sep.length) * n
  if (size > 20_000_000) throw new KitError('The result would be over 20 million characters, which is more than a browser tab can handle comfortably. Repeat fewer times.')
  return Array.from({ length: n }, () => text).join(sep)
}

/** Turns typed "\n" and "\t" into a real line break and tab. */
export const unescapeSep = (s: string) => s.replace(/\\n/g, '\n').replace(/\\t/g, '\t')

// ---------------------------------------------------------------- cleaning

/** Turns HTML into plain text: tags removed, entities decoded, block ends kept as line breaks. */
export function stripHtml(html: string, o: { keepBreaks?: boolean; decode?: boolean } = {}) {
  const keepBreaks = o.keepBreaks !== false
  let s = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|head|noscript|template)\b[\s\S]*?<\/\1\s*>/gi, '')
  if (keepBreaks) {
    s = s
      .replace(/\s*\n\s*/g, ' ')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(p|div|h[1-6]|li|tr|blockquote|pre|section|article|header|footer|ul|ol|table|dt|dd|figure|figcaption)\s*>/gi, '\n')
      .replace(/<(p|div|h[1-6]|ul|ol|table|blockquote|pre|section|article)\b[^>]*>/gi, '\n')
      .replace(/<\/(td|th)\s*>/gi, '\t')
  }
  s = s.replace(/<\/?[a-z][^>]*>/gi, '')
  if (o.decode !== false) s = decodeEntities(s)
  if (keepBreaks)
    s = s
      .split('\n')
      .map((l) => l.replace(/[ \t\u00a0]+/g, (m) => (m.includes('\t') && !/^ +$/.test(m) ? '\t' : ' ')).trim())
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
  return s.trim()
}

const NAMED: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0', copy: '©', reg: '®', trade: '™', hellip: '…', ndash: '\u2013', mdash: '\u2014', lsquo: '\u2018', rsquo: '\u2019', ldquo: '\u201c', rdquo: '\u201d', bull: '•', middot: '·', euro: '€', pound: '£', yen: '¥', cent: '¢', deg: '°', times: '×', divide: '÷' }

/** Decodes HTML entities. Uses the browser's own table when there is one, without running anything. */
export function decodeEntities(s: string) {
  if (!s.includes('&')) return s
  if (typeof document !== 'undefined') {
    const t = document.createElement('textarea')
    t.innerHTML = s.replace(/</g, '&lt;')
    return t.value
  }
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
    if (e[0] === '#') {
      const cp = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)
      return cp > 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : m
    }
    return NAMED[e.toLowerCase()] ?? m
  })
}

export type CleanOpts = { stripHtml?: boolean; quotes?: boolean; invisible?: boolean; lineBreaks?: boolean; trim?: boolean; spaces?: boolean; empty?: boolean }

export function cleanText(text: string, o: CleanOpts) {
  let s = text.replace(/\r\n?/g, '\n')
  if (o.stripHtml) s = stripHtml(s)
  if (o.quotes)
    s = s
      .replace(/[\u2018\u2019\u201a\u201b\u2032\u2035]/g, "'")
      .replace(/[\u201c\u201d\u201e\u201f\u2033\u2036\u00ab\u00bb]/g, '"')
  if (o.invisible) s = s.replace(/[\u200b-\u200d\u2060\ufeff\u00ad]/g, '').replace(/[\u00a0\u2000-\u200a\u202f\u205f\u3000]/g, ' ')
  if (o.lineBreaks) s = s.replace(/[ \t]*\n+[ \t]*/g, ' ')
  if (o.spaces) s = s.replace(/[ \t]{2,}/g, ' ')
  if (o.trim)
    s = s
      .split('\n')
      .map((l) => l.trim())
      .join('\n')
  if (o.empty)
    s = s
      .split('\n')
      .filter((l) => l.trim())
      .join('\n')
  return o.trim || o.lineBreaks ? s.trim() : s
}

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')

export function findReplace(text: string, find: string, replace: string, o: { regex?: boolean; caseSensitive?: boolean; wholeWord?: boolean }) {
  if (!find) return { text, count: 0 }
  let source = o.regex ? find : escapeRegex(find)
  if (o.wholeWord) source = `(?<![\\p{L}\\p{N}_])(?:${source})(?![\\p{L}\\p{N}_])`
  const flags = `g${o.caseSensitive ? '' : 'i'}`
  let re: RegExp
  try {
    re = new RegExp(source, `${flags}u`)
  } catch {
    try {
      if (o.wholeWord) throw new Error('needs unicode')
      re = new RegExp(source, flags)
    } catch (e) {
      throw new KitError(`That pattern is not a valid regular expression: ${e instanceof Error ? e.message.replace(/^Invalid regular expression: /, '') : 'check the brackets and slashes'}.`)
    }
  }
  let count = 0
  const rep = o.regex ? unescapeSep(replace) : replace
  const out = text.replace(re, (...args: unknown[]) => {
    count++
    if (!o.regex) return rep
    // expand $1, $<name> and $& by hand so a literal-looking result still counts each match once
    const groups = args.findIndex((a) => typeof a === 'number')
    const caps = args.slice(1, groups) as (string | undefined)[]
    const named = (typeof args[args.length - 1] === 'object' ? args[args.length - 1] : undefined) as Record<string, string> | undefined
    return rep.replace(/\$(\$|&|\d{1,2}|<([^>]+)>)/g, (m, t: string, name?: string) => {
      if (t === '$') return '$'
      if (t === '&') return String(args[0])
      if (name !== undefined) return named?.[name] ?? ''
      const i = Number(t)
      return i >= 1 && i <= caps.length ? (caps[i - 1] ?? '') : m
    })
  })
  return { text: out, count }
}

// ---------------------------------------------------------------- diff

export type DiffLine = { op: ' ' | '+' | '-'; text: string }

/**
 * Line diff by the longest common subsequence, found with Myers' algorithm so similar texts
 * of many thousand lines stay fast. Lines shared at both ends are matched first.
 */
export function diffLines(a: string[], b: string[], eq: (x: string, y: string) => boolean = (x, y) => x === y): DiffLine[] {
  let pre = 0
  while (pre < a.length && pre < b.length && eq(a[pre], b[pre])) pre++
  let suf = 0
  while (suf < a.length - pre && suf < b.length - pre && eq(a[a.length - 1 - suf], b[b.length - 1 - suf])) suf++
  const A = a.slice(pre, a.length - suf)
  const B = b.slice(pre, b.length - suf)
  const N = A.length
  const M = B.length
  const mid: DiffLine[] = []
  if (N === 0) B.forEach((t) => mid.push({ op: '+', text: t }))
  else if (M === 0) A.forEach((t) => mid.push({ op: '-', text: t }))
  else {
    const max = N + M
    const off = max + 1
    const v = new Int32Array(2 * max + 3)
    const trace: Int32Array[] = []
    let budget = 40_000_000
    let found = -1
    outer: for (let d = 0; d <= max; d++) {
      trace.push(v.slice(off - d - 1, off + d + 2))
      budget -= 2 * d + 3
      if (budget < 0) throw new KitError('These texts are too large and too different to compare line by line in the browser. Compare a smaller section.')
      for (let k = -d; k <= d; k += 2) {
        let x = k === -d || (k !== d && v[off + k - 1] < v[off + k + 1]) ? v[off + k + 1] : v[off + k - 1] + 1
        let y = x - k
        while (x < N && y < M && eq(A[x], B[y])) {
          x++
          y++
        }
        v[off + k] = x
        if (x >= N && y >= M) {
          found = d
          break outer
        }
      }
    }
    let x = N
    let y = M
    const rev: DiffLine[] = []
    for (let d = found; d > 0; d--) {
      const t = trace[d] // v as it stood after step d-1, indexed k + d + 1
      const at = (k: number) => t[k + d + 1]
      const k = x - y
      const prevK = k === -d || (k !== d && at(k - 1) < at(k + 1)) ? k + 1 : k - 1
      const prevX = at(prevK)
      const prevY = prevX - prevK
      while (x > prevX && y > prevY) {
        rev.push({ op: ' ', text: A[--x] })
        y--
      }
      if (x === prevX) rev.push({ op: '+', text: B[--y] })
      else rev.push({ op: '-', text: A[--x] })
    }
    while (x > 0 && y > 0) {
      rev.push({ op: ' ', text: A[--x] })
      y--
    }
    mid.push(...rev.reverse())
  }
  return [...a.slice(0, pre).map((t) => ({ op: ' ' as const, text: t })), ...mid, ...a.slice(a.length - suf).map((t) => ({ op: ' ' as const, text: t }))]
}

/** Keeps changed lines and `context` lines either side; a null marks a gap. */
export function withContext(lines: DiffLine[], context: number): (DiffLine | null)[] {
  const keep = new Array(lines.length).fill(false)
  lines.forEach((l, i) => {
    if (l.op === ' ') return
    for (let j = Math.max(0, i - context); j <= Math.min(lines.length - 1, i + context); j++) keep[j] = true
  })
  const out: (DiffLine | null)[] = []
  lines.forEach((l, i) => {
    if (keep[i]) out.push(l)
    else if (out[out.length - 1] !== null) out.push(null)
  })
  if (out[0] === null) out.shift()
  if (out[out.length - 1] === null) out.pop()
  return out
}

// ---------------------------------------------------------------- extraction and frequency

export function extract(text: string, kind: 'emails' | 'urls' | 'numbers', o: { dedupe?: boolean; plainNumbers?: boolean } = {}) {
  let found: string[]
  if (kind === 'emails') found = (text.match(/[\p{L}\p{N}._%+-]+@[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)*\.\p{L}{2,}/gu) || []).map((e) => e.replace(/^[.]+|[.]+$/g, ''))
  else if (kind === 'urls') found = (text.match(/\b(?:https?:\/\/|ftp:\/\/|www\.)[^\s<>"'`]+/gi) || []).map(trimUrl).filter((u) => !/^(?:https?:\/\/|www\.)$/i.test(u))
  else {
    // A number may follow a comma (90,85,77.5) or a full stop (.75); only a digit before a full stop
    // (the 5 of 77.5) or a letter before the number stops it from counting as a number of its own.
    found = (text.match(/(?<![\p{L}\p{N}])(?<!\d\.)[-+\u2212]?(?=\.?\d)(?:\d{1,3}(?:,\d{3})+|\d*)(?:\.\d+)?(?:[eE][-+]?\d+)?(?![\p{N}])/gu) || []).map((n) => n.replace('\u2212', '-'))
    if (o.plainNumbers) found = found.map((n) => n.replace(/,/g, ''))
  }
  if (o.dedupe) {
    const seen = new Set<string>()
    found = found.filter((f) => {
      const k = kind === 'emails' ? f.toLowerCase() : f
      if (seen.has(k)) return false
      seen.add(k)
      return true
    })
  }
  return found
}

export const STOP_WORDS = new Set(
  'a about above after again against all am an and any are as at be because been before being below between both but by can could did do does doing down during each few for from further had has have having he her here hers herself him himself his how i if in into is it its itself just me more most my myself no nor not now of off on once only or other our ours ourselves out over own same she should so some such than that the their theirs them themselves then there these they this those through to too under until up very was we were what when where which while who whom why will with would you your yours yourself yourselves also may might must shall us via per s t don didn doesn isn wasn aren weren won wouldn couldn shouldn ll re ve d m'.split(' '),
)

export function wordFrequency(text: string, o: { stopWords?: boolean; minLength?: number } = {}) {
  const words = (text.toLocaleLowerCase().match(/[\p{L}\p{N}]+(?:['\u2019][\p{L}]+)*/gu) || []).map((w) => w.replace(/\u2019/g, "'"))
  const counts = new Map<string, number>()
  for (const w of words) {
    if (o.stopWords && (STOP_WORDS.has(w) || STOP_WORDS.has(w.replace(/'.*$/, '')))) continue
    if ([...w].length < (o.minLength || 1)) continue
    counts.set(w, (counts.get(w) || 0) + 1)
  }
  const rows = [...counts].sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0]))
  return { total: words.length, unique: counts.size, rows }
}

// ---------------------------------------------------------------- markdown and HTML

const safeUrl = (u: string) => (/^\s*(javascript|vbscript|data):/i.test(u) && !/^\s*data:image\/(png|jpe?g|gif|webp);/i.test(u) ? '#' : u)

/** Inline markdown: code, links, images, emphasis, strikethrough and autolinks. */
export function mdInline(src: string): string {
  const stash: string[] = []
  const put = (html: string) => `\u0000${stash.push(html) - 1}\u0001`
  let s = src
  s = s.replace(/(`+)([\s\S]*?[^`])\1(?!`)/g, (_, __, code: string) => put(`<code>${escapeHtml(code.replace(/^ (.*) $/s, '$1'))}</code>`))
  s = s.replace(/\\([\\`*_{}[\]()#+\-.!~|>])/g, (_, c: string) => put(escapeHtml(c)))
  s = s.replace(/<((?:https?|mailto):[^\s>]+)>/gi, (_, u: string) => put(`<a href="${escapeHtml(safeUrl(u))}">${escapeHtml(u)}</a>`))
  s = s.replace(/!\[([^\]]*)\]\(\s*<?([^\s)>]+)>?(?:\s+"([^"]*)")?\s*\)/g, (_, alt: string, url: string, title?: string) => put(`<img src="${escapeHtml(safeUrl(url))}" alt="${escapeHtml(alt)}"${title ? ` title="${escapeHtml(title)}"` : ''}>`))
  s = s.replace(/\[([^\]]+)\]\(\s*<?([^\s)>]+)>?(?:\s+"([^"]*)")?\s*\)/g, (_, label: string, url: string, title?: string) => put(`<a href="${escapeHtml(safeUrl(url))}"${title ? ` title="${escapeHtml(title)}"` : ''}>${emphasis(escapeHtml(label))}</a>`))
  // reference links: [text][label], [text][] and [text] with a matching [label]: url definition
  s = s.replace(/\[([^\]]+)\](?:\[([^\]]*)\])?/g, (m, label: string, ref?: string) => {
    const def = linkDefs.get((ref || label).toLowerCase().replace(/\s+/g, ' '))
    if (!def) return m
    return put(`<a href="${escapeHtml(safeUrl(def.url))}"${def.title ? ` title="${escapeHtml(def.title)}"` : ''}>${emphasis(escapeHtml(label))}</a>`)
  })
  s = s.replace(/(^|[\s(])(https?:\/\/[^\s<]*[^\s<.,;:!?)'"])/g, (_, lead: string, u: string) => lead + put(`<a href="${escapeHtml(u)}">${escapeHtml(u)}</a>`))
  s = emphasis(escapeHtml(s))
  // eslint-disable-next-line no-control-regex -- \u0000 and \u0001 mark stashed fragments
  for (let guard = 0; guard < 5 && s.includes('\u0000'); guard++) s = s.replace(/\u0000(\d+)\u0001/g, (_, i: string) => stash[Number(i)])
  return s
}

function emphasis(s: string) {
  return s
    .replace(/(\*\*|__)(?=\S)([\s\S]*?\S)\1/g, (m, mark: string, inner: string, at: number, all: string) => (mark === '__' && /[\p{L}\p{N}]/u.test(all[at - 1] || '') ? m : `<strong>${inner}</strong>`))
    .replace(/\*(?=\S)([^*]*?\S)\*/g, '<em>$1</em>')
    .replace(/(^|[^\p{L}\p{N}_])_(?=\S)([^_]*?\S)_(?![\p{L}\p{N}_])/gu, '$1<em>$2</em>')
    .replace(/~~(?=\S)([\s\S]*?\S)~~/g, '<del>$1</del>')
}

const RE_FENCE = /^ {0,3}(`{3,}|~{3,})\s*([\w+#.-]*)/
const RE_HEADING = /^ {0,3}(#{1,6})(?:\s+(.*?))?(?:\s+#+)?\s*$/
const RE_HR = /^ {0,3}([-*_])(?:\s*\1){2,}\s*$/
const RE_QUOTE = /^ {0,3}>/
const RE_LIST = /^( *)([-*+]|\d{1,9}[.)])(\s+|$)/
const RE_TABLE_SEP = /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/

const splitRow = (line: string) =>
  line
    .trim()
    .replace(/^\||\|$/g, '')
    .split(/(?<!\\)\|/)
    .map((c) => c.trim().replace(/\\\|/g, '|'))

/** Block markdown: headings, paragraphs, lists (nested), quotes, code, tables and rules. */
/** Link definitions ([label]: url "title") found in the document being converted, keyed by lower-case label. */
let linkDefs = new Map<string, { url: string; title?: string }>()

export function markdownToHtml(md: string): string {
  linkDefs = new Map()
  const lines = md.replace(/\r\n?/g, '\n').replace(/\t/g, '    ').split('\n').map((line) => {
    const d = line.match(/^ {0,3}\[([^\]]+)\]:\s*<?([^\s>]+)>?(?:\s+"([^"]*)")?\s*$/)
    if (!d) return line
    linkDefs.set(d[1].toLowerCase().replace(/\s+/g, ' '), { url: d[2], title: d[3] })
    return ''
  })
  return blocks(lines, false).trim()
}

function blocks(lines: string[], tight: boolean): string {
  const out: string[] = []
  let i = 0
  const startsBlock = (l: string) => RE_FENCE.test(l) || RE_HEADING.test(l) || RE_HR.test(l) || RE_QUOTE.test(l) || RE_LIST.test(l)
  while (i < lines.length) {
    const line = lines[i]
    if (!line.trim()) {
      i++
      continue
    }
    let m: RegExpMatchArray | null
    if ((m = line.match(RE_FENCE))) {
      const fence = m[1]
      const body: string[] = []
      i++
      while (i < lines.length && !lines[i].trim().startsWith(fence)) body.push(lines[i++])
      i++
      const lang = m[2] ? ` class="language-${escapeHtml(m[2])}"` : ''
      out.push(`<pre><code${lang}>${escapeHtml(body.join('\n'))}</code></pre>`)
      continue
    }
    if ((m = line.match(RE_HEADING))) {
      out.push(`<h${m[1].length}>${mdInline(m[2] || '')}</h${m[1].length}>`)
      i++
      continue
    }
    if (RE_HR.test(line)) {
      out.push('<hr>')
      i++
      continue
    }
    if (RE_QUOTE.test(line)) {
      const body: string[] = []
      while (i < lines.length && lines[i].trim() && (RE_QUOTE.test(lines[i]) || !startsBlock(lines[i]))) body.push(lines[i++].replace(/^ {0,3}> ?/, ''))
      out.push(`<blockquote>\n${blocks(body, false)}\n</blockquote>`)
      continue
    }
    if ((m = line.match(RE_LIST))) {
      const r = list(lines, i)
      out.push(r.html)
      i = r.next
      continue
    }
    if (/^( {4})/.test(line)) {
      const body: string[] = []
      while (i < lines.length && (/^( {4})/.test(lines[i]) || !lines[i].trim())) body.push(lines[i++].slice(4))
      while (body.length && !body[body.length - 1].trim()) body.pop()
      out.push(`<pre><code>${escapeHtml(body.join('\n'))}</code></pre>`)
      continue
    }
    if (line.includes('|') && i + 1 < lines.length && RE_TABLE_SEP.test(lines[i + 1]) && lines[i + 1].includes('-')) {
      const head = splitRow(line)
      const align = splitRow(lines[i + 1]).map((c) => (c.startsWith(':') && c.endsWith(':') ? 'center' : c.endsWith(':') ? 'right' : c.startsWith(':') ? 'left' : ''))
      const cell = (tag: string, c: string, j: number) => `<${tag}${align[j] ? ` style="text-align:${align[j]}"` : ''}>${mdInline(c)}</${tag}>`
      i += 2
      const rows: string[] = []
      while (i < lines.length && lines[i].trim() && lines[i].includes('|')) {
        const cells = splitRow(lines[i++])
        rows.push(`<tr>${head.map((_, j) => cell('td', cells[j] ?? '', j)).join('')}</tr>`)
      }
      out.push(`<table>\n<thead><tr>${head.map((c, j) => cell('th', c, j)).join('')}</tr></thead>\n<tbody>\n${rows.join('\n')}\n</tbody>\n</table>`)
      continue
    }
    // paragraph, possibly a setext heading
    const para: string[] = []
    while (i < lines.length && lines[i].trim() && (para.length === 0 || !startsBlock(lines[i]) || /^ {0,3}(=+|-+)\s*$/.test(lines[i]))) {
      const l = lines[i]
      if (para.length && /^ {0,3}=+\s*$/.test(l)) {
        out.push(`<h1>${mdInline(para.join(' ').trim())}</h1>`)
        para.length = 0
        i++
        break
      }
      if (para.length && /^ {0,3}-+\s*$/.test(l)) {
        out.push(`<h2>${mdInline(para.join(' ').trim())}</h2>`)
        para.length = 0
        i++
        break
      }
      para.push(l)
      i++
    }
    if (para.length) {
      const html = para
        .map((l, j) => {
          const last = j === para.length - 1
          const hard = !last && (/ {2,}$/.test(l) || /\\$/.test(l))
          return mdInline(l.trim().replace(/\\$/, '')) + (hard ? '<br>' : '')
        })
        .join('\n')
      out.push(tight ? html : `<p>${html}</p>`)
    }
  }
  return out.join('\n')
}

function list(lines: string[], start: number): { html: string; next: number } {
  const first = lines[start].match(RE_LIST)!
  const indent = first[1].length
  const ordered = /\d/.test(first[2])
  const items: string[][] = []
  let loose = false
  let i = start
  let gap = false
  while (i < lines.length) {
    const line = lines[i]
    const m = line.match(RE_LIST)
    if (m && m[1].length === indent && /\d/.test(m[2]) === ordered) {
      if (gap && items.length) loose = true
      gap = false
      const contentIndent = m[0].length
      const body = [line.slice(contentIndent)]
      i++
      while (i < lines.length) {
        const l = lines[i]
        if (!l.trim()) {
          body.push('')
          i++
          continue
        }
        const lead = l.match(/^ */)![0].length
        const mm = l.match(RE_LIST)
        if (lead > indent && lead >= Math.min(contentIndent, indent + 2)) {
          body.push(l.slice(Math.min(lead, contentIndent)))
          i++
          continue
        }
        if (mm && mm[1].length === indent) break
        if (body[body.length - 1] !== '' && !mm && !RE_HEADING.test(l) && !RE_HR.test(l) && !RE_FENCE.test(l) && !RE_QUOTE.test(l)) {
          body.push(l.trim())
          i++
          continue
        }
        break
      }
      while (body.length && body[body.length - 1] === '') {
        body.pop()
        gap = true // the blank lines were consumed; whether the list goes on decides looseness
      }
      // a blank line between paragraphs inside one item also makes the list loose
      if (body.some((l, j) => l === '' && j > 0 && j < body.length - 1 && !RE_LIST.test(body[j + 1] || ''))) loose = true
      items.push(body)
      continue
    }
    break
  }
  // blank lines consumed after the last item belong to no one
  const startNum = ordered ? parseInt(first[2], 10) : 1
  const tag = ordered ? 'ol' : 'ul'
  const lis = items.map((body) => {
    let task = ''
    const tm = body[0].match(/^\[([ xX])\]\s+/)
    if (!ordered && tm) {
      task = `<input type="checkbox" disabled${tm[1] !== ' ' ? ' checked' : ''}> `
      body = [body[0].slice(tm[0].length), ...body.slice(1)]
    }
    return `<li>${task}${blocks(body, !loose)}</li>`
  })
  return { html: `<${tag}${ordered && startNum !== 1 ? ` start="${startNum}"` : ''}>\n${lis.join('\n')}\n</${tag}>`, next: i }
}

/** Converts HTML to markdown by walking the parsed document. Scripts and styles are dropped. */
export function htmlToMarkdown(html: string): string {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  const pres: string[] = []
  const md = walk(doc.body, pres)
  return md
    .replace(/[ \t]+\n/g, (m) => (m.endsWith('  \n') && m.length >= 3 && !m.includes('\t') ? '  \n' : '\n'))
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    // eslint-disable-next-line no-control-regex -- \u0000 and \u0001 mark stashed fragments
    .replace(/\u0000(\d+)\u0001/g, (_, i: string) => pres[Number(i)])
}

const escMd = (s: string) => s.replace(/([\\`*_[\]])/g, '\\$1')
const block = (s: string) => `\n\n${s.trim()}\n\n`
const wrapInline = (mark: string, inner: string) => {
  const m = inner.match(/^(\s*)([\s\S]*?)(\s*)$/)!
  return m[2] ? `${m[1]}${mark}${m[2]}${mark}${m[3]}` : inner
}

function walk(node: Node, pres: string[], inPre = false): string {
  if (node.nodeType === 3) {
    const t = node.textContent || ''
    if (inPre) return t
    const s = escMd(t.replace(/\s+/g, ' '))
    // a paragraph that starts like a heading, quote or list item must not turn into one
    return node.previousSibling ? s : s.replace(/^(\s*)([#>+-]|\d+\.)(?=\s)/, '$1\\$2')
  }
  if (node.nodeType !== 1) return ''
  const el = node as Element
  const tag = el.tagName.toLowerCase()
  const kids = () => [...el.childNodes].map((c) => walk(c, pres, inPre)).join('')
  switch (tag) {
    case 'script':
    case 'style':
    case 'noscript':
    case 'template':
    case 'head':
      return ''
    case 'h1':
    case 'h2':
    case 'h3':
    case 'h4':
    case 'h5':
    case 'h6':
      return block(`${'#'.repeat(Number(tag[1]))} ${kids().replace(/\s+/g, ' ').trim()}`)
    case 'p':
    case 'div':
    case 'section':
    case 'article':
    case 'header':
    case 'footer':
    case 'main':
    case 'aside':
    case 'figure':
    case 'figcaption':
    case 'dl':
    case 'dt':
    case 'dd':
      return block(kids())
    case 'br':
      return '  \n'
    case 'hr':
      return block('---')
    case 'strong':
    case 'b':
      return wrapInline('**', kids())
    case 'em':
    case 'i':
      return wrapInline('*', kids())
    case 'del':
    case 's':
    case 'strike':
      return wrapInline('~~', kids())
    case 'code': {
      if (inPre) return el.textContent || ''
      const t = el.textContent || ''
      const ticks = t.includes('`') ? '``' : '`'
      return t ? `${ticks}${ticks.length > 1 ? ' ' : ''}${t}${ticks.length > 1 ? ' ' : ''}${ticks}` : ''
    }
    case 'pre': {
      const code = el.querySelector('code')
      const lang = (code?.className.match(/language-([\w+#.-]+)/) || [])[1] || ''
      const text = (el.textContent || '').replace(/\n$/, '')
      const fence = text.includes('```') ? '~~~' : '```'
      return block(`\u0000${pres.push(`${fence}${lang}\n${text}\n${fence}`) - 1}\u0001`)
    }
    case 'a': {
      const href = el.getAttribute('href')
      const inner = kids().trim()
      if (!href) return inner
      const title = el.getAttribute('title')
      return `[${inner || href}](${href.replace(/ /g, '%20').replace(/\)/g, '%29')}${title ? ` "${title.replace(/"/g, '\\"')}"` : ''})`
    }
    case 'img': {
      const src = el.getAttribute('src')
      return src ? `![${escMd(el.getAttribute('alt') || '')}](${src.replace(/ /g, '%20')})` : ''
    }
    case 'blockquote':
      return block(
        kids()
          .trim()
          .replace(/\n{3,}/g, '\n\n')
          .split('\n')
          .map((l) => (l ? `> ${l}` : '>'))
          .join('\n'),
      )
    case 'ul':
    case 'ol': {
      const items = [...el.children].filter((c) => c.tagName.toLowerCase() === 'li')
      let n = Number(el.getAttribute('start')) || 1
      const lines = items.map((li) => {
        const marker = tag === 'ol' ? `${n++}. ` : '- '
        const hasP = !!li.querySelector(':scope > p')
        let inner = [...li.childNodes].map((c) => walk(c, pres)).join('').trim().replace(/\n{3,}/g, '\n\n')
        if (!hasP) inner = inner.replace(/\n\n/g, '\n')
        return inner
          .split('\n')
          .map((l, j) => (j === 0 ? marker + l : l ? ' '.repeat(marker.length) + l : ''))
          .join('\n')
      })
      return block(lines.join('\n'))
    }
    case 'table': {
      const rows = [...el.querySelectorAll('tr')].map((tr) => [...tr.children].map((c) => walk(c, pres).replace(/\s+/g, ' ').trim().replace(/\|/g, '\\|')))
      if (!rows.length) return ''
      const width = Math.max(...rows.map((r) => r.length))
      const line = (r: string[]) => `| ${Array.from({ length: width }, (_, j) => r[j] ?? '').join(' | ')} |`
      return block([line(rows[0]), `| ${Array.from({ length: width }, () => '---').join(' | ')} |`, ...rows.slice(1).map(line)].join('\n'))
    }
    default:
      return kids()
  }
}

// ---------------------------------------------------------------- slugs and fancy text

const TRANSLIT: Record<string, string> = { ß: 'ss', æ: 'ae', Æ: 'AE', ø: 'o', Ø: 'O', œ: 'oe', Œ: 'OE', đ: 'd', Đ: 'D', ł: 'l', Ł: 'L', þ: 'th', Þ: 'TH', ð: 'd', Ð: 'D', ı: 'i' }

export function slugify(text: string, o: { sep?: string; lower?: boolean; translit?: boolean; maxLength?: number; ampersand?: boolean } = {}) {
  const sep = o.sep ?? '-'
  let s = text
  if (o.ampersand !== false) s = s.replace(/&/g, ' and ')
  s = s.replace(/['\u2019]/g, '')
  if (o.translit !== false)
    s = s
      .replace(/[ßæÆøØœŒđĐłŁþÞðÐı]/g, (c) => TRANSLIT[c])
      .normalize('NFKD')
      .replace(/\p{M}/gu, '')
  if (o.lower !== false) s = s.toLocaleLowerCase()
  const word = o.translit !== false ? /[a-zA-Z0-9]+/g : /[\p{L}\p{N}]+/gu
  let out = (s.match(word) || []).join(sep)
  const max = o.maxLength || 0
  if (max > 0 && out.length > max) {
    const cut = out.slice(0, max + sep.length)
    const at = sep ? cut.lastIndexOf(sep) : -1
    out = at > 0 ? cut.slice(0, at) : out.slice(0, max)
  }
  return out
}

const mathAlpha = (upper: number, lower: number, digits?: number, except: Record<string, number> = {}) => (c: string) => {
  if (except[c]) return String.fromCodePoint(except[c])
  const code = c.charCodeAt(0)
  if (c >= 'A' && c <= 'Z') return String.fromCodePoint(upper + code - 65)
  if (c >= 'a' && c <= 'z') return String.fromCodePoint(lower + code - 97)
  if (digits && c >= '0' && c <= '9') return String.fromCodePoint(digits + code - 48)
  return c
}

const fromPairs = (from: string, to: string[]) => {
  const map: Record<string, string> = {}
  ;[...from].forEach((c, i) => (map[c] = to[i]))
  return (c: string) => map[c] ?? c
}

const SMALL_CAPS = fromPairs('abcdefghijklmnopqrstuvwxyz', [...'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ'])
const UPSIDE = fromPairs("abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,'\"?!()[]{}<>_&;", [
  ...'ɐqɔpǝɟƃɥᴉɾʞlɯuodbɹsʇnʌʍxʎz∀ᗺƆᗡƎℲ⅁HIſʞ˥WNOԀΌᴚS⊥∩ΛMX⅄Z0ƖᄅƐㄣϛ9ㄥ86˙\'',
  ',',
  '„',
  '¿',
  '¡',
  ')',
  '(',
  ']',
  '[',
  '}',
  '{',
  '>',
  '<',
  '‾',
  '⅋',
  '؛',
])

export const FANCY_STYLES: [label: string, fn: (text: string) => string][] = [
  ['Bold', (t) => [...t].map(mathAlpha(0x1d400, 0x1d41a, 0x1d7ce)).join('')],
  ['Italic', (t) => [...t].map(mathAlpha(0x1d434, 0x1d44e, undefined, { h: 0x210e })).join('')],
  ['Bold italic', (t) => [...t].map(mathAlpha(0x1d468, 0x1d482, 0x1d7ce)).join('')],
  ['Script', (t) => [...t].map(mathAlpha(0x1d49c, 0x1d4b6, undefined, { B: 0x212c, E: 0x2130, F: 0x2131, H: 0x210b, I: 0x2110, L: 0x2112, M: 0x2133, R: 0x211b, e: 0x212f, g: 0x210a, o: 0x2134 })).join('')],
  ['Fraktur', (t) => [...t].map(mathAlpha(0x1d504, 0x1d51e, undefined, { C: 0x212d, H: 0x210c, I: 0x2111, R: 0x211c, Z: 0x2128 })).join('')],
  ['Double-struck', (t) => [...t].map(mathAlpha(0x1d538, 0x1d552, 0x1d7d8, { C: 0x2102, H: 0x210d, N: 0x2115, P: 0x2119, Q: 0x211a, R: 0x211d, Z: 0x2124 })).join('')],
  ['Monospace', (t) => [...t].map(mathAlpha(0x1d670, 0x1d68a, 0x1d7f6)).join('')],
  ['Small caps', (t) => [...t].map(SMALL_CAPS).join('')],
  [
    'Circled',
    (t) =>
      [...t]
        .map((c) => (c === '0' ? '\u24ea' : c >= '1' && c <= '9' ? String.fromCodePoint(0x2460 + c.charCodeAt(0) - 49) : mathAlpha(0x24b6, 0x24d0)(c)))
        .join(''),
  ],
  ['Squared', (t) => [...t].map((c) => (/[a-z]/i.test(c) ? String.fromCodePoint(0x1f130 + c.toUpperCase().charCodeAt(0) - 65) : c)).join('')],
  [
    'Upside down',
    (t) =>
      t
        .split('\n')
        .reverse()
        .map((l) => graphemes(l).reverse().map(UPSIDE).join(''))
        .join('\n'),
  ],
  ['Strikethrough', (t) => graphemes(t).map((g) => (/\s/.test(g) ? g : `${g}\u0336`)).join('')],
]

// ---------------------------------------------------------------- lorem ipsum

const LOREM_WORDS =
  'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum curabitur pretium tincidunt lacus nunc pulvinar sapien ligula viverra porta mauris vitae ultricies leo integer malesuada fames ac turpis egestas maecenas pharetra convallis posuere morbi tristique senectus netus fermentum iaculis eu vel risus commodo viverra aliquet eget nibh praesent semper feugiat nisl purus gravida quam pellentesque nec augue faucibus interdum massa vulputate odio ornare arcu dui accumsan sodales neque volutpat blandit cursus mattis molestie'.split(
    ' ',
  )
const LOREM_START = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit'

export function lorem(unit: string, count: number, startWithLorem: boolean, rnd: () => number = Math.random) {
  const n = Math.max(1, Math.min(Math.floor(count) || 1, unit === 'words' ? 10000 : unit === 'sentences' ? 2000 : 200))
  const pick = () => LOREM_WORDS[Math.floor(rnd() * LOREM_WORDS.length)]
  const between = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1))
  const sentence = () => {
    const words = Array.from({ length: between(6, 16) }, pick)
    if (words.length > 9 && rnd() < 0.4) words[between(3, words.length - 4)] += ','
    const s = words.join(' ')
    return s.charAt(0).toUpperCase() + s.slice(1) + '.'
  }
  let first = startWithLorem
  const firstSentence = () => {
    if (!first) return sentence()
    first = false
    const tail = Array.from({ length: between(2, 8) }, pick).join(' ')
    return `${LOREM_START} ${tail}.`
  }
  if (unit === 'words') {
    const words = Array.from({ length: n }, pick)
    if (startWithLorem) 'lorem ipsum dolor sit amet'.split(' ').slice(0, n).forEach((w, i) => (words[i] = w))
    const s = words.join(' ')
    return s.charAt(0).toUpperCase() + s.slice(1) + '.'
  }
  if (unit === 'sentences') return Array.from({ length: n }, firstSentence).join(' ')
  return Array.from({ length: n }, () => Array.from({ length: between(4, 7) }, firstSentence).join(' ')).join('\n\n')
}

// ---------------------------------------------------------------- specs

const SAMPLE_LINES = 'banana\nApple\ncherry\nbanana\n  apple  \nitem 10\nitem 2\n\nCherry\nitem 1'

const pre = (text: string) => `<pre style="white-space:pre-wrap;overflow-wrap:anywhere">${escapeHtml(text)}</pre>`

const replaceOutput = (text: string, count: number): KitOutput => ({
  type: 'html',
  html: `<p><strong>${fmt(count)} replacement${count === 1 ? '' : 's'}</strong></p>${pre(text)}`,
  text,
  filename: 'result.html',
})

const extractSpec = (slug: string, kind: 'emails' | 'urls' | 'numbers', sample: string, what: string): KitSpec => ({
  slug,
  input: { kind: 'text', placeholder: `Paste text that contains ${what}…`, sample },
  live: true,
  fields: [
    { key: 'dedupe', label: 'Remove duplicates', type: 'checkbox', default: true },
    { key: 'sort', label: 'Sort the list', type: 'checkbox', default: false },
    ...(kind === 'numbers' ? [{ key: 'plain', label: 'Drop thousands separators (1,250 becomes 1250)', type: 'checkbox' as const, default: false }] : []),
  ],
  run: ({ text, opts }) => {
    let found = extract(text, kind, { dedupe: bool(opts, 'dedupe'), plainNumbers: bool(opts, 'plain') })
    if (!found.length) return { type: 'empty', message: `No ${what} found in this text.` }
    if (bool(opts, 'sort')) found = kind === 'numbers' ? found.sort((a, b) => Number(a.replace(/,/g, '')) - Number(b.replace(/,/g, ''))) : found.sort(new Intl.Collator(undefined, { sensitivity: 'base' }).compare)
    return { type: 'text', text: found.join('\n'), filename: `${kind}.txt` }
  },
})

export const SPECS: KitSpec[] = [
  {
    slug: 'word-counter',
    input: { kind: 'text', placeholder: 'Paste or type your text…', sample: 'The quick brown fox jumps over the lazy dog. It barely noticed.\n\nA second paragraph, short and sweet!' },
    live: true,
    fields: [
      { key: 'wpm', label: 'Reading speed', type: 'number', default: 238, min: 50, max: 1000, suffix: 'words/min', help: 'About 238 words a minute is typical for adults reading silently.' },
      { key: 'spm', label: 'Speaking speed', type: 'number', default: 140, min: 50, max: 400, suffix: 'words/min' },
    ],
    run: ({ text, opts }) => {
      const c = countText(text)
      const wpm = Math.max(1, Number(opts.wpm) || 238)
      const spm = Math.max(1, Number(opts.spm) || 140)
      return {
        type: 'rows',
        headline: `${c.words.toLocaleString('en-US')} word${c.words === 1 ? '' : 's'}`,
        rows: [
          ['Characters', c.chars.toLocaleString('en-US')],
          ['Characters without spaces', c.charsNoSpaces.toLocaleString('en-US')],
          ['Sentences', c.sentences.toLocaleString('en-US')],
          ['Paragraphs', c.paragraphs.toLocaleString('en-US')],
          ['Lines', c.lines.toLocaleString('en-US')],
          ['Reading time', duration(c.words / wpm)],
          ['Speaking time', duration(c.words / spm)],
        ],
      }
    },
  },
  {
    slug: 'case-converter',
    input: { kind: 'text', sample: 'the quick brown fox jumps over the lazy dog' },
    live: true,
    fields: [
      {
        key: 'mode',
        label: 'Convert to',
        type: 'select',
        default: 'title',
        options: [
          ['upper', 'UPPER CASE'],
          ['lower', 'lower case'],
          ['title', 'Title Case'],
          ['sentence', 'Sentence case'],
          ['camel', 'camelCase'],
          ['pascal', 'PascalCase'],
          ['snake', 'snake_case'],
          ['constant', 'CONSTANT_CASE'],
          ['kebab', 'kebab-case'],
          ['dot', 'dot.case'],
          ['alternating', 'aLtErNaTiNg'],
          ['inverse', 'iNVERSE cASE'],
        ],
      },
    ],
    run: ({ text, opts }) => ({ type: 'text', text: convertCase(text, str(opts, 'mode')), mono: false }),
  },
  {
    slug: 'character-counter',
    input: { kind: 'text', placeholder: 'Paste or type your text…', sample: 'Free PDF and text tools that run in your browser. Nothing is uploaded. Try it at https://example.com/tools 🚀' },
    live: true,
    run: ({ text }) => {
      const c = countText(text)
      const g = graphemes(text).length
      const sms = smsInfo(text)
      return {
        type: 'rows',
        headline: `${fmt(g)} character${g === 1 ? '' : 's'}`,
        rows: [
          ['Characters without spaces', fmt(graphemes(text.replace(/\s/g, '')).length)],
          ['Words', fmt(c.words)],
          ['Lines', fmt(c.lines)],
          ['UTF-8 bytes', fmt(utf8Bytes(text))],
          ['X post (counted the X way)', against(xLength(text), 280)],
          ['Threads post', against(g, 500)],
          ['Instagram caption', against(g, 2200)],
          ['Page title for search', against(g, 60)],
          ['Meta description', against(g, 160)],
          ['SMS', `${fmt(sms.segments)} message${sms.segments === 1 ? '' : 's'}, ${sms.encoding}, ${fmt(sms.units)} of ${fmt(sms.segments > 1 ? sms.segments * sms.perSegment : sms.perSegment)}`],
        ],
        note: 'Characters are counted as you see them, so an emoji with a skin tone is one. X counts every link as 23 and most emoji and Asian characters as 2. One SMS holds 160 plain characters, or 70 once an emoji or other special character forces Unicode.',
      }
    },
  },
  {
    slug: 'remove-duplicate-lines',
    input: { kind: 'text', placeholder: 'One item per line…', sample: SAMPLE_LINES },
    live: true,
    fields: [
      { key: 'ignoreCase', label: 'Ignore upper and lower case', type: 'checkbox', default: true },
      { key: 'trim', label: 'Ignore spaces at the start and end', type: 'checkbox', default: true },
      { key: 'removeEmpty', label: 'Remove empty lines', type: 'checkbox', default: true },
      { key: 'keepOrder', label: 'Keep the original order', type: 'checkbox', default: true, help: 'Untick to sort what is left from A to Z.' },
    ],
    run: ({ text, opts }) => {
      const r = removeDuplicateLines(text, { ignoreCase: bool(opts, 'ignoreCase'), trim: bool(opts, 'trim'), removeEmpty: bool(opts, 'removeEmpty'), keepOrder: bool(opts, 'keepOrder') })
      return { type: 'html', html: `<p><strong>${fmt(r.kept)} line${r.kept === 1 ? '' : 's'} kept, ${fmt(r.removed)} removed</strong></p>${pre(r.text)}`, text: r.text, filename: 'unique-lines.html' }
    },
  },
  {
    slug: 'sort-lines',
    input: { kind: 'text', placeholder: 'One item per line…', sample: SAMPLE_LINES },
    live: true,
    fields: [
      {
        key: 'mode',
        label: 'Sort',
        type: 'select',
        default: 'az',
        options: [
          ['az', 'A to Z'],
          ['za', 'Z to A'],
          ['natural', 'Natural, numbers in order (2 before 10)'],
          ['natural-desc', 'Natural, reversed'],
          ['length', 'Shortest first'],
          ['length-desc', 'Longest first'],
          ['reverse', 'Reverse the current order'],
          ['shuffle', 'Shuffle randomly'],
        ],
      },
      { key: 'ignoreCase', label: 'Ignore upper and lower case', type: 'checkbox', default: true, show: (o) => !['reverse', 'shuffle'].includes(String(o.mode)) },
      { key: 'removeEmpty', label: 'Remove empty lines', type: 'checkbox', default: true },
    ],
    run: ({ text, opts }) => ({ type: 'text', text: sortLines(text, str(opts, 'mode'), { ignoreCase: bool(opts, 'ignoreCase'), removeEmpty: bool(opts, 'removeEmpty') }), filename: 'sorted.txt' }),
  },
  {
    slug: 'text-cleaner',
    input: { kind: 'text', placeholder: 'Paste messy text…', sample: '  “Smart quotes”   and   extra   spaces  \n\n\n   Lines with  trailing spaces     \nIt\u2019s\u00a0a\u200b test.  ' },
    live: true,
    fields: [
      { key: 'trim', label: 'Trim spaces at the start and end of lines', type: 'checkbox', default: true },
      { key: 'spaces', label: 'Collapse repeated spaces', type: 'checkbox', default: true },
      { key: 'empty', label: 'Remove empty lines', type: 'checkbox', default: true },
      { key: 'quotes', label: 'Straighten smart quotes', type: 'checkbox', default: true },
      { key: 'invisible', label: 'Remove invisible characters and odd spaces', type: 'checkbox', default: true, help: 'Zero-width spaces, soft hyphens and non-breaking spaces, which often come along when you copy from the web or a PDF.' },
      { key: 'lineBreaks', label: 'Remove line breaks (join into one paragraph)', type: 'checkbox', default: false },
      { key: 'stripHtml', label: 'Strip HTML tags', type: 'checkbox', default: false },
    ],
    run: ({ text, opts }) => ({
      type: 'text',
      text: cleanText(text, { trim: bool(opts, 'trim'), spaces: bool(opts, 'spaces'), empty: bool(opts, 'empty'), quotes: bool(opts, 'quotes'), invisible: bool(opts, 'invisible'), lineBreaks: bool(opts, 'lineBreaks'), stripHtml: bool(opts, 'stripHtml') }),
      mono: false,
      filename: 'clean.txt',
    }),
  },
  {
    slug: 'find-and-replace',
    input: { kind: 'text', placeholder: 'Paste the text to change…', sample: 'Contact us at sales@example.com or support@example.com.\nThe colour of the sky is blue; the colour of grass is green.' },
    live: true,
    fields: [
      { key: 'find', label: 'Find', type: 'text', default: 'colour', placeholder: 'Text or pattern to find' },
      { key: 'replace', label: 'Replace with', type: 'text', default: 'color', placeholder: 'Leave empty to delete matches' },
      { key: 'caseSensitive', label: 'Match upper and lower case exactly', type: 'checkbox', default: false },
      { key: 'wholeWord', label: 'Whole words only', type: 'checkbox', default: false },
      { key: 'regex', label: 'Use a regular expression', type: 'checkbox', default: false, help: 'With this on, $1 puts back a captured group, and \\n or \\t in the replacement become a line break or a tab.' },
    ],
    run: ({ text, opts }) => {
      const r = findReplace(text, str(opts, 'find'), str(opts, 'replace'), { regex: bool(opts, 'regex'), caseSensitive: bool(opts, 'caseSensitive'), wholeWord: bool(opts, 'wholeWord') })
      return replaceOutput(r.text, r.count)
    },
  },
  {
    slug: 'text-diff',
    input: {
      kind: 'two-texts',
      labels: ['Original text', 'Changed text'],
      samples: ['Milk\nEggs\nBread\nButter\nApples\nCoffee', 'Milk\nEggs\nSourdough bread\nButter\nCoffee\nTea'],
    },
    live: true,
    fields: [
      { key: 'ignoreCase', label: 'Ignore upper and lower case', type: 'checkbox', default: false },
      { key: 'ignoreSpace', label: 'Ignore differences in spacing', type: 'checkbox', default: false },
      { key: 'all', label: 'Show unchanged lines', type: 'checkbox', default: true, help: 'Untick to show only the changes with two lines around each.' },
    ],
    run: ({ text, text2, opts }) => {
      const norm = (s: string) => {
        let t = s
        if (bool(opts, 'ignoreSpace')) t = t.replace(/\s+/g, ' ').trim()
        if (bool(opts, 'ignoreCase')) t = t.toLocaleLowerCase()
        return t
      }
      const a = text ? splitLines(text) : []
      const b = text2 ? splitLines(text2) : []
      const d = diffLines(a, b, (x, y) => norm(x) === norm(y))
      const added = d.filter((l) => l.op === '+').length
      const removed = d.filter((l) => l.op === '-').length
      const shown = bool(opts, 'all') ? d : withContext(d, 2)
      const bg = { '+': 'rgba(34,197,94,.18)', '-': 'rgba(239,68,68,.18)', ' ': 'transparent' }
      const rows = shown
        .map((l) => (l ? `<div style="background:${bg[l.op]};padding:0 .4rem">${l.op === ' ' ? '&nbsp;' : l.op} ${escapeHtml(l.text) || '&nbsp;'}</div>` : '<div style="opacity:.6;padding:0 .4rem">&hellip;</div>'))
        .join('')
      const summary = added || removed ? `${fmt(added)} line${added === 1 ? '' : 's'} added, ${fmt(removed)} removed, ${fmt(d.length - added - removed)} unchanged` : 'The two texts are the same'
      const plain = shown.map((l) => (l ? `${l.op} ${l.text}` : '...')).join('\n')
      return { type: 'html', html: `<p><strong>${summary}</strong></p><div style="font-family:var(--font-mono),monospace;font-size:.85rem;white-space:pre-wrap;overflow-wrap:anywhere">${rows}</div>`, text: plain, filename: 'diff.html' }
    },
  },
  {
    slug: 'lorem-ipsum',
    input: { kind: 'none' },
    action: 'Generate text',
    fields: [
      {
        key: 'unit',
        label: 'Generate',
        type: 'select',
        default: 'paragraphs',
        options: [
          ['paragraphs', 'Paragraphs'],
          ['sentences', 'Sentences'],
          ['words', 'Words'],
        ],
      },
      { key: 'count', label: 'How many', type: 'number', default: 3, min: 1, max: 10000, step: 1 },
      { key: 'start', label: 'Start with "Lorem ipsum dolor sit amet"', type: 'checkbox', default: true },
      { key: 'html', label: 'Wrap paragraphs in <p> tags', type: 'checkbox', default: false, show: (o) => o.unit === 'paragraphs' },
    ],
    run: ({ opts }) => {
      let text = lorem(str(opts, 'unit'), num(opts, 'count'), bool(opts, 'start'))
      if (str(opts, 'unit') === 'paragraphs' && bool(opts, 'html'))
        text = text
          .split('\n\n')
          .map((p) => `<p>${p}</p>`)
          .join('\n')
      return { type: 'text', text, mono: false, filename: 'lorem-ipsum.txt' }
    },
  },
  {
    slug: 'reverse-text',
    input: { kind: 'text', sample: 'Was it a car or a cat I saw?\nSecond line here' },
    live: true,
    fields: [
      {
        key: 'mode',
        label: 'Reverse',
        type: 'select',
        default: 'chars',
        options: [
          ['chars', 'Every character (mirror the whole text)'],
          ['words', 'The order of words on each line'],
          ['each-word', 'The letters inside each word'],
          ['lines', 'The order of lines'],
        ],
      },
    ],
    run: ({ text, opts }) => ({ type: 'text', text: reverseText(text, str(opts, 'mode')), mono: false }),
  },
  {
    slug: 'add-line-numbers',
    input: { kind: 'text', sample: 'First line\nSecond line\n\nFourth line, after a gap\nFifth line' },
    live: true,
    fields: [
      { key: 'start', label: 'Start at', type: 'number', default: 1, step: 1 },
      {
        key: 'sep',
        label: 'After the number',
        type: 'select',
        default: '. ',
        options: [
          ['. ', '1. (full stop and space)'],
          [') ', '1) (bracket)'],
          [': ', '1: (colon)'],
          [' - ', '1 - (hyphen)'],
          ['\t', 'Tab'],
          [' ', 'Space'],
          ['', 'Nothing'],
        ],
      },
      { key: 'skipEmpty', label: 'Skip empty lines', type: 'checkbox', default: true },
      { key: 'pad', label: 'Line up the numbers (pad with spaces)', type: 'checkbox', default: false },
    ],
    run: ({ text, opts }) => ({ type: 'text', text: addLineNumbers(text, { start: num(opts, 'start'), sep: str(opts, 'sep'), skipEmpty: bool(opts, 'skipEmpty'), pad: bool(opts, 'pad') }), filename: 'numbered.txt' }),
  },
  extractSpec('extract-emails', 'emails', 'Write to Ana (ana.lopez@example.com) or to the team at team@example.org.\nOld address: ANA.LOPEZ@example.com, do not use.', 'email addresses'),
  extractSpec('extract-urls', 'urls', 'Read the guide at https://example.com/guide?page=2. Mirror: www.example.org/docs, and (see https://example.net/a_(b)).', 'links'),
  extractSpec('extract-numbers', 'numbers', 'Invoice 2024-117: 3 items at 1,250.50 each, discount -15, total 3,736.50. Call 555 0199.', 'numbers'),
  {
    slug: 'word-frequency',
    input: { kind: 'text', placeholder: 'Paste an article, an essay or any text…', sample: 'The cat sat on the mat. The cat was happy, and the mat was warm. A happy cat is a quiet cat.' },
    live: true,
    fields: [
      { key: 'stop', label: 'Ignore common words (the, and, of…)', type: 'checkbox', default: true, help: 'Uses a list of common English words.' },
      { key: 'min', label: 'Shortest word to count', type: 'number', default: 1, min: 1, max: 20, step: 1, suffix: 'letters' },
    ],
    run: ({ text, opts }) => {
      const r = wordFrequency(text, { stopWords: bool(opts, 'stop'), minLength: num(opts, 'min') })
      if (!r.rows.length) return { type: 'empty', message: 'No words left to count with these settings.' }
      return { type: 'table', head: ['Word', 'Count', 'Percent'], body: r.rows.map(([w, c]) => [w, String(c), `${((c / r.total) * 100).toFixed(2)}%`]), filename: 'word-frequency.csv' }
    },
  },
  {
    slug: 'markdown-to-html',
    input: {
      kind: 'text',
      placeholder: 'Paste markdown…',
      sample: '# Release notes\n\nVersion **2.1** is out. Read the [full guide](https://example.com/guide).\n\n## What changed\n\n- Faster *exports*\n- New `--quiet` flag\n  - works with every command\n\n1. Update\n2. Restart\n\n> Back up your files first.\n\n| Plan | Price |\n| --- | ---: |\n| Free | $0 |\n| Pro | $8 |\n\n```js\nconsole.log("done")\n```',
    },
    live: true,
    run: ({ text }) => ({ type: 'html', html: markdownToHtml(text), filename: 'document.html' }),
  },
  {
    slug: 'html-to-markdown',
    input: { kind: 'text', placeholder: 'Paste HTML…', sample: '<h1>Welcome</h1>\n<p>This is <strong>bold</strong>, this is <em>italic</em> and this is <a href="https://example.com">a link</a>.</p>\n<ul><li>One</li><li>Two<ul><li>Two point one</li></ul></li></ul>\n<pre><code class="language-js">let x = 1</code></pre>\n<table><tr><th>Name</th><th>Age</th></tr><tr><td>Ana</td><td>31</td></tr></table>' },
    live: true,
    run: ({ text }) => ({ type: 'text', text: htmlToMarkdown(text), filename: 'document.md' }),
  },
  {
    slug: 'strip-html-tags',
    input: { kind: 'text', placeholder: 'Paste HTML…', sample: '<div class="post"><h2>Hello &amp; welcome</h2><p>First paragraph with <a href="#">a link</a>.</p><script>track()</script><ul><li>One</li><li>Two</li></ul></div>' },
    live: true,
    fields: [
      { key: 'breaks', label: 'Keep paragraphs and line breaks', type: 'checkbox', default: true },
      { key: 'decode', label: 'Turn entities like &amp;amp; into characters', type: 'checkbox', default: true },
    ],
    run: ({ text, opts }) => ({ type: 'text', text: stripHtml(text, { keepBreaks: bool(opts, 'breaks'), decode: bool(opts, 'decode') }), mono: false, filename: 'text.txt' }),
  },
  {
    slug: 'slug-generator',
    input: { kind: 'text', placeholder: 'One title per line…', sample: '10 Tips for Café Owners & Baristas!\nWhy Straße Names Matter in 2025' },
    live: true,
    fields: [
      {
        key: 'sep',
        label: 'Separator',
        type: 'select',
        default: '-',
        options: [
          ['-', 'Hyphen (best for web addresses)'],
          ['_', 'Underscore'],
          ['.', 'Full stop'],
          ['', 'None'],
        ],
      },
      { key: 'lower', label: 'Lower case', type: 'checkbox', default: true },
      { key: 'translit', label: 'Turn accented letters into plain ones (é becomes e)', type: 'checkbox', default: true, help: 'Untick to keep letters from any alphabet, such as Cyrillic or Greek.' },
      { key: 'amp', label: 'Write & as "and"', type: 'checkbox', default: true },
      { key: 'max', label: 'Maximum length', type: 'number', default: 0, min: 0, max: 200, step: 1, suffix: 'chars', help: '0 means no limit. Cuts at a word break.' },
    ],
    run: ({ text, opts }) => ({
      type: 'text',
      text: splitLines(text)
        .map((l) => slugify(l, { sep: str(opts, 'sep'), lower: bool(opts, 'lower'), translit: bool(opts, 'translit'), ampersand: bool(opts, 'amp'), maxLength: num(opts, 'max') }))
        .join('\n'),
    }),
  },
  {
    slug: 'fancy-text-generator',
    input: { kind: 'text', placeholder: 'Type a name, a bio line or a caption…', sample: 'Hello World 2025', rows: 3 },
    live: true,
    run: ({ text }) => {
      if (text.length > 5000) throw new KitError('Keep it under 5,000 characters. Fancy text is meant for names, bios and short captions.')
      return { type: 'rows', rows: FANCY_STYLES.map(([label, fn]) => [label, fn(text)]), note: 'These are real Unicode characters, so they paste anywhere. Screen readers may spell them out letter by letter, and some apps do not have every symbol, so keep them for short decorative text.' }
    },
  },
  {
    slug: 'text-repeater',
    input: { kind: 'text', placeholder: 'Text to repeat…', sample: 'Hello!', rows: 4 },
    live: true,
    fields: [
      { key: 'times', label: 'Repeat', type: 'number', default: 10, min: 1, max: 100000, step: 1, suffix: 'times' },
      {
        key: 'sep',
        label: 'Between each copy',
        type: 'select',
        default: 'newline',
        options: [
          ['newline', 'New line'],
          ['space', 'Space'],
          ['none', 'Nothing'],
          ['comma', 'Comma and space'],
          ['custom', 'Something else'],
        ],
      },
      { key: 'custom', label: 'Your separator', type: 'text', default: ' | ', help: 'Type \\n for a line break or \\t for a tab.', show: (o) => o.sep === 'custom' },
    ],
    run: ({ text, opts }) => {
      const seps: Record<string, string> = { newline: '\n', space: ' ', none: '', comma: ', ' }
      const sep = str(opts, 'sep') === 'custom' ? unescapeSep(str(opts, 'custom')) : (seps[str(opts, 'sep')] ?? '\n')
      return { type: 'text', text: repeatText(text, num(opts, 'times'), sep), mono: false, filename: 'repeated.txt' }
    },
  },
]
