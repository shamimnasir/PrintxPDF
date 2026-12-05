import { bool, KitError, num, str, type KitField, type KitRow, type KitSpec } from '../types'

// Developer tools. Every helper below is pure and exported so the tests can pin its behaviour;
// the specs at the bottom only read options and shape the output.

// ---------------------------------------------------------------- bytes and text

const enc = new TextEncoder()

/** Decodes bytes as UTF-8, or throws a KitError naming `what` when they are not valid text. */
function utf8(bytes: Uint8Array, what: string): string {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    throw new KitError(`${what} decoded to ${bytes.length.toLocaleString('en-US')} bytes that are not readable text (it is probably a file or binary data).`)
  }
}

// ---------------------------------------------------------------- base64

export function base64Encode(text: string, urlSafe = false): string {
  const bytes = enc.encode(text)
  let bin = ''
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  const b64 = btoa(bin)
  return urlSafe ? b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') : b64
}

/** Accepts standard or URL-safe Base64, with or without padding and line breaks. */
export function base64ToBytes(input: string): Uint8Array {
  let s = input.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/')
  if (/[^A-Za-z0-9+/=]/.test(s)) throw new KitError('That is not Base64: it contains characters outside A to Z, a to z, 0 to 9, +, /, - and _.')
  s = s.replace(/=+$/, '')
  if (s.length % 4 === 1) throw new KitError('That Base64 is cut short: its length is one character too long or too short.')
  s += '='.repeat((4 - (s.length % 4)) % 4)
  const bin = atob(s)
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

export const base64Decode = (input: string) => utf8(base64ToBytes(input), 'That Base64')

// ---------------------------------------------------------------- URL encoding

export function urlEncode(text: string, scope: 'component' | 'full'): string {
  return scope === 'full' ? encodeURI(text) : encodeURIComponent(text)
}

export function urlDecode(text: string, plusAsSpace = false): string {
  const s = plusAsSpace ? text.replace(/\+/g, ' ') : text
  try {
    return decodeURIComponent(s)
  } catch {
    const bad = s.match(/%(?![0-9a-fA-F]{2})..?|%[0-9a-fA-F]{2}/g)
    throw new KitError(`That text has a broken percent code${bad ? ` near "${bad[0]}"` : ''}. Each % must be followed by two hex digits that form valid UTF-8.`)
  }
}

// ---------------------------------------------------------------- HTML entities

const NAMED: Record<string, string> = {
  '&': 'amp', '<': 'lt', '>': 'gt', '"': 'quot', "'": 'apos', '\u00a0': 'nbsp', '\u00a9': 'copy', '\u00ae': 'reg', '\u2122': 'trade',
  '\u20ac': 'euro', '\u00a3': 'pound', '\u00a5': 'yen', '\u00a2': 'cent', '\u00a7': 'sect', '\u00b0': 'deg', '\u00b1': 'plusmn',
  '\u00d7': 'times', '\u00f7': 'divide', '\u00b5': 'micro', '\u00b6': 'para', '\u00b7': 'middot', '\u00ab': 'laquo', '\u00bb': 'raquo',
  '\u2013': 'ndash', '\u2014': 'mdash', '\u2018': 'lsquo', '\u2019': 'rsquo', '\u201c': 'ldquo', '\u201d': 'rdquo', '\u2026': 'hellip',
  '\u2022': 'bull', '\u2020': 'dagger', '\u2030': 'permil', '\u2190': 'larr', '\u2192': 'rarr', '\u2191': 'uarr', '\u2193': 'darr',
  '\u2264': 'le', '\u2265': 'ge', '\u2260': 'ne', '\u221e': 'infin', '\u00bd': 'frac12', '\u00bc': 'frac14', '\u00be': 'frac34',
  '\u00e9': 'eacute', '\u00e8': 'egrave', '\u00e0': 'agrave', '\u00e1': 'aacute', '\u00f1': 'ntilde', '\u00fc': 'uuml', '\u00f6': 'ouml',
  '\u00e4': 'auml', '\u00df': 'szlig', '\u00e7': 'ccedil', '\u00bf': 'iquest', '\u00a1': 'iexcl',
}

/** `scope` minimal escapes only the five markup characters; `all` also escapes every non-ASCII character. */
export function htmlEncode(text: string, scope: 'minimal' | 'all', style: 'named' | 'decimal' | 'hex'): string {
  let out = ''
  for (const ch of text) {
    const cp = ch.codePointAt(0)!
    const markup = ch === '&' || ch === '<' || ch === '>' || ch === '"' || ch === "'"
    if (!markup && (scope === 'minimal' || cp < 128)) {
      out += ch
      continue
    }
    if (style === 'named' && NAMED[ch]) out += `&${NAMED[ch]};`
    else if (style === 'hex') out += `&#x${cp.toString(16).toUpperCase()};`
    else out += `&#${cp};`
  }
  return out
}

/** Decodes every HTML5 named and numeric entity. A textarea parses its content as text, so tags stay text and nothing runs. */
export function htmlDecode(text: string): string {
  if (typeof document !== 'undefined') {
    const t = document.createElement('textarea')
    t.innerHTML = text
    return t.value
  }
  const rev = Object.fromEntries(Object.entries(NAMED).map(([k, v]) => [v, k]))
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]*);/gi, (m, e: string) =>
    e[0] === '#' ? String.fromCodePoint(parseInt(e[1].toLowerCase() === 'x' ? e.slice(2) : e.slice(1), e[1].toLowerCase() === 'x' ? 16 : 10)) : (rev[e] ?? m),
  )
}

// ---------------------------------------------------------------- JWT

export function decodeJwt(token: string, now = Date.now()) {
  const parts = token.trim().replace(/^Bearer\s+/i, '').split('.')
  if (parts.length !== 3 && parts.length !== 5) throw new KitError('A JWT has three parts separated by dots (header.payload.signature). This has ' + parts.length + '.')
  if (parts.length === 5) throw new KitError('This looks like an encrypted JWT (JWE, five parts). Its payload cannot be read without the key.')
  const part = (s: string, name: string) => {
    let json: string
    try {
      json = utf8(base64ToBytes(s), `The ${name}`)
    } catch (e) {
      throw e instanceof KitError ? new KitError(`The ${name} is not valid Base64URL.`) : e
    }
    try {
      return JSON.parse(json) as Record<string, unknown>
    } catch {
      throw new KitError(`The ${name} decoded, but it is not JSON.`)
    }
  }
  const header = part(parts[0], 'header')
  const payload = part(parts[1], 'payload')
  const times: KitRow[] = []
  const nowS = now / 1000
  for (const [k, label] of [['iat', 'Issued at'], ['nbf', 'Not valid before'], ['exp', 'Expires']] as const) {
    const v = payload[k]
    if (typeof v === 'number') times.push([`${label} (${k})`, `${new Date(v * 1000).toISOString().replace('.000Z', 'Z')} (${relative(v - nowS)})`])
  }
  const exp = typeof payload.exp === 'number' ? payload.exp : null
  const nbf = typeof payload.nbf === 'number' ? payload.nbf : null
  const status = exp !== null && exp <= nowS ? 'Expired' : nbf !== null && nbf > nowS ? 'Not valid yet' : exp !== null ? 'Not expired' : 'No expiry set'
  return { header, payload, signature: parts[2], times, status }
}

/** "in 3 hours" or "2 days ago" for a difference in seconds. */
export function relative(diffSeconds: number): string {
  const a = Math.abs(diffSeconds)
  const units: [number, string][] = [[31557600, 'year'], [2629800, 'month'], [86400, 'day'], [3600, 'hour'], [60, 'minute'], [1, 'second']]
  if (a < 1) return 'now'
  const [size, name] = units.find(([s]) => a >= s)!
  const n = Math.floor(a / size)
  const t = `${n} ${name}${n === 1 ? '' : 's'}`
  return diffSeconds > 0 ? `in ${t}` : `${t} ago`
}

// ---------------------------------------------------------------- UUID

const hex = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('')
const dashed = (h: string) => `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`

export function uuidV4(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  const b = crypto.getRandomValues(new Uint8Array(16))
  b[6] = (b[6] & 0x0f) | 0x40
  b[8] = (b[8] & 0x3f) | 0x80
  return dashed(hex(b))
}

/** RFC 9562 version 7: 48-bit Unix milliseconds, then random bits. A 12-bit counter keeps a batch in order within one millisecond. */
export function uuidV7Batch(count: number, nowMs = Date.now()): string[] {
  const out: string[] = []
  let ms = nowMs
  let counter = crypto.getRandomValues(new Uint16Array(1))[0] & 0x7ff
  for (let i = 0; i < count; i++) {
    if (i > 0 && ++counter > 0xfff) {
      ms++
      counter = 0
    }
    const b = crypto.getRandomValues(new Uint8Array(16))
    let t = ms
    for (let k = 5; k >= 0; k--) {
      b[k] = t % 256
      t = Math.floor(t / 256)
    }
    b[6] = 0x70 | (counter >> 8)
    b[7] = counter & 0xff
    b[8] = (b[8] & 0x3f) | 0x80
    out.push(dashed(hex(b)))
  }
  return out
}

/** The millisecond timestamp inside a version 7 UUID. */
export const uuidV7Time = (u: string) => parseInt(u.replace(/-/g, '').slice(0, 12), 16)

// ---------------------------------------------------------------- Unix time

/** Reads a number as a Unix time. `unit` auto picks seconds, ms, microseconds or nanoseconds by size. */
export function timestampToMs(raw: string, unit: string): { ms: number; unit: string } {
  const n = Number(raw)
  if (!Number.isFinite(n)) throw new KitError('That is not a number.')
  let u = unit
  if (u === 'auto') {
    const a = Math.abs(n)
    u = a >= 1e17 ? 'ns' : a >= 1e14 ? 'us' : a >= 1e11 ? 'ms' : 's'
  }
  const factor = { s: 1000, ms: 1, us: 0.001, ns: 0.000001 }[u as 's' | 'ms' | 'us' | 'ns'] ?? 1000
  return { ms: n * factor, unit: u }
}

const UNIT_NAME: Record<string, string> = { s: 'seconds', ms: 'milliseconds', us: 'microseconds', ns: 'nanoseconds' }

export function describeTime(ms: number, now = Date.now()): KitRow[] {
  const d = new Date(ms)
  if (Number.isNaN(d.getTime())) throw new KitError('That date is outside the range a computer clock can show.')
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone
  return [
    ['UTC', d.toLocaleString('en-GB', { timeZone: 'UTC', dateStyle: 'full', timeStyle: 'long' })],
    [`Local (${zone})`, d.toLocaleString('en-GB', { dateStyle: 'full', timeStyle: 'long' })],
    ['ISO 8601', d.toISOString()],
    ['Unix seconds', String(Math.floor(ms / 1000))],
    ['Unix milliseconds', String(Math.round(ms))],
    ['Relative', relative((ms - now) / 1000)],
  ]
}

// ---------------------------------------------------------------- regex

export type RegexMatch = { index: number; match: string; groups: string[]; named: Record<string, string | undefined> }

export function findMatches(pattern: string, flags: string, text: string, limit = 1000): { matches: RegexMatch[]; truncated: boolean } {
  let re: RegExp
  const f = flags.includes('g') ? flags : flags + 'g'
  try {
    re = new RegExp(pattern, f)
  } catch (e) {
    throw new KitError(`That pattern is not valid: ${(e as Error).message.replace(/^Invalid regular expression: /, '')}`)
  }
  const matches: RegexMatch[] = []
  for (const m of text.matchAll(re)) {
    if (matches.length >= limit) return { matches, truncated: true }
    matches.push({ index: m.index ?? 0, match: m[0], groups: m.slice(1).map((g) => g ?? ''), named: { ...(m.groups || {}) } })
  }
  return { matches, truncated: false }
}

/** Runs the match in a throwaway worker so a pattern that backtracks forever cannot freeze the tab. */
function findMatchesSafely(pattern: string, flags: string, text: string): Promise<{ matches: RegexMatch[]; truncated: boolean }> {
  if (typeof Worker === 'undefined' || typeof Blob === 'undefined' || typeof URL.createObjectURL !== 'function') return Promise.resolve(findMatches(pattern, flags, text))
  try {
    new RegExp(pattern, flags.includes('g') ? flags : flags + 'g')
  } catch {
    return Promise.resolve(findMatches(pattern, flags, text)) // throws the friendly error
  }
  const src = `onmessage=(e)=>{const{p,f,t}=e.data;const re=new RegExp(p,f);const out=[];let tr=false;for(const m of t.matchAll(re)){if(out.length>=1000){tr=true;break}out.push({index:m.index,match:m[0],groups:m.slice(1).map(g=>g??''),named:{...(m.groups||{})}})}postMessage({matches:out,truncated:tr})}`
  const url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))
  return new Promise((resolve, reject) => {
    const w = new Worker(url)
    const done = () => {
      w.terminate()
      URL.revokeObjectURL(url)
    }
    const timer = setTimeout(() => {
      done()
      reject(new KitError('The pattern took longer than 3 seconds and was stopped. It probably backtracks heavily (nested repeats such as (a+)+). Simplify it and try again.'))
    }, 3000)
    w.onmessage = (e) => {
      clearTimeout(timer)
      done()
      resolve(e.data)
    }
    w.onerror = () => {
      clearTimeout(timer)
      done()
      try {
        resolve(findMatches(pattern, flags, text))
      } catch (err) {
        reject(err)
      }
    }
    w.postMessage({ p: pattern, f: flags.includes('g') ? flags : flags + 'g', t: text })
  })
}

// ---------------------------------------------------------------- SQL

const SQL_KEYWORDS = new Set(
  (
    'add all alter and any as asc between by case cast check column constraint create key cross current_date current_time current_timestamp database default delete desc distinct drop else end except exists false fetch for foreign from full group having if ilike in index inner insert intersect into is join left like limit natural not null nulls offset on or order outer over partition primary references returning right rows select set table then top true truncate union unique update using values view when where window with recursive interval lateral escape collate begin commit rollback transaction grant revoke ' +
    'count sum avg min max coalesce nullif lower upper trim substring extract now round abs length concat'
  ).split(/\s+/),
)
const SQL_FUNCS = new Set('count sum avg min max coalesce nullif lower upper trim substring extract now round abs length concat cast'.split(' '))
// clauses that start a new line at the current depth, longest first so "group by" wins over "group"
const SQL_CLAUSES = [
  'create table', 'insert into', 'delete from', 'group by', 'order by', 'partition by', 'union all', 'left outer join', 'right outer join', 'full outer join', 'left join', 'right join', 'inner join', 'full join', 'cross join', 'natural join',
  'select', 'from', 'where', 'having', 'limit', 'offset', 'values', 'update', 'set', 'join', 'union', 'except', 'intersect', 'returning', 'with', 'window', 'fetch',
]

type SqlTok = { t: 'word' | 'str' | 'num' | 'punct' | 'comment' | 'ws'; v: string }

export function tokenizeSql(sql: string): SqlTok[] {
  const toks: SqlTok[] = []
  const re = /(\s+)|(--[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|('(?:[^']|'')*'?|"(?:[^"]|"")*"?|`[^`]*`?|\[[^\]]*\]?)|(\d+(?:\.\d+)?(?:e[+-]?\d+)?\b)|([A-Za-z_@#$][\w$#@]*)|(::|<>|!=|<=|>=|\|\||[^\s])/gy
  let m: RegExpExecArray | null
  while ((m = re.exec(sql))) {
    if (m[1]) toks.push({ t: 'ws', v: m[1] })
    else if (m[2]) toks.push({ t: 'comment', v: m[2] })
    else if (m[3]) toks.push({ t: 'str', v: m[3] })
    else if (m[4]) toks.push({ t: 'num', v: m[4] })
    else if (m[5]) toks.push({ t: 'word', v: m[5] })
    else toks.push({ t: 'punct', v: m[6] })
  }
  return toks
}

export function formatSql(sql: string, indent = '  ', upper = true): string {
  const toks = tokenizeSql(sql).filter((t) => t.t !== 'ws')
  const lines: string[] = []
  let line = ''
  let depth = 0
  let clause = ''
  // one entry per open "(": a subquery indents and keeps its own clause, a call or list does neither
  const stack: { sub: boolean; depth: number; clause: string }[] = []
  const LIST_CLAUSES = ['select', 'set', 'group by', 'order by', 'returning', 'values', 'partition by']
  const newline = (d: number) => {
    if (line.trim()) lines.push(line.replace(/\s+$/, ''))
    line = indent.repeat(Math.max(0, d))
  }
  let prevWord = ''
  const push = (s: string) => {
    const last = line.slice(-1)
    const call = s === '(' && /\w$/.test(line) && (SQL_FUNCS.has(prevWord) || (!SQL_KEYWORDS.has(prevWord) && clause !== 'create table' && clause !== 'insert into' && clause !== 'update' && clause !== 'from' && !clause.endsWith('join')))
    const noSpace = call || line.trim() === '' || last === '(' || last === '.' || s === ',' || s === ')' || s === '.' || s === ';' || s === '::' || line.endsWith('::')
    line += (noSpace ? '' : ' ') + s
  }
  const kw = (s: string) => (upper ? s.toUpperCase() : s)
  for (let i = 0; i < toks.length; i++) {
    const tok = toks[i]
    if (i > 0) prevWord = toks[i - 1].t === 'word' ? toks[i - 1].v.toLowerCase() : ''
    const inCall = stack.length > 0 && !stack[stack.length - 1].sub
    if (tok.t === 'word' && !inCall) {
      const lower = tok.v.toLowerCase()
      const matched = SQL_CLAUSES.find((c) => c.split(' ').every((w, k) => toks[i + k]?.t === 'word' && toks[i + k].v.toLowerCase() === w))
      if (matched) {
        const n = matched.split(' ').length
        const text = toks.slice(i, i + n).map((t) => kw(t.v)).join(' ')
        i += n - 1
        newline(depth)
        push(text)
        clause = matched
        if (LIST_CLAUSES.includes(matched) && matched !== 'partition by') newline(depth + 1)
        continue
      }
      if ((lower === 'and' || lower === 'or') && (clause === 'where' || clause === 'having' || clause.endsWith('join'))) {
        newline(depth + 1)
        push(kw(tok.v))
        continue
      }
      if (lower === 'on' && clause.endsWith('join')) {
        newline(depth + 1)
        push(kw(tok.v))
        continue
      }
    }
    if (tok.t === 'word') {
      push(upper && SQL_KEYWORDS.has(tok.v.toLowerCase()) ? tok.v.toUpperCase() : tok.v)
      continue
    }
    if (tok.t === 'comment') {
      push(tok.v)
      if (tok.v.startsWith('--')) newline(depth)
      continue
    }
    if (tok.v === '(') {
      const sub = toks[i + 1]?.t === 'word' && /^(select|with)$/i.test(toks[i + 1].v)
      push('(')
      stack.push({ sub, depth, clause })
      if (sub) depth++
      continue
    }
    if (tok.v === ')') {
      const top = stack.pop()
      if (top?.sub) {
        depth = top.depth
        clause = top.clause
        newline(depth + (LIST_CLAUSES.includes(clause) || clause === 'from' || clause === 'where' ? 1 : 0))
      }
      push(')')
      continue
    }
    if (tok.v === ',') {
      push(',')
      if (!inCall && LIST_CLAUSES.includes(clause) && clause !== 'partition by') newline(depth + 1)
      continue
    }
    if (tok.v === ';') {
      push(';')
      newline(0)
      lines.push('')
      depth = 0
      stack.length = 0
      clause = ''
      continue
    }
    push(tok.v)
  }
  if (line.trim()) lines.push(line.replace(/\s+$/, ''))
  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim()
}

// ---------------------------------------------------------------- XML

const indentOf = (v: string) => (v === 'tab' ? '\t' : ' '.repeat(Number(v) || 2))
const escXml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const escAttr = (s: string) => escXml(s).replace(/"/g, '&quot;')

export function formatXml(xml: string, mode: 'pretty' | 'minify', ind = '  '): string {
  const src = xml.trim()
  if (!src) throw new KitError('Paste some XML first.')
  const doc = new DOMParser().parseFromString(src, 'application/xml')
  const err = doc.getElementsByTagName('parsererror')[0]
  if (err) {
    const msg = (err.textContent || '').replace(/\s+/g, ' ').trim()
    // Chrome: "error on line 3 at column 5", Firefox: "Line Number 3, Column 5", others: "3:5: ..."
    const pos = msg.match(/line(?: number)?\s*:?\s*(\d+)(?:[^\d]+column\s*:?\s*(\d+))?/i) || msg.match(/(?:^|\s)(\d+):(\d+):/)
    const line = pos?.[1]
    const col = pos?.[2]
    const detail = msg.replace(/^This page contains the following errors:\s*/i, '').replace(/Below is a rendering.*$/i, '').replace(/^\d+:\d+:\s*/, '').trim()
    throw new KitError(`The XML is not well formed${line ? ` at line ${line}${col ? `, column ${col}` : ''}` : ''}. ${cap(detail.slice(0, 200))}`)
  }
  const decl = src.match(/^<\?xml[^?]*\?>/)?.[0]
  const nl = mode === 'pretty' ? '\n' : ''
  const out: string[] = []
  const walk = (node: Node, depth: number) => {
    const pad = mode === 'pretty' ? ind.repeat(depth) : ''
    switch (node.nodeType) {
      case 1: {
        const el = node as Element
        const attrs = Array.from(el.attributes).map((a) => ` ${a.name}="${escAttr(a.value)}"`).join('')
        const kids = Array.from(el.childNodes).filter((c) => !(c.nodeType === 3 && !c.nodeValue!.trim()))
        if (!kids.length) {
          out.push(`${pad}<${el.tagName}${attrs}/>`)
        } else if (kids.length === 1 && kids[0].nodeType === 3) {
          out.push(`${pad}<${el.tagName}${attrs}>${escXml(mode === 'pretty' ? kids[0].nodeValue!.trim() : kids[0].nodeValue!)}</${el.tagName}>`)
        } else {
          out.push(`${pad}<${el.tagName}${attrs}>`)
          kids.forEach((k) => walk(k, depth + 1))
          out.push(`${pad}</${el.tagName}>`)
        }
        break
      }
      case 3:
        out.push(pad + escXml(mode === 'pretty' ? node.nodeValue!.trim() : node.nodeValue!))
        break
      case 4:
        out.push(`${pad}<![CDATA[${node.nodeValue}]]>`)
        break
      case 7:
        out.push(`${pad}<?${(node as ProcessingInstruction).target} ${node.nodeValue}?>`)
        break
      case 8:
        if (mode === 'pretty') out.push(`${pad}<!--${node.nodeValue}-->`)
        break
      case 10: {
        const dt = node as DocumentType
        out.push(`<!DOCTYPE ${dt.name}${dt.publicId ? ` PUBLIC "${dt.publicId}" "${dt.systemId}"` : dt.systemId ? ` SYSTEM "${dt.systemId}"` : ''}>`)
        break
      }
    }
  }
  Array.from(doc.childNodes).forEach((n) => walk(n, 0))
  return (decl ? decl + nl : '') + out.join(nl)
}

// ---------------------------------------------------------------- HTML

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'])
const INLINE = new Set(['a', 'abbr', 'b', 'bdi', 'bdo', 'br', 'cite', 'code', 'data', 'dfn', 'em', 'i', 'img', 'kbd', 'label', 'mark', 'q', 's', 'samp', 'small', 'span', 'strong', 'sub', 'sup', 'time', 'u', 'var', 'wbr'])
const RAW = new Set(['pre', 'textarea', 'script', 'style'])

type HtmlTok = { k: 'open' | 'close' | 'text' | 'comment' | 'doctype' | 'raw'; v: string; name?: string }

export function tokenizeHtml(html: string): HtmlTok[] {
  const toks: HtmlTok[] = []
  let i = 0
  while (i < html.length) {
    if (html.startsWith('<!--', i)) {
      const end = html.indexOf('-->', i + 4)
      const j = end < 0 ? html.length : end + 3
      toks.push({ k: 'comment', v: html.slice(i, j) })
      i = j
    } else if (/^<![a-z]/i.test(html.slice(i, i + 3))) {
      const j = html.indexOf('>', i) + 1 || html.length
      toks.push({ k: 'doctype', v: html.slice(i, j) })
      i = j
    } else if (/^<\/?[a-z]/i.test(html.slice(i, i + 3))) {
      // find the closing ">" outside quotes
      let j = i + 1
      let q = ''
      for (; j < html.length; j++) {
        const c = html[j]
        if (q) {
          if (c === q) q = ''
        } else if (c === '"' || c === "'") q = c
        else if (c === '>') break
      }
      const tag = html.slice(i, j + 1)
      const close = tag[1] === '/'
      const name = tag.match(/^<\/?([a-z0-9:-]+)/i)![1].toLowerCase()
      toks.push({ k: close ? 'close' : 'open', v: tag, name })
      i = j + 1
      if (!close && RAW.has(name)) {
        const end = html.toLowerCase().indexOf(`</${name}`, i)
        const k = end < 0 ? html.length : end
        if (k > i) toks.push({ k: 'raw', v: html.slice(i, k), name })
        i = k
      }
    } else {
      const j = html.indexOf('<', i + 1)
      const k = j < 0 ? html.length : j
      toks.push({ k: 'text', v: html.slice(i, k) })
      i = k
    }
  }
  return toks
}

export function formatHtml(html: string, mode: 'pretty' | 'minify', ind = '  ', keepComments = true): string {
  const toks = tokenizeHtml(html.trim())
  if (mode === 'minify') {
    let out = ''
    for (const t of toks) {
      if (t.k === 'comment') {
        // conditional comments still change behaviour in old mail clients, so they always stay
        if (keepComments || /^<!--\s*\[if/i.test(t.v)) out += t.v
        continue
      }
      if (t.k === 'raw') out += t.name === 'pre' || t.name === 'textarea' ? t.v : t.v.trim()
      else if (t.k === 'text') out += t.v.replace(/\s+/g, ' ')
      else out += t.v.replace(/\s+/g, ' ').replace(/\s+(\/?>)$/, '$1')
    }
    // whitespace next to a block tag never renders; next to inline content it does, so keep one space there
    return out.replace(/\s*(<\/?(?:html|head|body|div|p|ul|ol|li|table|thead|tbody|tr|td|th|section|article|header|footer|nav|main|aside|h[1-6]|meta|link|title|script|style|form|br|hr|!doctype)[^>]*>)\s*/gi, '$1').trim()
  }
  const lines: string[] = []
  let depth = 0
  let buf = ''
  let pre: string | null = null // a <pre> or <textarea> is copied exactly, whitespace and all
  let openAt = -1 // line of the last block opening tag, while nothing else has followed it
  const flush = () => {
    const s = buf.replace(/\s+/g, ' ').trim()
    if (s) lines.push(ind.repeat(depth) + s)
    buf = ''
  }
  for (const t of toks) {
    const inline = !!t.name && INLINE.has(t.name)
    if (pre !== null) {
      pre += t.v
      if (t.k === 'close' && (t.name === 'pre' || t.name === 'textarea')) {
        lines.push(ind.repeat(depth) + pre)
        pre = null
      }
      continue
    }
    if (t.k === 'open' && (t.name === 'pre' || t.name === 'textarea')) {
      flush()
      pre = t.v
      continue
    }
    if (t.k === 'text') buf += t.v
    else if ((t.k === 'open' || t.k === 'close') && inline) buf += t.v
    else if (t.k === 'raw') {
      if (openAt === lines.length - 1 && t.v.trim() && !t.v.trim().includes('\n') && t.v.trim().length <= 80) {
        lines[openAt] += t.v.trim()
        continue
      }
      openAt = -1
      const body = t.v.replace(/^\s*\n|\s+$/g, '')
      if (body.trim()) {
        openAt = -1
        const lead = Math.min(...body.split('\n').filter((l) => l.trim()).map((l) => l.match(/^\s*/)![0].length))
        body.split('\n').forEach((l) => lines.push(l.trim() ? ind.repeat(depth) + l.slice(lead) : ''))
      }
    } else if (t.k === 'close') {
      const inner = buf.replace(/\s+/g, ' ').trim()
      depth = Math.max(0, depth - 1)
      if (openAt === lines.length - 1 && inner.length <= 80 && !inner.includes('\n')) {
        // <h1>Title</h1> reads better on one line than three
        lines[openAt] += inner + t.v
        buf = ''
      } else {
        depth++
        flush()
        depth--
        lines.push(ind.repeat(depth) + t.v)
      }
      openAt = -1
    } else {
      flush()
      lines.push(ind.repeat(depth) + t.v.trim())
      openAt = -1
      if (t.k === 'open' && !VOID.has(t.name!) && !t.v.endsWith('/>')) {
        depth++
        openAt = lines.length - 1
      }
    }
  }
  if (pre !== null) lines.push(ind.repeat(depth) + pre)
  flush()
  return lines.join('\n')
}

// ---------------------------------------------------------------- CSS

type CssTok = { t: 'str' | 'comment' | 'ws' | 'char' | 'other'; v: string }

function tokenizeCss(css: string): CssTok[] {
  const toks: CssTok[] = []
  const re = /("(?:\\.|[^"\\])*"?|'(?:\\.|[^'\\])*'?)|(\/\*[\s\S]*?(?:\*\/|$))|(\s+)|([{};,>:()])|([^"'\s{};,>:()/]+|\/)/gy
  let m: RegExpExecArray | null
  while ((m = re.exec(css))) {
    if (m[1]) toks.push({ t: 'str', v: m[1] })
    else if (m[2]) toks.push({ t: 'comment', v: m[2] })
    else if (m[3]) toks.push({ t: 'ws', v: m[3] })
    else if (m[4]) toks.push({ t: 'char', v: m[4] })
    else toks.push({ t: 'other', v: m[5] })
  }
  return toks
}

/** Does the token at i sit in a declaration (colour: red) rather than a selector (a:hover)? A selector reaches "{" before ";" or "}". */
function inDeclaration(toks: CssTok[], i: number): boolean {
  let paren = 0
  for (let k = i; k < toks.length; k++) {
    const v = toks[k].t === 'char' ? toks[k].v : ''
    if (v === '(') paren++
    else if (v === ')') paren--
    else if (paren <= 0 && v === '{') return false
    else if (paren <= 0 && (v === ';' || v === '}')) return true
  }
  return true
}

export function minifyCss(css: string, keepLicense = true): string {
  let out = ''
  let paren = 0
  let depth = 0
  const toks = tokenizeCss(css)
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i]
    if (t.t === 'comment') {
      if (keepLicense && t.v.startsWith('/*!')) out += t.v
      continue
    }
    if (t.t === 'ws') {
      const prev = out.slice(-1)
      let n = i + 1
      while (toks[n] && (toks[n].t === 'ws' || toks[n].t === 'comment')) n++
      const next = toks[n]?.v[0] ?? ''
      if (!prev || '{};,>('.includes(prev) || '{};,>)'.includes(next) || (prev === ':' && paren === 0) || !next) continue
      if (next === ':' && depth > 0 && paren === 0 && toks[n].t === 'char' && inDeclaration(toks, n)) continue
      out += ' '
      continue
    }
    if (t.t === 'char' && t.v === '{') depth++
    if (t.t === 'char' && t.v === '}') depth = Math.max(0, depth - 1)
    if (t.v === '(') paren++
    if (t.v === ')') paren = Math.max(0, paren - 1)
    if (t.v === '}' && out.endsWith(';')) out = out.slice(0, -1)
    out += t.v
  }
  return out.trim()
}

export function beautifyCss(css: string, ind = '  '): string {
  // work from the compact form, which has a predictable shape
  const toks = tokenizeCss(minifyCss(css, true))
  let out = ''
  let depth = 0
  let paren = 0
  let inUrl = false
  const nl = () => {
    out = out.replace(/[ \t]+$/, '') + '\n' + ind.repeat(depth)
  }
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i]
    if (t.t === 'comment') {
      out += t.v
      nl()
      continue
    }
    if (t.t !== 'char') {
      out += t.v
      continue
    }
    if (t.v === '(') {
      paren++
      // a url(...) holds data as written, such as a base64 image: its commas are not separators
      if (/url$/i.test(out)) inUrl = true
    }
    if (t.v === ')') {
      paren = Math.max(0, paren - 1)
      if (paren === 0) inUrl = false
    }
    if (paren > 0 || t.v === '(' || t.v === ')') {
      out += t.v === ',' && !inUrl ? ', ' : t.v
      continue
    }
    switch (t.v) {
      case '{':
        out = out.replace(/\s+$/, '') + ' {'
        depth++
        nl()
        break
      case '}': {
        out = out.replace(/\s+$/, '')
        if (!/[;{}]$/.test(out)) out += ';'
        depth = Math.max(0, depth - 1)
        out += '\n' + ind.repeat(depth) + '}\n' + (depth === 0 ? '\n' : '') + ind.repeat(depth)
        break
      }
      case ';':
        out += ';'
        nl()
        break
      case ':':
        out += depth > 0 && inDeclaration(toks, i) ? ': ' : ':'
        break
      case ',':
        if (depth > 0 && inDeclaration(toks, i)) out += ', '
        else {
          out += ','
          nl()
        }
        break
      case '>':
        out += inDeclaration(toks, i) && depth > 0 ? '>' : ' > '
        break
      default:
        out += t.v
    }
  }
  return out
    .split('\n')
    .map((l) => l.replace(/\s+$/, ''))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

// ---------------------------------------------------------------- cron

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const MACROS: Record<string, string> = { '@yearly': '0 0 1 1 *', '@annually': '0 0 1 1 *', '@monthly': '0 0 1 * *', '@weekly': '0 0 * * 0', '@daily': '0 0 * * *', '@midnight': '0 0 * * *', '@hourly': '0 * * * *' }

type CronField = { values: Set<number>; star: boolean; raw: string }
export type Cron = { minute: CronField; hour: CronField; dom: CronField; month: CronField; dow: CronField }

function parseCronField(raw: string, min: number, max: number, names: string[] | null, label: string): CronField {
  const values = new Set<number>()
  const val = (s: string) => {
    const lower = s.toLowerCase()
    const named = names ? names.indexOf(lower.slice(0, 3)) : -1
    if (names && named >= 0 && /^[a-z]+$/.test(lower)) return named + (names === MONTHS ? 1 : 0)
    if (!/^\d+$/.test(s)) throw new KitError(`"${s}" is not a valid value in the ${label} field.`)
    let n = Number(s)
    if (names === DAYS && n === 7) n = 0
    if (n < min || n > max) throw new KitError(`${n} is out of range for the ${label} field (${min} to ${max}).`)
    return n
  }
  for (const part of raw.split(',')) {
    const [range, stepS] = part.split('/')
    const step = stepS === undefined ? 1 : Number(stepS)
    if (!Number.isInteger(step) || step < 1) throw new KitError(`The step "/${stepS}" in the ${label} field must be a whole number of 1 or more.`)
    let lo: number
    let hi: number
    if (range === '*') {
      lo = min
      hi = max
    } else if (range.includes('-')) {
      const [a, b] = range.split('-')
      lo = val(a)
      hi = val(b)
      if (names === DAYS && b === '7') hi = 7
    } else {
      lo = val(range)
      hi = stepS === undefined ? lo : max
    }
    if (lo > hi) throw new KitError(`The range ${range} in the ${label} field runs backwards.`)
    for (let n = lo; n <= hi; n += step) values.add(names === DAYS && n === 7 ? 0 : n)
  }
  return { values, star: raw === '*' || raw === '?', raw }
}

export function parseCron(expr: string): Cron {
  let e = expr.trim().replace(/\s+/g, ' ')
  if (MACROS[e.toLowerCase()]) e = MACROS[e.toLowerCase()]
  if (e.toLowerCase() === '@reboot') throw new KitError('@reboot runs once when the machine starts, so it has no schedule to explain.')
  const parts = e.split(' ')
  if (parts.length === 6) throw new KitError('That has six fields. This tool reads standard five-field cron (minute hour day month weekday). If the first field is seconds, remove it.')
  if (parts.length !== 5) throw new KitError(`A cron schedule has five fields separated by spaces (minute hour day month weekday). This has ${parts.length}.`)
  const fix = (s: string) => (s === '?' ? '*' : s)
  return {
    minute: parseCronField(fix(parts[0]), 0, 59, null, 'minute'),
    hour: parseCronField(fix(parts[1]), 0, 23, null, 'hour'),
    dom: parseCronField(fix(parts[2]), 1, 31, null, 'day of month'),
    month: parseCronField(fix(parts[3]), 1, 12, MONTHS, 'month'),
    dow: parseCronField(fix(parts[4]), 0, 7, DAYS, 'day of week'),
  }
}

const list = (items: string[]) => (items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`)
const two = (n: number) => String(n).padStart(2, '0')

function describeField(f: CronField, unit: string, name: (n: number) => string): string {
  const step = f.raw.match(/^(\*|\d+)\/(\d+)$/)
  if (step) return `every ${step[2]} ${unit}s${step[1] !== '*' ? ` starting at ${name(Number(step[1]))}` : ''}`
  const range = f.raw.match(/^([a-z0-9]+)-([a-z0-9]+)$/i)
  if (range) {
    const v = [...f.values].sort((a, b) => a - b)
    return `${name(v[0])} through ${name(v[v.length - 1])}`
  }
  return list([...f.values].sort((a, b) => a - b).map(name))
}

export function explainCron(expr: string): string {
  const c = parseCron(expr)
  let time: string
  if (c.minute.values.size === 1 && c.hour.values.size === 1) {
    time = `At ${two([...c.hour.values][0])}:${two([...c.minute.values][0])}`
  } else if (c.minute.star && c.hour.star) time = 'Every minute'
  else if (c.hour.star) time = c.minute.raw.includes('/') ? `${cap(describeField(c.minute, 'minute', String))}` : `At minute ${describeField(c.minute, 'minute', String)} past every hour`
  else if (c.minute.values.size === 1 && !c.hour.raw.includes('/') && c.hour.values.size <= 6 && !c.hour.raw.includes('-')) {
    const m = [...c.minute.values][0]
    time = `At ${list([...c.hour.values].sort((a, b) => a - b).map((h) => `${two(h)}:${two(m)}`))}`
  } else {
    const mins = c.minute.star ? 'Every minute' : c.minute.raw.includes('/') ? cap(describeField(c.minute, 'minute', String)) : `At minute ${describeField(c.minute, 'minute', String)}`
    time = `${mins} ${c.hour.raw.includes('/') ? describeField(c.hour, 'hour', (h) => `${two(h)}:00`) : `past hour ${describeField(c.hour, 'hour', (h) => two(h))}`}`
  }
  const parts = [time]
  const domTxt = c.dom.star ? '' : `on day ${describeField(c.dom, 'day', String)} of the month`
  const dowTxt = c.dow.star ? '' : `on ${describeField(c.dow, 'day', (d) => DAY_NAMES[d])}`
  if (domTxt && dowTxt) parts.push(`${domTxt}, or ${dowTxt}`)
  else if (domTxt || dowTxt) parts.push(domTxt || dowTxt)
  if (!c.month.star) parts.push(`in ${describeField(c.month, 'month', (m) => MONTH_NAMES[m - 1])}`)
  return parts.join(', ').replace(/ every 1 minutes/g, ' every minute').replace(/Every 1 minutes/g, 'Every minute').replace(/every 1 hours/g, 'every hour') + '.'
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** The next `n` times the schedule fires after `from`, in the clock of this browser. */
export function nextCronRuns(expr: string, from: Date, n = 5): Date[] {
  const c = parseCron(expr)
  const dayOk = (d: Date) => {
    const domOk = c.dom.values.has(d.getDate())
    const dowOk = c.dow.values.has(d.getDay())
    // classic cron: when both day fields are restricted, either one matching is enough
    if (!c.dom.star && !c.dow.star) return domOk || dowOk
    return domOk && dowOk
  }
  const out: Date[] = []
  const d = new Date(from.getTime())
  d.setSeconds(0, 0)
  d.setMinutes(d.getMinutes() + 1)
  const limit = from.getTime() + 8 * 366 * 86400000
  while (out.length < n && d.getTime() < limit) {
    if (!c.month.values.has(d.getMonth() + 1)) {
      d.setMonth(d.getMonth() + 1, 1)
      d.setHours(0, 0, 0, 0)
      continue
    }
    if (!dayOk(d)) {
      d.setDate(d.getDate() + 1)
      d.setHours(0, 0, 0, 0)
      continue
    }
    if (!c.hour.values.has(d.getHours())) {
      d.setHours(d.getHours() + 1, 0, 0, 0)
      continue
    }
    if (!c.minute.values.has(d.getMinutes())) {
      d.setMinutes(d.getMinutes() + 1, 0, 0)
      continue
    }
    out.push(new Date(d.getTime()))
    d.setMinutes(d.getMinutes() + 1, 0, 0)
  }
  return out
}

// ---------------------------------------------------------------- HTTP status codes

export const HTTP_CODES: [number, string, string][] = [
  [100, 'Continue', 'The server got the request headers; the client should send the body.'],
  [101, 'Switching Protocols', 'The server agrees to switch protocol, for example to WebSocket.'],
  [102, 'Processing', 'WebDAV: the request is accepted and still being worked on.'],
  [103, 'Early Hints', 'Headers sent early so the browser can start preloading while the response is prepared.'],
  [200, 'OK', 'The request succeeded.'],
  [201, 'Created', 'The request succeeded and a new resource was created.'],
  [202, 'Accepted', 'The request was accepted for processing, which has not finished.'],
  [203, 'Non-Authoritative Information', 'Success, but the body was changed by a proxy.'],
  [204, 'No Content', 'Success, with no body to send back.'],
  [205, 'Reset Content', 'Success; the client should reset the form or view that sent it.'],
  [206, 'Partial Content', 'Only the requested byte range is sent, used for resumable downloads and video.'],
  [207, 'Multi-Status', 'WebDAV: several status codes for several resources in one body.'],
  [208, 'Already Reported', 'WebDAV: members already listed earlier in the same response.'],
  [226, 'IM Used', 'The response is the result of delta encoding applied to the resource.'],
  [300, 'Multiple Choices', 'There are several versions of the resource to choose from.'],
  [301, 'Moved Permanently', 'The resource has a new permanent address, given in Location. Search engines move ranking to it.'],
  [302, 'Found', 'Temporary redirect to the address in Location. Clients often switch POST to GET.'],
  [303, 'See Other', 'Fetch the result from another address with GET, typical after a form submission.'],
  [304, 'Not Modified', 'The cached copy is still current, so no body is sent.'],
  [307, 'Temporary Redirect', 'Temporary redirect that keeps the method and body unchanged.'],
  [308, 'Permanent Redirect', 'Permanent redirect that keeps the method and body unchanged.'],
  [400, 'Bad Request', 'The server cannot read the request: bad syntax, size or framing.'],
  [401, 'Unauthorized', 'Authentication is missing or failed. Despite the name, it means not logged in.'],
  [402, 'Payment Required', 'Reserved; some APIs use it when a payment or plan limit blocks the call.'],
  [403, 'Forbidden', 'The server knows who you are and refuses anyway.'],
  [404, 'Not Found', 'Nothing exists at this address, or the server will not say that it does.'],
  [405, 'Method Not Allowed', 'The address exists but does not accept this method, for example POST.'],
  [406, 'Not Acceptable', 'No version of the resource matches the Accept headers sent.'],
  [407, 'Proxy Authentication Required', 'Like 401, but for a proxy between the client and the server.'],
  [408, 'Request Timeout', 'The client took too long to send the request.'],
  [409, 'Conflict', 'The request conflicts with the current state, such as an edit clash.'],
  [410, 'Gone', 'The resource was deliberately removed and will not return.'],
  [411, 'Length Required', 'The server needs a Content-Length header.'],
  [412, 'Precondition Failed', 'A condition in the headers, such as If-Match, was not met.'],
  [413, 'Content Too Large', 'The request body is bigger than the server accepts.'],
  [414, 'URI Too Long', 'The address is longer than the server will read.'],
  [415, 'Unsupported Media Type', 'The body is in a format the server does not accept.'],
  [416, 'Range Not Satisfiable', 'The requested byte range is outside the file.'],
  [417, 'Expectation Failed', 'The server cannot meet the Expect header.'],
  [418, "I'm a teapot", 'An April Fools joke from RFC 2324, kept as a reserved code.'],
  [421, 'Misdirected Request', 'The request reached a server that cannot answer for this host.'],
  [422, 'Unprocessable Content', 'The syntax is fine but the content fails validation.'],
  [423, 'Locked', 'WebDAV: the resource is locked.'],
  [424, 'Failed Dependency', 'WebDAV: failed because an earlier request failed.'],
  [425, 'Too Early', 'The server will not risk handling a request that might be replayed.'],
  [426, 'Upgrade Required', 'The client must switch to another protocol, named in Upgrade.'],
  [428, 'Precondition Required', 'The server requires a conditional request to avoid lost updates.'],
  [429, 'Too Many Requests', 'Rate limited. Retry-After often says when to try again.'],
  [431, 'Request Header Fields Too Large', 'The headers, often cookies, are too big.'],
  [451, 'Unavailable For Legal Reasons', 'Blocked for a legal reason, such as a court order.'],
  [500, 'Internal Server Error', 'Something failed on the server, with no more specific code.'],
  [501, 'Not Implemented', 'The server does not support the method or feature.'],
  [502, 'Bad Gateway', 'A gateway or proxy got a bad answer from the server behind it.'],
  [503, 'Service Unavailable', 'The server is overloaded or down for maintenance, usually for a short time.'],
  [504, 'Gateway Timeout', 'A gateway or proxy waited too long for the server behind it.'],
  [505, 'HTTP Version Not Supported', 'The server does not support the HTTP version used.'],
  [506, 'Variant Also Negotiates', 'A server configuration loop in content negotiation.'],
  [507, 'Insufficient Storage', 'WebDAV: the server has no room to store what was sent.'],
  [508, 'Loop Detected', 'WebDAV: the server found an infinite loop while processing.'],
  [510, 'Not Extended', 'Further extensions to the request are required.'],
  [511, 'Network Authentication Required', 'You must log in to the network first, typical of hotel and airport Wi-Fi.'],
]

export function filterStatus(q: string) {
  const s = q.trim().toLowerCase()
  if (!s) return HTTP_CODES
  if (/^[1-5]xx$/.test(s)) return HTTP_CODES.filter(([c]) => String(c)[0] === s[0])
  return HTTP_CODES.filter(([c, n, d]) => String(c).startsWith(s) || n.toLowerCase().includes(s) || d.toLowerCase().includes(s))
}

// ---------------------------------------------------------------- number bases

const DIGITS = '0123456789abcdefghijklmnopqrstuvwxyz'

export function parseBigInt(raw: string, base: number): bigint {
  let s = raw.trim().toLowerCase().replace(/[\s_]/g, '')
  let neg = false
  if (s.startsWith('-')) {
    neg = true
    s = s.slice(1)
  }
  if (!s) throw new KitError('Type a number first.')
  const b = BigInt(base)
  let n = 0n
  for (const ch of s) {
    const d = DIGITS.indexOf(ch)
    if (d < 0 || d >= base) throw new KitError(`"${ch}" is not a digit in base ${base}.`)
    n = n * b + BigInt(d)
  }
  return neg ? -n : n
}

/** Works out the base from a 0x, 0o or 0b prefix, otherwise decimal. */
export function detectBase(raw: string): { base: number; digits: string } {
  const s = raw.trim()
  const neg = s.startsWith('-') ? '-' : ''
  const body = s.replace(/^-/, '')
  const m = body.match(/^0([xob])(.*)$/i)
  if (m) return { base: { x: 16, o: 8, b: 2 }[m[1].toLowerCase() as 'x' | 'o' | 'b'], digits: neg + m[2] }
  return { base: 10, digits: s }
}

export const toBase = (n: bigint, base: number) => n.toString(base)

// ---------------------------------------------------------------- chmod

export function chmodFromBits(bits: boolean[] /* 12: suid sgid sticky, then ur uw ux gr gw gx or ow ox */): { octal: string; symbolic: string } {
  const [suid, sgid, sticky, ...perm] = bits
  const digit = (i: number) => (perm[i] ? 4 : 0) + (perm[i + 1] ? 2 : 0) + (perm[i + 2] ? 1 : 0)
  const special = (suid ? 4 : 0) + (sgid ? 2 : 0) + (sticky ? 1 : 0)
  const octal = `${special ? special : ''}${digit(0)}${digit(3)}${digit(6)}`
  const sym = (i: number, sp: boolean, spChar: string) => `${perm[i] ? 'r' : '-'}${perm[i + 1] ? 'w' : '-'}${sp ? (perm[i + 2] ? spChar : spChar.toUpperCase()) : perm[i + 2] ? 'x' : '-'}`
  return { octal, symbolic: sym(0, suid, 's') + sym(3, sgid, 's') + sym(6, sticky, 't') }
}

export function chmodFromOctal(raw: string): boolean[] {
  const s = raw.trim()
  if (!/^[0-7]{3,4}$/.test(s)) throw new KitError('An octal mode is three or four digits from 0 to 7, such as 644 or 0755.')
  const d = s.padStart(4, '0').split('').map(Number)
  const b = (n: number) => [!!(n & 4), !!(n & 2), !!(n & 1)]
  return [...b(d[0]), ...b(d[1]), ...b(d[2]), ...b(d[3])]
}

// ---------------------------------------------------------------- subnet

const ipToInt = (ip: string) => {
  const p = ip.split('.')
  if (p.length !== 4 || p.some((x) => !/^\d{1,3}$/.test(x) || Number(x) > 255)) throw new KitError(`"${ip}" is not an IPv4 address (four numbers from 0 to 255, such as 192.168.1.10).`)
  return p.reduce((a, x) => a * 256 + Number(x), 0)
}
const intToIp = (n: number) => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.')

export function subnet(input: string) {
  const s = input.trim()
  const [ip, rest] = s.split(/\s*[/ ]\s*/)
  if (!ip) throw new KitError('Type an address with a prefix, such as 192.168.1.0/24.')
  let prefix: number
  if (rest === undefined || rest === '') prefix = 32
  else if (/^\d{1,2}$/.test(rest)) prefix = Number(rest)
  else {
    const m = ipToInt(rest)
    const bin = m.toString(2).padStart(32, '0')
    if (!/^1*0*$/.test(bin)) throw new KitError(`${rest} is not a valid subnet mask: its ones must all come before its zeros.`)
    prefix = bin.indexOf('0') < 0 ? 32 : bin.indexOf('0')
  }
  if (prefix < 0 || prefix > 32) throw new KitError('The prefix must be between /0 and /32.')
  const addr = ipToInt(ip)
  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0
  const network = (addr & mask) >>> 0
  const broadcast = (network | (~mask >>> 0)) >>> 0
  const total = 2 ** (32 - prefix)
  const usable = prefix === 32 ? 1 : prefix === 31 ? 2 : total - 2
  const first = prefix >= 31 ? network : network + 1
  const last = prefix >= 31 ? broadcast : broadcast - 1
  const a = addr >>> 24
  const cls = a < 128 ? 'A' : a < 192 ? 'B' : a < 224 ? 'C' : a < 240 ? 'D (multicast)' : 'E (reserved)'
  const priv = a === 10 || (a === 172 && ((addr >>> 16) & 255) >= 16 && ((addr >>> 16) & 255) <= 31) || (a === 192 && ((addr >>> 16) & 255) === 168)
  return {
    prefix,
    network: intToIp(network),
    broadcast: intToIp(broadcast),
    first: intToIp(first),
    last: intToIp(last),
    mask: intToIp(mask),
    wildcard: intToIp(~mask >>> 0),
    total,
    usable,
    cls,
    private: priv,
    loopback: a === 127,
  }
}

// ---------------------------------------------------------------- user agent

export function parseUserAgent(ua: string) {
  const v = (re: RegExp) => ua.match(re)?.[1]?.replace(/_/g, '.') ?? ''
  let browser = 'Unknown'
  let version = ''
  const tests: [RegExp, string][] = [
    [/Edg(?:e|A|iOS)?\/([\d.]+)/, 'Microsoft Edge'],
    [/OPR\/([\d.]+)/, 'Opera'],
    [/SamsungBrowser\/([\d.]+)/, 'Samsung Internet'],
    [/YaBrowser\/([\d.]+)/, 'Yandex Browser'],
    [/Vivaldi\/([\d.]+)/, 'Vivaldi'],
    [/(?:Firefox|FxiOS)\/([\d.]+)/, 'Firefox'],
    [/(?:Chrome|CriOS)\/([\d.]+)/, 'Chrome'],
    [/Version\/([\d.]+).*Safari\//, 'Safari'],
    [/(?:MSIE |rv:)([\d.]+)\) like Gecko|MSIE ([\d.]+)/, 'Internet Explorer'],
  ]
  const bot = ua.match(/([A-Za-z-]*(?:bot|crawler|spider|slurp)[A-Za-z-]*)\/?([\d.]*)/i)
  for (const [re, name] of tests) {
    const m = ua.match(re)
    if (m) {
      browser = name
      version = m[1] || m[2] || ''
      break
    }
  }
  if (/Android/.test(ua) && /; wv\)/.test(ua)) browser = 'Android WebView'
  let os = 'Unknown'
  if (/Windows NT 10\.0/.test(ua)) os = 'Windows 10 or 11'
  else if (/Windows NT 6\.3/.test(ua)) os = 'Windows 8.1'
  else if (/Windows NT 6\.1/.test(ua)) os = 'Windows 7'
  else if (/Windows/.test(ua)) os = 'Windows'
  else if (/iPhone|iPad|iPod/.test(ua)) os = `iOS ${v(/OS ([\d_]+) like Mac/)}`.trim()
  else if (/Mac OS X/.test(ua)) os = `macOS ${v(/Mac OS X ([\d_.]+)/)}`.trim()
  else if (/Android/.test(ua)) os = `Android ${v(/Android ([\d.]+)/)}`.trim()
  else if (/CrOS/.test(ua)) os = 'ChromeOS'
  else if (/Linux/.test(ua)) os = 'Linux'
  const device = bot ? 'Bot or crawler' : /iPad|Tablet/.test(ua) || (/Android/.test(ua) && !/Mobile/.test(ua)) ? 'Tablet' : /Mobi|iPhone|iPod/.test(ua) ? 'Phone' : 'Desktop or laptop'
  const engine = /Gecko\/\d/.test(ua) && /Firefox/.test(ua) ? 'Gecko' : /Chrome|CriOS|Edg|OPR/.test(ua) && !/iPhone|iPad/.test(ua) ? 'Blink' : /AppleWebKit/.test(ua) ? 'WebKit' : /Trident/.test(ua) ? 'Trident' : 'Unknown'
  return { browser, version, os, device, engine, bot: bot ? bot[1] : '' }
}

// ---------------------------------------------------------------- URL parts

export function parseUrlParts(input: string): { rows: [string, string][]; assumed: boolean } {
  let s = input.trim()
  let assumed = false
  // "host:8080/x" looks like a scheme to a naive test, so only treat "x://" and known schemes as one
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(s) && !/^(mailto|tel|data|urn|file|blob|about|sms|news):/i.test(s)) {
    s = 'https://' + s.replace(/^\/\//, '')
    assumed = true
  }
  let u: URL
  try {
    u = new URL(s)
  } catch {
    throw new KitError('That is not a URL this browser can read. Check for spaces or a missing domain.')
  }
  const rows: [string, string][] = [
    ['Protocol', u.protocol.replace(/:$/, '')],
    ['Host name', u.hostname],
    ['Port', u.port || `(default${u.protocol === 'https:' ? ', 443' : u.protocol === 'http:' ? ', 80' : ''})`],
    ['Origin', u.origin],
    ['Path', decodeSafe(u.pathname)],
  ]
  if (u.username) rows.push(['User name', decodeSafe(u.username)])
  if (u.password) rows.push(['Password', decodeSafe(u.password)])
  rows.push(['Query string', u.search || '(none)'])
  for (const [k, val] of u.searchParams) rows.push([`Query: ${k}`, val])
  rows.push(['Fragment (hash)', u.hash ? decodeSafe(u.hash.slice(1)) : '(none)'])
  return { rows, assumed }
}

const decodeSafe = (s: string) => {
  try {
    return decodeURIComponent(s)
  } catch {
    return s
  }
}

// ---------------------------------------------------------------- curl to fetch

/** Splits a shell command into words the way bash would for quotes, escapes and line continuations. */
export function shellWords(cmd: string): string[] {
  const words: string[] = []
  let cur = ''
  let has = false
  let i = 0
  const s = cmd.replace(/\\\r?\n/g, ' ').replace(/\^\r?\n/g, ' ')
  while (i < s.length) {
    const c = s[i]
    if (/\s/.test(c)) {
      if (has) words.push(cur)
      cur = ''
      has = false
      i++
    } else if (c === "'") {
      const j = s.indexOf("'", i + 1)
      if (j < 0) throw new KitError('A single quote is never closed.')
      cur += s.slice(i + 1, j)
      has = true
      i = j + 1
    } else if (c === '$' && s[i + 1] === "'") {
      i += 2
      while (i < s.length && s[i] !== "'") {
        if (s[i] === '\\' && i + 1 < s.length) {
          const e = s[i + 1]
          cur += e === 'n' ? '\n' : e === 't' ? '\t' : e === 'r' ? '\r' : e
          i += 2
        } else cur += s[i++]
      }
      i++
      has = true
    } else if (c === '"') {
      i++
      while (i < s.length && s[i] !== '"') {
        if (s[i] === '\\' && '"\\$`'.includes(s[i + 1])) {
          cur += s[i + 1]
          i += 2
        } else cur += s[i++]
      }
      if (i >= s.length) throw new KitError('A double quote is never closed.')
      i++
      has = true
    } else if (c === '\\' && i + 1 < s.length) {
      cur += s[i + 1]
      i += 2
      has = true
    } else {
      cur += c
      has = true
      i++
    }
  }
  if (has) words.push(cur)
  return words
}

export function curlToFetch(cmd: string): string {
  const w = shellWords(cmd.trim())
  if (!w.length) throw new KitError('Paste a curl command first.')
  if (w[0] !== 'curl') throw new KitError('That does not start with curl. Paste the whole command, for example as copied from the browser network panel.')
  let url = ''
  let method = ''
  const headers: [string, string][] = []
  const data: string[] = []
  const form: [string, string][] = []
  let get = false
  let head = false
  const notes: string[] = []
  const takesValue = new Set(['-X', '--request', '-H', '--header', '-d', '--data', '--data-raw', '--data-binary', '--data-ascii', '--data-urlencode', '--json', '-u', '--user', '-A', '--user-agent', '-b', '--cookie', '-e', '--referer', '-F', '--form', '--url', '-o', '--output', '-m', '--max-time', '--connect-timeout', '-x', '--proxy', '--retry', '-w', '--write-out', '--cacert', '--cert', '-E', '--key', '-T', '--upload-file'])
  for (let i = 1; i < w.length; i++) {
    let a = w[i]
    let val: string | undefined
    const eq = a.match(/^(--[a-z-]+)=(.*)$/s)
    if (eq) {
      a = eq[1]
      val = eq[2]
    } else if (/^-[A-Za-z]./.test(a) && takesValue.has(a.slice(0, 2))) {
      val = a.slice(2)
      a = a.slice(0, 2)
    }
    const next = () => {
      if (val !== undefined) return val
      if (i + 1 >= w.length) throw new KitError(`${a} needs a value after it.`)
      return w[++i]
    }
    switch (a) {
      case '-X':
      case '--request':
        method = next().toUpperCase()
        break
      case '-H':
      case '--header': {
        const h = next()
        const k = h.indexOf(':')
        if (k > 0) headers.push([h.slice(0, k).trim(), h.slice(k + 1).trim()])
        break
      }
      case '-d':
      case '--data':
      case '--data-ascii':
      case '--data-binary':
      case '--data-raw': {
        const d = next()
        if (d.startsWith('@') && a !== '--data-raw') notes.push(`Reads the body from the file ${d.slice(1)}: replace the body with that file's contents.`)
        data.push(a === '--data-binary' || a === '--data-raw' ? d : d.replace(/[\r\n]/g, ''))
        break
      }
      case '--data-urlencode': {
        const d = next()
        const k = d.indexOf('=')
        data.push(k >= 0 ? `${d.slice(0, k)}=${encodeURIComponent(d.slice(k + 1))}` : encodeURIComponent(d))
        break
      }
      case '--json':
        data.push(next())
        headers.push(['Content-Type', 'application/json'], ['Accept', 'application/json'])
        break
      case '-F':
      case '--form': {
        const f = next()
        const k = f.indexOf('=')
        form.push([f.slice(0, k), f.slice(k + 1)])
        break
      }
      case '-u':
      case '--user':
        headers.push(['Authorization', `Basic ${btoa(unescape(encodeURIComponent(next())))}`])
        break
      case '-A':
      case '--user-agent':
        headers.push(['User-Agent', next()])
        break
      case '-b':
      case '--cookie':
        headers.push(['Cookie', next()])
        break
      case '-e':
      case '--referer':
        headers.push(['Referer', next()])
        break
      case '--url':
        url = next()
        break
      case '-G':
      case '--get':
        get = true
        break
      case '-I':
      case '--head':
        head = true
        break
      case '-k':
      case '--insecure':
        notes.push('--insecure has no fetch equivalent: browsers always check certificates.')
        break
      case '--compressed':
      case '-L':
      case '--location':
      case '-s':
      case '--silent':
      case '-S':
      case '--show-error':
      case '-v':
      case '--verbose':
      case '-i':
      case '--include':
      case '-f':
      case '--fail':
        break
      default:
        if (a.startsWith('-')) {
          if (takesValue.has(a)) next()
          notes.push(`${a} was ignored.`)
        } else if (!url) url = a
    }
  }
  if (!url) throw new KitError('No URL found in the command.')
  if (!/^[a-z]+:\/\//i.test(url)) url = 'http://' + url
  let body: string | null = null
  if (data.length) {
    const joined = data.join('&')
    if (get) url += (url.includes('?') ? '&' : '?') + joined
    else body = joined
  }
  if (!method) method = head ? 'HEAD' : body !== null || form.length ? 'POST' : 'GET'
  const hasCT = headers.some(([k]) => k.toLowerCase() === 'content-type')
  if (body !== null && !hasCT) headers.push(['Content-Type', 'application/x-www-form-urlencoded'])
  const q = (s: string) => JSON.stringify(s)
  const lines: string[] = []
  if (form.length) {
    lines.push('const form = new FormData()')
    for (const [k, v] of form) {
      if (v.startsWith('@')) lines.push(`form.append(${q(k)}, fileInput.files[0]) // was the file ${v.slice(1).split(';')[0]}`)
      else lines.push(`form.append(${q(k)}, ${q(v)})`)
    }
    lines.push('')
  }
  const opts: string[] = []
  if (method !== 'GET') opts.push(`  method: ${q(method)},`)
  const hs = form.length ? headers.filter(([k]) => k.toLowerCase() !== 'content-type') : headers
  if (hs.length) {
    opts.push('  headers: {')
    for (const [k, v] of hs) opts.push(`    ${q(k)}: ${q(v)},`)
    opts.push('  },')
  }
  if (form.length) opts.push('  body: form,')
  else if (body !== null) {
    const isJson = headers.some(([k, v]) => k.toLowerCase() === 'content-type' && /json/i.test(v))
    let parsed: unknown
    try {
      parsed = isJson ? JSON.parse(body) : undefined
    } catch {
      parsed = undefined
    }
    if (parsed !== undefined) opts.push(`  body: JSON.stringify(${JSON.stringify(parsed, null, 2).replace(/\n/g, '\n  ')}),`)
    else opts.push(`  body: ${q(body)},`)
  }
  lines.push(opts.length ? `const response = await fetch(${q(url)}, {\n${opts.join('\n')}\n})` : `const response = await fetch(${q(url)})`)
  lines.push('', head ? 'console.log(response.status, [...response.headers])' : 'const data = await response.text()', head ? '' : 'console.log(response.status, data)')
  if (notes.length) lines.push('', ...notes.map((n) => `// Note: ${n}`))
  return lines.join('\n').trim()
}

// ---------------------------------------------------------------- .gitignore

export const GITIGNORE: Record<string, [string, string]> = {
  node: ['Node.js', 'node_modules/\nnpm-debug.log*\nyarn-debug.log*\nyarn-error.log*\npnpm-debug.log*\n.npm/\n.yarn/cache\n.pnp.*\ndist/\nbuild/\ncoverage/\n.env\n.env.*\n!.env.example\n*.tsbuildinfo\n.cache/\n.next/\n.nuxt/\n.vite/'],
  python: ['Python', '__pycache__/\n*.py[cod]\n*.egg-info/\n.eggs/\nbuild/\ndist/\n.venv/\nvenv/\nenv/\n.pytest_cache/\n.mypy_cache/\n.ruff_cache/\n.coverage\nhtmlcov/\n.ipynb_checkpoints/\n.env'],
  java: ['Java', '*.class\n*.jar\n*.war\n*.ear\n*.log\ntarget/\nbuild/\n.gradle/\nout/\nhs_err_pid*'],
  go: ['Go', '*.exe\n*.exe~\n*.dll\n*.so\n*.dylib\n*.test\n*.out\nvendor/\ngo.work.sum'],
  rust: ['Rust', 'target/\n**/*.rs.bk\n*.pdb'],
  dotnet: ['.NET / C#', 'bin/\nobj/\n*.user\n*.suo\n.vs/\n*.nupkg\nTestResults/'],
  php: ['PHP / Composer', 'vendor/\ncomposer.phar\n.phpunit.result.cache\n.env'],
  ruby: ['Ruby', '*.gem\n.bundle/\nvendor/bundle/\nlog/\ntmp/\ncoverage/'],
  unity: ['Unity', '[Ll]ibrary/\n[Tt]emp/\n[Oo]bj/\n[Bb]uild/\n[Bb]uilds/\n[Ll]ogs/\n[Uu]ser[Ss]ettings/\n*.csproj\n*.sln\n*.pidb\n*.booproj\n*.apk\n*.unitypackage'],
  android: ['Android', '*.apk\n*.aab\n.gradle/\nlocal.properties\n/build/\ncaptures/\n.externalNativeBuild/\n.cxx/'],
  terraform: ['Terraform', '.terraform/\n*.tfstate\n*.tfstate.*\ncrash.log\n*.tfvars\n.terraform.lock.hcl'],
  macos: ['macOS', '.DS_Store\n.AppleDouble\n.LSOverride\n._*\n.Spotlight-V100\n.Trashes'],
  windows: ['Windows', 'Thumbs.db\nehthumbs.db\nDesktop.ini\n$RECYCLE.BIN/\n*.lnk'],
  linux: ['Linux', '*~\n.directory\n.Trash-*\n.nfs*'],
  vscode: ['VS Code', '.vscode/*\n!.vscode/settings.json\n!.vscode/tasks.json\n!.vscode/launch.json\n!.vscode/extensions.json\n*.code-workspace'],
  jetbrains: ['JetBrains IDEs', '.idea/\n*.iml\n*.ipr\n*.iws\nout/'],
  vim: ['Vim', '[._]*.s[a-v][a-z]\n[._]*.sw[a-p]\nSession.vim\ntags'],
}

export const gitignore = (keys: string[]) =>
  keys
    .filter((k) => GITIGNORE[k])
    .map((k) => `# ${GITIGNORE[k][0]}\n${GITIGNORE[k][1]}`)
    .join('\n\n') + '\n'

// ---------------------------------------------------------------- Unicode

const CATEGORIES: [RegExp, string][] = [
  [/\p{Lu}/u, 'Uppercase letter'], [/\p{Ll}/u, 'Lowercase letter'], [/\p{L}/u, 'Letter'], [/\p{Nd}/u, 'Digit'], [/\p{N}/u, 'Number'],
  [/\p{Extended_Pictographic}/u, 'Emoji or pictograph'], [/\p{M}/u, 'Combining mark'], [/\p{Zs}/u, 'Space'], [/\p{Cc}/u, 'Control character'],
  [/\p{Cf}/u, 'Invisible format character'], [/\p{P}/u, 'Punctuation'], [/\p{Sc}/u, 'Currency symbol'], [/\p{Sm}/u, 'Math symbol'], [/\p{S}/u, 'Symbol'],
  [/\p{Co}/u, 'Private use'], [/\p{Z}/u, 'Separator'],
]
const SPECIAL_NAMES: Record<number, string> = {
  0x09: 'TAB', 0x0a: 'LINE FEED', 0x0d: 'CARRIAGE RETURN', 0x20: 'SPACE', 0xa0: 'NO-BREAK SPACE', 0xad: 'SOFT HYPHEN', 0x200b: 'ZERO WIDTH SPACE',
  0x200c: 'ZERO WIDTH NON-JOINER', 0x200d: 'ZERO WIDTH JOINER', 0x200e: 'LEFT-TO-RIGHT MARK', 0x200f: 'RIGHT-TO-LEFT MARK', 0x2028: 'LINE SEPARATOR',
  0x202f: 'NARROW NO-BREAK SPACE', 0x2060: 'WORD JOINER', 0xfeff: 'BYTE ORDER MARK', 0xfe0f: 'VARIATION SELECTOR-16', 0x2013: 'EN DASH', 0x2014: 'EM DASH',
}

export function inspectChar(ch: string) {
  const cp = ch.codePointAt(0)!
  const cat = SPECIAL_NAMES[cp] ?? CATEGORIES.find(([re]) => re.test(ch))?.[1] ?? 'Other'
  const bytes = Array.from(enc.encode(ch), (b) => b.toString(16).toUpperCase().padStart(2, '0')).join(' ')
  const u16 = Array.from({ length: ch.length }, (_, i) => ch.charCodeAt(i).toString(16).toUpperCase().padStart(4, '0')).join(' ')
  const shown = /\p{C}|\p{Z}/u.test(ch) ? `(${cp === 0x20 ? 'space' : 'invisible'})` : ch
  return { char: shown, code: `U+${cp.toString(16).toUpperCase().padStart(4, '0')}`, cat, bytes, u16, html: `&#${cp};` }
}

// ---------------------------------------------------------------- Morse

const MORSE: Record<string, string> = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..',
  '0': '-----', '1': '.----', '2': '..---', '3': '...--', '4': '....-', '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.',
  '.': '.-.-.-', ',': '--..--', '?': '..--..', "'": '.----.', '!': '-.-.--', '/': '-..-.', '(': '-.--.', ')': '-.--.-', '&': '.-...', ':': '---...', ';': '-.-.-.', '=': '-...-', '+': '.-.-.', '-': '-....-', _: '..--.-', '"': '.-..-.', $: '...-..-', '@': '.--.-.',
}
const UNMORSE = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]))

export function toMorse(text: string): { out: string; skipped: string[] } {
  const skipped = new Set<string>()
  const words = text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toUpperCase()
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) =>
      [...w]
        .map((c) => {
          if (MORSE[c]) return MORSE[c]
          skipped.add(c)
          return ''
        })
        .filter(Boolean)
        .join(' '),
    )
    .filter(Boolean)
  return { out: words.join(' / '), skipped: [...skipped] }
}

export function fromMorse(code: string): string {
  const norm = code.replace(/[\u00b7\u2022\u2219\u22c5]/g, '.').replace(/[\u2212\u2013_]/g, '-').trim()
  if (/[^.\-\s/|]/.test(norm)) throw new KitError('Morse code uses only dots, dashes, spaces and / between words.')
  return norm
    .split(/\s*[/|]\s*|\s{3,}|\n+/)
    .filter(Boolean)
    .map((w) =>
      w
        .split(/\s+/)
        .map((l) => UNMORSE[l] ?? '?')
        .join(''),
    )
    .join(' ')
}

// ---------------------------------------------------------------- ROT-N

export function rot(text: string, n: number): string {
  const k = ((Math.round(n) % 26) + 26) % 26
  return text.replace(/[a-z]/gi, (c) => {
    const base = c <= 'Z' ? 65 : 97
    return String.fromCharCode(((c.charCodeAt(0) - base + k) % 26) + base)
  })
}

// ---------------------------------------------------------------- text to binary

export function textToBytes(text: string, format: 'binary' | 'hex' | 'decimal', sep = ' '): string {
  return Array.from(enc.encode(text), (b) => (format === 'binary' ? b.toString(2).padStart(8, '0') : format === 'hex' ? b.toString(16).toUpperCase().padStart(2, '0') : String(b))).join(sep)
}

export function bytesToText(input: string, format: 'binary' | 'hex' | 'decimal'): string {
  const s = input.trim()
  let parts: string[]
  if (format === 'binary') {
    if (/[^01\s,]/.test(s)) throw new KitError('Binary uses only 0 and 1. Separate bytes with spaces, or run them together in groups of eight.')
    const joined = s.split(/[\s,]+/).filter(Boolean)
    parts = joined.length === 1 || joined.every((p) => p.length === 8) ? (joined.length === 1 ? joined[0].match(/.{1,8}/g) || [] : joined) : joined
    if (joined.length === 1 && joined[0].length % 8) throw new KitError(`That binary is ${joined[0].length} digits long, which is not a whole number of 8-bit bytes.`)
  } else if (format === 'hex') {
    const clean = s.replace(/0x/gi, '').replace(/[\s,:]+/g, s.includes(' ') || s.includes(',') || s.includes(':') ? ' ' : '')
    if (/[^0-9a-f ]/i.test(clean)) throw new KitError('Hex uses only 0 to 9 and A to F.')
    parts = clean.includes(' ') ? clean.split(' ').filter(Boolean) : clean.match(/.{1,2}/g) || []
    if (!clean.includes(' ') && clean.length % 2) throw new KitError('That hex has an odd number of digits, so the last byte is incomplete.')
  } else {
    if (/[^0-9\s,]/.test(s)) throw new KitError('Decimal bytes are whole numbers from 0 to 255 separated by spaces.')
    parts = s.split(/[\s,]+/).filter(Boolean)
  }
  const radix = format === 'binary' ? 2 : format === 'hex' ? 16 : 10
  const bytes = new Uint8Array(
    parts.map((p) => {
      const n = parseInt(p, radix)
      if (!(n >= 0 && n <= 255)) throw new KitError(`"${p}" is not a byte (0 to 255).`)
      return n
    }),
  )
  return utf8(bytes, 'That input')
}

// ---------------------------------------------------------------- specs

const indentField: KitField = {
  key: 'indent',
  label: 'Indent with',
  type: 'select',
  default: '2',
  options: [
    ['2', '2 spaces'],
    ['4', '4 spaces'],
    ['tab', 'Tabs'],
  ],
  show: (o) => o.mode !== 'minify',
}
const modeField = (pretty: string): KitField => ({
  key: 'mode',
  label: 'Mode',
  type: 'select',
  default: 'pretty',
  options: [
    ['pretty', pretty],
    ['minify', 'Minify'],
  ],
})

const SAMPLE_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
const SAMPLE_JWT =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkphbmUgRG9lIiwicm9sZSI6ImVkaXRvciIsImlhdCI6MTcwMDAwMDAwMCwiZXhwIjoxNzAwMDAzNjAwfQ.4pcPyMD09olPSyXnrXCjTwXyr4BsezdI1AVTmud2fU4'

const BITS = ['suid', 'sgid', 'sticky', 'ur', 'uw', 'ux', 'gr', 'gw', 'gx', 'or', 'ow', 'ox']
const BIT_LABEL: Record<string, string> = {
  ur: 'Owner: read', uw: 'Owner: write', ux: 'Owner: execute', gr: 'Group: read', gw: 'Group: write', gx: 'Group: execute', or: 'Others: read', ow: 'Others: write', ox: 'Others: execute',
  suid: 'Special: setuid', sgid: 'Special: setgid', sticky: 'Special: sticky bit',
}
const BIT_DEFAULT: Record<string, boolean> = { ur: true, uw: true, ux: true, gr: true, gx: true, or: true, ox: true }

export const SPECS: KitSpec[] = [
  {
    slug: 'base64-encode-decode',
    input: { kind: 'text', placeholder: 'Text to encode, or Base64 to decode…', sample: 'Hello, world! Ünïcödé and emoji work too: \u{1F680}' },
    live: true,
    fields: [
      { key: 'mode', label: 'Mode', type: 'select', default: 'encode', options: [['encode', 'Encode text to Base64'], ['decode', 'Decode Base64 to text']] },
      { key: 'urlsafe', label: 'URL-safe alphabet (- and _, no padding)', type: 'checkbox', default: false, show: (o) => o.mode === 'encode' },
    ],
    run: ({ text, opts }) => ({ type: 'text', text: str(opts, 'mode') === 'decode' ? base64Decode(text) : base64Encode(text, bool(opts, 'urlsafe')) }),
  },
  {
    slug: 'url-encode-decode',
    input: { kind: 'text', placeholder: 'Text or a URL…', sample: 'https://example.com/search?q=café & crème&page=2' },
    live: true,
    fields: [
      { key: 'mode', label: 'Mode', type: 'select', default: 'encode', options: [['encode', 'Encode'], ['decode', 'Decode']] },
      {
        key: 'scope',
        label: 'Encode as',
        type: 'select',
        default: 'component',
        options: [['component', 'A value (encodes / ? & = too)'], ['full', 'A whole URL (keeps / ? & =)']],
        show: (o) => o.mode !== 'decode',
        help: 'Use "a value" for one query parameter or path segment, and "a whole URL" to fix spaces and accents in a complete address.',
      },
      { key: 'plus', label: 'Treat + as a space (form data)', type: 'checkbox', default: true, show: (o) => o.mode === 'decode' },
    ],
    run: ({ text, opts }) => ({ type: 'text', text: str(opts, 'mode') === 'decode' ? urlDecode(text, bool(opts, 'plus')) : urlEncode(text, str(opts, 'scope') === 'full' ? 'full' : 'component') }),
  },
  {
    slug: 'html-entity-encoder',
    input: { kind: 'text', sample: '<p class="note">Fish & chips cost £5 © 2025, "café" style</p>' },
    live: true,
    fields: [
      { key: 'mode', label: 'Mode', type: 'select', default: 'encode', options: [['encode', 'Encode to entities'], ['decode', 'Decode entities']] },
      { key: 'scope', label: 'Which characters', type: 'select', default: 'minimal', options: [['minimal', 'Only & < > " \''], ['all', 'Those plus every non-ASCII character']], show: (o) => o.mode !== 'decode' },
      { key: 'style', label: 'Entity style', type: 'select', default: 'named', options: [['named', 'Named where one exists (&copy;)'], ['decimal', 'Decimal (&#169;)'], ['hex', 'Hex (&#xA9;)']], show: (o) => o.mode !== 'decode' },
    ],
    run: ({ text, opts }) => ({
      type: 'text',
      text: str(opts, 'mode') === 'decode' ? htmlDecode(text) : htmlEncode(text, str(opts, 'scope') === 'all' ? 'all' : 'minimal', (str(opts, 'style') || 'named') as 'named' | 'decimal' | 'hex'),
    }),
  },
  {
    slug: 'jwt-decoder',
    input: { kind: 'text', label: 'Your JWT', placeholder: 'eyJhbGciOi…', sample: SAMPLE_JWT, rows: 6 },
    live: true,
    run: ({ text }) => {
      const j = decodeJwt(text)
      const lines = [
        'SIGNATURE NOT VERIFIED. This only decodes the token. Anyone can create a token that decodes like this; only a server holding the key can tell if it is genuine.',
        '',
        `Status: ${j.status}`,
        ...j.times.map(([k, v]) => `${k}: ${v}`),
        '',
        '// Header',
        JSON.stringify(j.header, null, 2),
        '',
        '// Payload',
        JSON.stringify(j.payload, null, 2),
        '',
        `// Signature (${j.signature.length} characters, ${j.header.alg ? String(j.header.alg) : 'unknown algorithm'})`,
        j.signature || '(empty: this token is unsigned, alg "none")',
      ]
      return { type: 'text', text: lines.join('\n') }
    },
  },
  {
    slug: 'uuid-generator',
    input: { kind: 'none' },
    action: 'Generate UUIDs',
    fields: [
      { key: 'version', label: 'Version', type: 'select', default: 'v4', options: [['v4', 'Version 4 (random)'], ['v7', 'Version 7 (time-ordered)']], help: 'Version 7 starts with the current time, so new IDs sort after older ones. That suits database keys.' },
      { key: 'count', label: 'How many', type: 'number', default: 5, min: 1, max: 1000 },
      { key: 'upper', label: 'Uppercase', type: 'checkbox', default: false },
      { key: 'nohyphen', label: 'Remove hyphens', type: 'checkbox', default: false },
    ],
    run: ({ opts }) => {
      const n = Math.min(1000, Math.max(1, Math.round(num(opts, 'count')) || 1))
      let ids = str(opts, 'version') === 'v7' ? uuidV7Batch(n) : Array.from({ length: n }, uuidV4)
      if (bool(opts, 'nohyphen')) ids = ids.map((u) => u.replace(/-/g, ''))
      if (bool(opts, 'upper')) ids = ids.map((u) => u.toUpperCase())
      return { type: 'text', text: ids.join('\n'), filename: 'uuids.txt' }
    },
  },
  {
    slug: 'unix-timestamp-converter',
    input: { kind: 'text', label: 'A timestamp or a date', placeholder: '1700000000, or 2025-03-14 15:09', sample: '1700000000', rows: 3 },
    live: true,
    fields: [
      { key: 'unit', label: 'A number is in', type: 'select', default: 'auto', options: [['auto', 'Detect automatically'], ['s', 'Seconds'], ['ms', 'Milliseconds'], ['us', 'Microseconds'], ['ns', 'Nanoseconds']] },
    ],
    run: ({ text, opts }) => {
      const t = text.trim()
      if (t.toLowerCase() === 'now') return { type: 'rows', headline: 'Now', rows: describeTime(Date.now()) }
      if (/^-?\d+(\.\d+)?$/.test(t)) {
        const { ms, unit } = timestampToMs(t, str(opts, 'unit') || 'auto')
        return { type: 'rows', headline: `Read as ${UNIT_NAME[unit]}`, rows: describeTime(ms), note: 'Numbers with 10 digits are read as seconds and 13 digits as milliseconds. Pick the unit on the right if the guess is wrong.' }
      }
      const ms = Date.parse(t)
      if (Number.isNaN(ms)) throw new KitError('That is neither a number nor a date this browser can read. Try a form like 2025-03-14 15:09 or 2025-03-14T15:09:00Z.')
      return { type: 'rows', headline: `Unix time ${Math.floor(ms / 1000)}`, rows: describeTime(ms), note: 'A date without a time zone (no Z or +hh:mm) is read in your local time zone.' }
    },
  },
  {
    slug: 'regex-tester',
    input: { kind: 'text', label: 'Test text', sample: 'Contact sales@example.com or support@example.org before 2025-06-30.\nInvoices: INV-1042, INV-1077.' },
    live: true,
    fields: [
      { key: 'pattern', label: 'Pattern', type: 'text', default: '(?<user>[\\w.+-]+)@(?<domain>[\\w-]+\\.[a-z]{2,})', placeholder: 'No slashes needed' },
      { key: 'flags', label: 'Flags', type: 'text', default: 'gi', help: 'g all matches (always on here), i ignore case, m multiline, s dot matches new lines, u Unicode, y sticky.' },
    ],
    run: async ({ text, opts }) => {
      const pattern = str(opts, 'pattern')
      if (!pattern) throw new KitError('Type a pattern on the right.')
      const flags = str(opts, 'flags').replace(/\s/g, '')
      if (/[^dgimsuyv]/.test(flags)) throw new KitError(`"${flags.match(/[^dgimsuyv]/)![0]}" is not a JavaScript regex flag. Use d, g, i, m, s, u, v or y.`)
      const { matches, truncated } = await findMatchesSafely(pattern, flags, text)
      if (!matches.length) return { type: 'empty', message: 'No matches.' }
      const groupCount = Math.max(0, ...matches.map((m) => m.groups.length))
      const names = Object.keys(matches[0].named)
      const head = ['#', 'Index', 'Match', ...Array.from({ length: groupCount }, (_, i) => `Group ${i + 1}${names[i] ? ` (${names[i]})` : ''}`)]
      const body = matches.map((m, i) => [String(i + 1), String(m.index), m.match, ...Array.from({ length: groupCount }, (_, k) => m.groups[k] ?? '')])
      if (truncated) body.push(['', '', 'Stopped after 1,000 matches', ...Array(groupCount).fill('')])
      return { type: 'table', head, body, filename: 'regex-matches.csv' }
    },
  },
  {
    slug: 'sql-formatter',
    input: { kind: 'text', label: 'Your SQL', sample: "select u.id, u.name, count(o.id) as orders from users u left join orders o on o.user_id = u.id and o.status = 'paid' where u.created_at > '2024-01-01' group by u.id, u.name having count(o.id) > 3 order by orders desc limit 20;" },
    live: true,
    fields: [
      { key: 'indent', label: 'Indent with', type: 'select', default: '2', options: [['2', '2 spaces'], ['4', '4 spaces'], ['tab', 'Tabs']] },
      { key: 'upper', label: 'UPPERCASE keywords', type: 'checkbox', default: true },
    ],
    run: ({ text, opts }) => ({ type: 'text', text: formatSql(text, indentOf(str(opts, 'indent')), bool(opts, 'upper')), filename: 'query.sql' }),
  },
  {
    slug: 'xml-formatter',
    input: { kind: 'text', label: 'Your XML', sample: '<?xml version="1.0" encoding="UTF-8"?><catalog><book id="bk101"><author>Gambardella, Matthew</author><title>XML Developer\'s Guide</title><price currency="USD">44.95</price></book><book id="bk102"><author>Ralls, Kim</author><title>Midnight Rain</title><price currency="USD">5.95</price></book></catalog>' },
    live: true,
    fields: [modeField('Pretty print'), indentField],
    run: ({ text, opts }) => ({ type: 'text', text: formatXml(text, str(opts, 'mode') === 'minify' ? 'minify' : 'pretty', indentOf(str(opts, 'indent'))), filename: 'formatted.xml' }),
  },
  {
    slug: 'html-formatter',
    input: { kind: 'text', label: 'Your HTML', sample: '<!DOCTYPE html><html><head><title>Demo</title><style>body{margin:0}</style></head><body><div class="card"><h1>Hello</h1><p>This is <strong>bold</strong> and <a href="/x">a link</a>.</p><ul><li>One</li><li>Two</li></ul></div></body></html>' },
    live: true,
    fields: [modeField('Beautify'), indentField, { key: 'comments', label: 'Keep comments', type: 'checkbox', default: true, show: (o) => o.mode === 'minify' }],
    run: ({ text, opts }) => ({ type: 'text', text: formatHtml(text, str(opts, 'mode') === 'minify' ? 'minify' : 'pretty', indentOf(str(opts, 'indent')), bool(opts, 'comments')), filename: 'formatted.html' }),
  },
  {
    slug: 'css-formatter',
    input: { kind: 'text', label: 'Your CSS', sample: '/* card */ .card{display:flex;gap:1rem;padding:calc(1rem + 2px)}.card > h2,.card .title{font:600 1.25rem/1.3 system-ui,sans-serif;color:#222}@media (max-width:600px){.card{flex-direction:column}}a:hover::after{content:"\u2192"}' },
    live: true,
    fields: [modeField('Beautify'), indentField, { key: 'license', label: 'Keep /*! license */ comments', type: 'checkbox', default: true, show: (o) => o.mode === 'minify' }],
    run: ({ text, opts }) => {
      const out = str(opts, 'mode') === 'minify' ? minifyCss(text, bool(opts, 'license')) : beautifyCss(text, indentOf(str(opts, 'indent')))
      return { type: 'text', text: out, filename: str(opts, 'mode') === 'minify' ? 'styles.min.css' : 'styles.css' }
    },
  },
  {
    slug: 'cron-explainer',
    input: { kind: 'text', label: 'Cron schedule', placeholder: '*/15 9-17 * * 1-5', sample: '30 9 * * 1-5', rows: 2 },
    live: true,
    run: ({ text }) => {
      const sentence = explainCron(text)
      const runs = nextCronRuns(text, new Date(), 5)
      const fmt = (d: Date) => d.toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
      return {
        type: 'rows',
        headline: sentence,
        rows: runs.length ? runs.map((d, i): KitRow => [`Run ${i + 1}`, fmt(d)]) : [['Next runs', 'None in the next 8 years (for example, 30 February never happens).']],
        note: `Times are in your time zone, ${Intl.DateTimeFormat().resolvedOptions().timeZone}. A server runs cron in its own time zone, which is often UTC.`,
      }
    },
  },
  {
    slug: 'http-status-codes',
    input: { kind: 'none' },
    live: true,
    fields: [{ key: 'q', label: 'Filter', type: 'text', default: '', placeholder: '404, redirect, 5xx…' }],
    run: ({ opts }) => {
      const rows = filterStatus(str(opts, 'q'))
      if (!rows.length) return { type: 'empty', message: 'No status code matches that.' }
      return { type: 'table', head: ['Code', 'Name', 'Meaning'], body: rows.map(([c, n, d]) => [String(c), n, d]), filename: 'http-status-codes.csv' }
    },
  },
  {
    slug: 'number-base-converter',
    input: { kind: 'text', label: 'A number', placeholder: '255, 0xff, 0b1010…', sample: '0xDEADBEEF', rows: 2 },
    live: true,
    fields: [
      { key: 'from', label: 'It is written in', type: 'select', default: 'auto', options: [['auto', 'Detect (0x, 0o, 0b prefixes, else decimal)'], ['2', 'Binary (2)'], ['8', 'Octal (8)'], ['10', 'Decimal (10)'], ['16', 'Hexadecimal (16)'], ['custom', 'Another base']] },
      { key: 'fromBase', label: 'Input base', type: 'number', default: 36, min: 2, max: 36, show: (o) => o.from === 'custom' },
      { key: 'to', label: 'Also show base', type: 'number', default: 36, min: 2, max: 36 },
    ],
    run: ({ text, opts }) => {
      const from = str(opts, 'from')
      let base: number
      let digits = text
      if (from === 'auto') ({ base, digits } = detectBase(text))
      else base = from === 'custom' ? num(opts, 'fromBase') : Number(from)
      if (!(base >= 2 && base <= 36)) throw new KitError('Bases run from 2 to 36.')
      if (base !== 10 || from !== 'auto') digits = digits.replace(/^(-?)0[xob]/i, (m, s) => (from === 'auto' || (base === 16 && /x/i.test(m)) || (base === 8 && /o/i.test(m)) || (base === 2 && /b/i.test(m)) ? s : m))
      const n = parseBigInt(digits, base)
      const to = Math.min(36, Math.max(2, Math.round(num(opts, 'to')) || 36))
      const bits = n < 0n ? -n : n
      return {
        type: 'rows',
        headline: `${toBase(n, 10)} in decimal`,
        rows: [
          ['Binary', toBase(n, 2)],
          ['Octal', toBase(n, 8)],
          ['Decimal', toBase(n, 10)],
          ['Hexadecimal', toBase(n, 16).toUpperCase()],
          [`Base ${to}`, toBase(n, to)],
          ['Bits needed', String(bits === 0n ? 1 : bits.toString(2).length)],
        ],
      }
    },
  },
  {
    slug: 'chmod-calculator',
    input: { kind: 'none' },
    live: true,
    fields: [
      { key: 'mode', label: 'Start from', type: 'select', default: 'boxes', options: [['boxes', 'Tick the permissions'], ['octal', 'Type an octal number']] },
      { key: 'octal', label: 'Octal mode', type: 'text', default: '644', placeholder: '755', show: (o) => o.mode === 'octal' },
      ...BITS.map((k): KitField => ({ key: k, label: BIT_LABEL[k], type: 'checkbox', default: !!BIT_DEFAULT[k], show: (o) => o.mode !== 'octal' })),
    ],
    run: ({ opts }) => {
      const bits = str(opts, 'mode') === 'octal' ? chmodFromOctal(str(opts, 'octal')) : BITS.map((k) => bool(opts, k))
      const { octal, symbolic } = chmodFromBits(bits)
      const who = (i: number) => (['read', 'write', 'execute'].filter((_, k) => bits[3 + i + k]).join(', ') || 'nothing')
      return {
        type: 'rows',
        headline: `${octal}  ${symbolic}`,
        rows: [
          ['Octal', octal],
          ['Symbolic', symbolic],
          ['Command', `chmod ${octal} filename`],
          ['Owner can', who(0)],
          ['Group can', who(3)],
          ['Others can', who(6)],
        ],
        note: 'For a folder, execute means permission to open it and reach the files inside.',
      }
    },
  },
  {
    slug: 'subnet-calculator',
    input: { kind: 'none' },
    live: true,
    fields: [{ key: 'cidr', label: 'IPv4 address and prefix', type: 'text', default: '192.168.1.130/26', placeholder: '10.0.0.0/8 or 192.168.1.10 255.255.255.0' }],
    run: ({ opts }) => {
      const s = subnet(str(opts, 'cidr'))
      return {
        type: 'rows',
        headline: `${s.network}/${s.prefix}`,
        rows: [
          ['Network address', s.network],
          ['Broadcast address', s.prefix >= 31 ? '(none for /31 and /32)' : s.broadcast],
          ['First usable host', s.first],
          ['Last usable host', s.last],
          ['Usable hosts', s.usable.toLocaleString('en-US')],
          ['Total addresses', s.total.toLocaleString('en-US')],
          ['Subnet mask', s.mask],
          ['Wildcard mask', s.wildcard],
          ['Class', s.cls],
          ['Type', s.loopback ? 'Loopback' : s.private ? 'Private (RFC 1918)' : 'Public or special'],
        ],
      }
    },
  },
  {
    slug: 'user-agent-parser',
    input: { kind: 'none' },
    live: true,
    fields: [
      {
        key: 'ua',
        label: 'User agent string',
        type: 'textarea',
        rows: 4,
        default: typeof navigator !== 'undefined' && navigator.userAgent ? navigator.userAgent : SAMPLE_UA,
        help: 'Filled in with your own browser to start. Paste any other one to read it.',
      },
    ],
    run: ({ opts }) => {
      const ua = str(opts, 'ua').trim()
      if (!ua) return { type: 'empty', message: 'Paste a user agent string.' }
      const p = parseUserAgent(ua)
      return {
        type: 'rows',
        headline: `${p.browser}${p.version ? ` ${p.version.split('.')[0]}` : ''} on ${p.os}`,
        rows: [
          ['Browser', p.browser],
          ['Version', p.version || 'Unknown'],
          ['Engine', p.engine],
          ['Operating system', p.os],
          ['Device type', p.device],
          ...(p.bot ? ([['Bot name', p.bot]] as KitRow[]) : []),
        ],
        note: 'Browsers now freeze parts of this string for privacy: Windows 11 still says Windows NT 10.0, and macOS often reports 10.15.7. Treat the OS version as a hint, not a fact.',
      }
    },
  },
  {
    slug: 'url-parser',
    input: { kind: 'text', label: 'A URL', sample: 'https://user@shop.example.com:8443/products/shoes?colour=red&size=42&sort=price#reviews', rows: 3 },
    live: true,
    run: ({ text }) => {
      const { rows, assumed } = parseUrlParts(text)
      const body = rows.map(([k, v]) => [k, v])
      if (assumed) body.unshift(['Note', 'No scheme given, so https:// was assumed'])
      return { type: 'table', head: ['Part', 'Value'], body, filename: 'url-parts.csv' }
    },
  },
  {
    slug: 'curl-to-fetch',
    input: {
      kind: 'text',
      label: 'curl command',
      sample: `curl -X POST 'https://api.example.com/v1/items' \\\n  -H 'Content-Type: application/json' \\\n  -H "Authorization: Bearer YOUR_TOKEN" \\\n  --data-raw '{"name":"Desk lamp","price":39.5}'`,
    },
    live: true,
    run: ({ text }) => ({ type: 'text', text: curlToFetch(text), filename: 'request.js' }),
  },
  {
    slug: 'gitignore-generator',
    input: { kind: 'none' },
    live: true,
    fields: Object.entries(GITIGNORE).map(([k, [label]]): KitField => ({ key: k, label, type: 'checkbox', default: k === 'node' || k === 'macos' || k === 'vscode' })),
    run: ({ opts }) => {
      const keys = Object.keys(GITIGNORE).filter((k) => bool(opts, k))
      if (!keys.length) return { type: 'empty', message: 'Tick at least one language, tool or operating system.' }
      return { type: 'text', text: gitignore(keys), filename: '.gitignore' }
    },
  },
  {
    slug: 'unicode-inspector',
    input: { kind: 'text', sample: 'Café \u200b👍🏽 ½ €', rows: 4 },
    live: true,
    run: ({ text }) => {
      const chars = [...text]
      const body = chars.slice(0, 2000).map((c) => {
        const x = inspectChar(c)
        return [x.char, x.code, x.cat, x.bytes, x.u16, x.html]
      })
      if (chars.length > 2000) body.push(['', '', `Showing the first 2,000 of ${chars.length.toLocaleString('en-US')} characters`, '', '', ''])
      return { type: 'table', head: ['Character', 'Code point', 'Kind', 'UTF-8 bytes', 'UTF-16', 'HTML'], body, filename: 'characters.csv' }
    },
  },
  {
    slug: 'morse-code-translator',
    input: { kind: 'text', sample: 'SOS we need help' },
    live: true,
    fields: [{ key: 'mode', label: 'Direction', type: 'select', default: 'auto', options: [['auto', 'Detect'], ['encode', 'Text to Morse'], ['decode', 'Morse to text']] }],
    run: ({ text, opts }) => {
      let mode = str(opts, 'mode')
      if (mode === 'auto') mode = /^[\s.\-/|\u00b7\u2022_\u2212]+$/.test(text) ? 'decode' : 'encode'
      if (mode === 'decode') return { type: 'text', text: fromMorse(text) }
      const { out, skipped } = toMorse(text)
      return { type: 'text', text: out + (skipped.length ? `\n\n(Not in Morse code, left out: ${skipped.join(' ')})` : '') }
    },
  },
  {
    slug: 'rot13',
    input: { kind: 'text', sample: 'Why did the chicken cross the road? Gb trg gb gur bgure fvqr!' },
    live: true,
    fields: [
      { key: 'shift', label: 'Shift by', type: 'number', default: 13, min: 1, max: 25, help: '13 is ROT13, which undoes itself. 3 is the classic Caesar cipher.' },
      { key: 'dir', label: 'Direction', type: 'select', default: 'forward', options: [['forward', 'Encode (shift forward)'], ['back', 'Decode (shift back)']] },
    ],
    run: ({ text, opts }) => {
      const n = Math.round(num(opts, 'shift')) || 13
      return { type: 'text', text: rot(text, str(opts, 'dir') === 'back' ? -n : n), mono: false }
    },
  },
  {
    slug: 'text-to-binary',
    input: { kind: 'text', sample: 'Hi 👋' },
    live: true,
    fields: [
      { key: 'mode', label: 'Direction', type: 'select', default: 'encode', options: [['encode', 'Text to code'], ['decode', 'Code to text']] },
      { key: 'format', label: 'Format', type: 'select', default: 'binary', options: [['binary', 'Binary (8 bits per byte)'], ['hex', 'Hexadecimal'], ['decimal', 'Decimal bytes']] },
    ],
    run: ({ text, opts }) => {
      const f = (str(opts, 'format') || 'binary') as 'binary' | 'hex' | 'decimal'
      return { type: 'text', text: str(opts, 'mode') === 'decode' ? bytesToText(text, f) : textToBytes(text, f) }
    },
  },
]
