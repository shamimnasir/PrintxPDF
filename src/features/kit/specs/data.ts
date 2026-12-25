import { bool, KitError, num, str, type KitOpts, type KitOutput, type KitSpec } from '../types'

// Data tools: JSON, CSV, YAML, XML and spreadsheets. Every parser and emitter here is our own
// except the spreadsheet reader and writer, which load SheetJS only when a spreadsheet tool runs.

type Json = null | boolean | number | string | Json[] | { [k: string]: Json }
const isObj = (v: unknown): v is Record<string, Json> => typeof v === 'object' && v !== null && !Array.isArray(v)

// ---------------------------------------------------------------- positions and excerpts

/** 1-based line and column of a character offset. */
export function lineCol(text: string, pos: number) {
  const before = text.slice(0, Math.max(0, Math.min(pos, text.length)))
  const lines = before.split('\n')
  return { line: lines.length, col: lines[lines.length - 1].length + 1 }
}

/** The offending line with a caret under the column, for error messages. */
export function excerpt(text: string, line: number, col: number) {
  const src = (text.split('\n')[line - 1] ?? '').replace(/\r$/, '')
  const start = Math.max(0, col - 41)
  const shown = src.slice(start, start + 80).replace(/\t/g, ' ')
  return `${start ? '…' : ''}${shown}\n${' '.repeat((start ? 1 : 0) + col - 1 - start)}^`
}

// ---------------------------------------------------------------- JSON

/**
 * Finds where a JSON text first goes wrong. JSON.parse error messages differ between browsers,
 * so instead of reading them we walk the text with a small strict scanner of our own.
 */
export function locateJsonError(text: string): { pos: number; message: string } | null {
  let i = 0
  const n = text.length
  const fail = (message: string, at = i): never => {
    throw { pos: at, message }
  }
  const ws = () => {
    while (i < n && (text[i] === ' ' || text[i] === '\t' || text[i] === '\n' || text[i] === '\r')) i++
  }
  const describe = (c: string | undefined) => (c === undefined ? 'the end of the text' : `"${c}"`)
  const value = (): void => {
    ws()
    const c = text[i]
    if (c === '{') {
      i++
      ws()
      if (text[i] === '}') {
        i++
        return
      }
      for (;;) {
        ws()
        if (text[i] !== '"') fail(text[i] === '}' ? 'Trailing comma before "}"' : `Expected a property name in double quotes, found ${describe(text[i])}`)
        string()
        ws()
        if (text[i] !== ':') fail(`Expected ":" after the property name, found ${describe(text[i])}`)
        i++
        value()
        ws()
        if (text[i] === ',') {
          i++
          continue
        }
        if (text[i] === '}') {
          i++
          return
        }
        fail(`Expected "," or "}" after a value, found ${describe(text[i])}`)
      }
    }
    if (c === '[') {
      i++
      ws()
      if (text[i] === ']') {
        i++
        return
      }
      for (;;) {
        ws()
        if (text[i] === ']') fail('Trailing comma before "]"')
        value()
        ws()
        if (text[i] === ',') {
          i++
          continue
        }
        if (text[i] === ']') {
          i++
          return
        }
        fail(`Expected "," or "]" after a value, found ${describe(text[i])}`)
      }
    }
    if (c === '"') return string()
    if (c === "'") fail('Strings must use double quotes, not single quotes')
    if (c === '-' || (c >= '0' && c <= '9')) return number()
    for (const lit of ['true', 'false', 'null']) {
      if (text.startsWith(lit, i)) {
        i += lit.length
        return
      }
    }
    if (c === undefined) fail('The text ended where a value was expected')
    const word = /^[A-Za-z_]+/.exec(text.slice(i))?.[0]
    if (word === 'undefined' || word === 'NaN' || word === 'Infinity') fail(`${word} is not allowed in JSON`)
    fail(`Unexpected ${describe(c)} where a value was expected`)
  }
  const string = () => {
    const start = i
    i++
    for (;;) {
      if (i >= n) fail('This string is never closed', start)
      const ch = text[i]
      if (ch === '"') {
        i++
        return
      }
      if (ch === '\n' || ch === '\r') fail('Line breaks are not allowed inside a string; write \\n instead')
      if (ch < ' ') fail('Control characters are not allowed inside a string')
      if (ch === '\\') {
        const e = text[i + 1]
        if (e === 'u') {
          if (!/^[0-9a-fA-F]{4}$/.test(text.slice(i + 2, i + 6))) fail('\\u must be followed by four hex digits')
          i += 6
          continue
        }
        if (!e || !'"\\/bfnrt'.includes(e)) fail(`Invalid escape "\\${e ?? ''}"`)
        i += 2
        continue
      }
      i++
    }
  }
  const number = () => {
    const m = /^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?/.exec(text.slice(i))
    if (!m) fail('Invalid number')
    i += m![0].length
    if (/^[0-9.]/.test(text[i] ?? '')) fail('Invalid number (leading zeros and lone dots are not allowed)')
  }
  try {
    ws()
    if (i >= n) return { pos: 0, message: 'There is no JSON to read' }
    value()
    ws()
    if (i < n) fail(`Unexpected ${describe(text[i])} after the end of the JSON value`)
    return null
  } catch (e) {
    if (e && typeof e === 'object' && 'pos' in e) return e as { pos: number; message: string }
    throw e
  }
}

/** A short one-line piece of the text around a position, for error messages. */
export function nearText(text: string, pos: number) {
  const lineStart = text.lastIndexOf('\n', pos - 1) + 1
  const lineEnd = text.indexOf('\n', pos)
  const line = text.slice(lineStart, lineEnd === -1 ? text.length : lineEnd)
  const at = pos - lineStart
  const from = Math.max(0, at - 24)
  return `${from ? '…' : ''}${line.slice(from, at + 12).trim()}${at + 12 < line.length ? '…' : ''}`
}

function jsonFailure(text: string, e: unknown, label = '') {
  const where = locateJsonError(text)
  const prefix = label ? `${label}: ` : ''
  if (!where) return new KitError(`${prefix}${e instanceof Error ? e.message : 'Invalid JSON'}`)
  const { line, col } = lineCol(text, where.pos)
  const near = nearText(text, where.pos)
  return new KitError(`${prefix}Line ${line}, column ${col}: ${where.message}.${near ? ` Near: ${near}` : ''}`)
}

/** Parses JSON or throws a KitError that names the line and column. */
export function parseJson(raw: string, label = ''): Json {
  const text = raw.replace(/^\ufeff/, '')
  if (!text.trim()) throw new KitError(`${label ? `${label}: ` : ''}Paste some JSON first.`)
  try {
    return JSON.parse(text) as Json
  } catch (e) {
    throw jsonFailure(text, e, label)
  }
}

const NUM_AT = /^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?/

/**
 * Formats JSON while keeping every number exactly as written. JSON.parse would turn
 * 12345678901234567890 into 12345678901234567000 and 1.50 into 1.5; a formatter must not.
 */
export function formatJsonText(raw: string, indent: string, sort = false) {
  const text = raw.replace(/^\ufeff/, '')
  if (!text.trim()) throw new KitError('Paste some JSON first.')
  const tag = `__n${Math.random().toString(36).slice(2, 8)}_`
  const kept: string[] = []
  let out = ''
  let last = ''
  for (let i = 0; i < text.length; ) {
    const c = text[i]
    if (c === '"') {
      let j = i + 1
      while (j < text.length && text[j] !== '"') j += text[j] === '\\' ? 2 : 1
      out += text.slice(i, j + 1)
      i = j + 1
      last = '"'
      continue
    }
    if ((c === '-' || (c >= '0' && c <= '9')) && (last === '' || last === ':' || last === '[' || last === ',')) {
      const m = NUM_AT.exec(text.slice(i, i + 400))
      if (m && !/[0-9.eE+-]/.test(text[i + m[0].length] ?? '')) {
        out += `"${tag}${kept.length}"`
        kept.push(m[0])
        i += m[0].length
        last = '0'
        continue
      }
    }
    if (!/\s/.test(c)) last = c
    out += c
    i++
  }
  let value: Json
  try {
    value = JSON.parse(out) as Json
  } catch (e) {
    throw jsonFailure(text, e)
  }
  const formatted = formatJson(value, indent, sort)
  return kept.length ? formatted.replace(new RegExp(`"${tag}(\\d+)"`, 'g'), (_, k: string) => kept[Number(k)]) : formatted
}

export function sortKeysDeep(v: Json): Json {
  if (Array.isArray(v)) return v.map(sortKeysDeep)
  if (isObj(v))
    return Object.fromEntries(
      Object.keys(v)
        .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))
        .map((k) => [k, sortKeysDeep(v[k])]),
    )
  return v
}

export function formatJson(v: Json, indent: string, sort = false) {
  const value = sort ? sortKeysDeep(v) : v
  if (indent === 'min') return JSON.stringify(value)
  return JSON.stringify(value, null, indent === 'tab' ? '\t' : Number(indent) || 2)
}

// ---------------------------------------------------------------- CSV

/** RFC 4180 reader: quoted fields, doubled quotes, line breaks inside quotes, CRLF or LF. */
export function parseCsv(text: string, delimiter = ','): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let i = 0
  let quoted = false
  let line = 1
  let quoteLine = 0
  const src = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text
  const n = src.length
  const endRow = () => {
    row.push(field)
    rows.push(row)
    row = []
    field = ''
  }
  while (i < n) {
    const c = src[i]
    if (quoted) {
      if (c === '"') {
        if (src[i + 1] === '"') {
          field += '"'
          i += 2
          continue
        }
        quoted = false
        i++
        continue
      }
      if (c === '\n') line++
      field += c
      i++
      continue
    }
    if (c === '"' && field === '') {
      quoted = true
      quoteLine = line
      i++
      continue
    }
    if (c === delimiter) {
      row.push(field)
      field = ''
      i++
      continue
    }
    if (c === '\r' || c === '\n') {
      endRow()
      i += c === '\r' && src[i + 1] === '\n' ? 2 : 1
      line++
      continue
    }
    field += c
    i++
  }
  if (quoted) throw new KitError(`A quoted field that starts on line ${quoteLine} is never closed. Check for a missing " character.`)
  if (field !== '' || row.length) endRow()
  // drop blank lines, which carry no data
  return rows.filter((r) => !(r.length === 1 && r[0] === ''))
}

const DELIMS = [',', ';', '\t', '|']

/** Picks the delimiter that splits the first rows into the most columns, most consistently. */
export function detectDelimiter(text: string): string {
  const sample = text.slice(0, 20000)
  let best = ','
  let bestScore = 0
  for (const d of DELIMS) {
    let rows: string[][]
    try {
      rows = parseCsv(sample, d).slice(0, 20)
    } catch {
      continue
    }
    if (!rows.length) continue
    const width = rows[0].length
    if (width < 2) continue
    const consistent = rows.filter((r) => r.length === width).length / rows.length
    const score = consistent * 10 + Math.min(width, 50) / 100
    if (score > bestScore) {
      bestScore = score
      best = d
    }
  }
  return best
}

export function delimiterFrom(opts: KitOpts, text: string) {
  const d = str(opts, 'delimiter') || 'auto'
  if (d === 'auto') return detectDelimiter(text)
  return d === 'tab' ? '\t' : d
}

/** Quotes a field only when it must be quoted. */
export function csvField(v: string, delimiter = ',') {
  return v.includes('"') || v.includes(delimiter) || v.includes('\n') || v.includes('\r') || /^\s|\s$/.test(v) ? `"${v.replace(/"/g, '""')}"` : v
}

export function toCsv(rows: string[][], delimiter = ',') {
  return rows.map((r) => r.map((c) => csvField(c, delimiter)).join(delimiter)).join('\r\n')
}

/** Header names that are never blank and never repeated. */
export function uniqueHeaders(head: string[]) {
  const used = new Set<string>()
  return head.map((h, i) => {
    const base = h.trim() || `column_${i + 1}`
    let name = base
    for (let k = 2; used.has(name); k++) name = `${base}_${k}`
    used.add(name)
    return name
  })
}

/** Turns a CSV cell into a number, boolean or null where that is clearly what it is. */
export function typedValue(s: string): Json {
  const t = s.trim()
  if (t === '') return null
  if (/^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?$/.test(t)) {
    const n = Number(t)
    // keep long digit strings such as card or account numbers exact
    if (Number.isFinite(n) && (Number.isSafeInteger(n) || /[.eE]/.test(t))) return n
  }
  if (/^(true|false)$/i.test(t)) return t.toLowerCase() === 'true'
  if (/^null$/i.test(t)) return null
  return s
}

/** Reads CSV text into a header and body, padding short rows. */
export function readTable(text: string, opts: KitOpts) {
  if (!text.trim()) throw new KitError('Paste some CSV first.')
  const delimiter = delimiterFrom(opts, text)
  const rows = parseCsv(text, delimiter)
  if (!rows.length) throw new KitError('No rows were found.')
  const header = opts.header === undefined ? true : bool(opts, 'header')
  const width = rows.reduce((m, r) => Math.max(m, r.length), 0)
  const pad = (r: string[]) => (r.length < width ? [...r, ...Array(width - r.length).fill('')] : r)
  const head = header ? uniqueHeaders(pad(rows[0])) : Array.from({ length: width }, (_, i) => `Column ${i + 1}`)
  const body = (header ? rows.slice(1) : rows).map(pad)
  return { head, body, delimiter, header }
}

export function csvToObjects(head: string[], body: string[][], typed: boolean) {
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h, typed ? typedValue(r[i] ?? '') : (r[i] ?? '')])))
}

// ---------------------------------------------------------------- JSON to table

/** Flattens nested objects into dot paths: {a:{b:1}, c:[x]} becomes {"a.b":1, "c.0":"x"}. */
export function flatten(v: Json, prefix = '', out: Record<string, string> = {}): Record<string, string> {
  if (Array.isArray(v)) {
    if (!v.length && prefix) out[prefix] = '[]'
    v.forEach((x, i) => flatten(x, prefix ? `${prefix}.${i}` : String(i), out))
  } else if (isObj(v)) {
    const keys = Object.keys(v)
    if (!keys.length && prefix) out[prefix] = '{}'
    for (const k of keys) flatten(v[k], prefix ? `${prefix}.${k}` : k, out)
  } else {
    out[prefix || 'value'] = v === null ? '' : String(v)
  }
  return out
}

export function jsonToTable(v: Json, flat = true) {
  // {"data": [ {...}, {...} ]}: the common API wrapper is the table, one row per item
  const keys = isObj(v) ? Object.keys(v) : []
  if (keys.length === 1 && Array.isArray((v as Record<string, Json>)[keys[0]]) && ((v as Record<string, Json>)[keys[0]] as Json[]).every(isObj)) v = (v as Record<string, Json>)[keys[0]]
  const items: Json[] = Array.isArray(v) ? v : [v]
  if (!items.length) throw new KitError('The array is empty, so there are no rows to make.')
  const rows = items.map((it) => {
    if (isObj(it)) {
      if (flat) return flatten(it)
      return Object.fromEntries(Object.entries(it).map(([k, x]) => [k, x === null ? '' : typeof x === 'object' ? JSON.stringify(x) : String(x)]))
    }
    if (Array.isArray(it)) return flat ? flatten(it) : { value: JSON.stringify(it) }
    return { value: it === null ? '' : String(it) }
  })
  const head: string[] = []
  const seen = new Set<string>()
  for (const r of rows)
    for (const k of Object.keys(r))
      if (!seen.has(k)) {
        seen.add(k)
        head.push(k)
      }
  return { head, body: rows.map((r) => head.map((h) => r[h] ?? '')) }
}

// ---------------------------------------------------------------- YAML out

const YAML_RESERVED = /^(?:true|false|yes|no|on|off|y|n|null|~)$/i
const YAML_NUMBERISH = /^[-+]?(?:\d[\d_]*(?:\.\d*)?(?:[eE][-+]?\d+)?|\.\d+(?:[eE][-+]?\d+)?|0x[0-9a-fA-F]+|0o[0-7]+|\.inf|\.nan)$/i

/** True when a string must be quoted to come back as the same string. */
export function yamlNeedsQuotes(s: string) {
  if (s === '') return true
  if (YAML_RESERVED.test(s) || YAML_NUMBERISH.test(s)) return true
  if (/^\s|\s$/.test(s)) return true
  if (/^[-?:,[\]{}#&*!|>'"%@`]/.test(s)) return true
  if (/: |:$| #|\t/.test(s)) return true
  // eslint-disable-next-line no-control-regex -- control characters cannot appear unquoted in YAML
  if (/[\u0000-\u001f\u007f\u2028\u2029]/.test(s)) return true
  if (/^(?:---|\.\.\.)/.test(s)) return true
  return false
}

const yamlString = (s: string) => (yamlNeedsQuotes(s) ? JSON.stringify(s) : s)

function yamlScalar(v: Json): string | null {
  if (v === null) return 'null'
  if (typeof v === 'boolean' || typeof v === 'number') return String(v)
  if (typeof v === 'string') return yamlString(v)
  if (Array.isArray(v) && !v.length) return '[]'
  if (isObj(v) && !Object.keys(v).length) return '{}'
  return null
}

/** A multi-line string that can be written as a literal block, or null if it cannot. */
function yamlBlock(s: string): { header: string; lines: string[] } | null {
  // eslint-disable-next-line no-control-regex -- control characters cannot appear unquoted in YAML
  if (!s.includes('\n') || /[\u0000-\u0008\u000b-\u001f\u007f\r]/.test(s) || /^[ \t]/.test(s)) return null
  const trailing = /\n*$/.exec(s)![0].length
  const body = s.slice(0, s.length - trailing)
  if (!body) return null
  const header = trailing === 0 ? '|-' : trailing === 1 ? '|' : '|+'
  const lines = body.split('\n')
  if (trailing > 1) lines.push(...Array(trailing - 1).fill(''))
  return { header, lines }
}

function yamlLines(v: Json): string[] {
  const out: string[] = []
  const ind = (lines: string[]) => lines.map((l) => (l ? `  ${l}` : l))
  if (Array.isArray(v)) {
    for (const item of v) {
      const block = typeof item === 'string' ? yamlBlock(item) : null
      const inline = block ? null : yamlScalar(item)
      if (block) out.push(`- ${block.header}`, ...ind(block.lines))
      else if (inline !== null) out.push(`- ${inline}`)
      else {
        const child = yamlLines(item)
        out.push(`- ${child[0]}`, ...child.slice(1).map((l) => (l ? `  ${l}` : l)))
      }
    }
    return out
  }
  if (isObj(v)) {
    for (const [k, item] of Object.entries(v)) {
      const key = yamlString(k)
      const block = typeof item === 'string' ? yamlBlock(item) : null
      const inline = block ? null : yamlScalar(item)
      if (block) out.push(`${key}: ${block.header}`, ...ind(block.lines))
      else if (inline !== null) out.push(`${key}: ${inline}`)
      else out.push(`${key}:`, ...ind(yamlLines(item)))
    }
    return out
  }
  return [yamlScalar(v)!]
}

export function toYaml(v: Json) {
  return yamlLines(v).join('\n') + '\n'
}

// ---------------------------------------------------------------- YAML in

type YLine = { no: number; indent: number; text: string }

/** Cuts a trailing comment: a # at the start or after a space, outside quotes. */
function stripComment(s: string) {
  let q: string | null = null
  for (let i = 0; i < s.length; i++) {
    const c = s[i]
    if (q) {
      if (q === '"' && c === '\\') i++
      else if (c === q) {
        if (q === "'" && s[i + 1] === "'") i++
        else q = null
      }
      continue
    }
    if ((c === '"' || c === "'") && (i === 0 || /[\s[{,:]/.test(s[i - 1]))) q = c
    else if (c === '#' && (i === 0 || /\s/.test(s[i - 1]))) return s.slice(0, i).trimEnd()
  }
  return s.trimEnd()
}

/** Index of the ": " (or final ":") that separates a mapping key, outside quotes and brackets. */
function keyColon(s: string) {
  let q: string | null = null
  let depth = 0
  for (let i = 0; i < s.length; i++) {
    const c = s[i]
    if (q) {
      if (q === '"' && c === '\\') i++
      else if (c === q) {
        if (q === "'" && s[i + 1] === "'") i++
        else q = null
      }
      continue
    }
    if ((c === '"' || c === "'") && (i === 0 || /[\s[{,:]/.test(s[i - 1]))) q = c
    else if (c === '[' || c === '{') depth++
    else if (c === ']' || c === '}') depth--
    else if (c === ':' && depth === 0 && (i === s.length - 1 || s[i + 1] === ' ')) return i
  }
  return -1
}

function unescapeDouble(body: string, no: number) {
  return body.replace(/\\(x[0-9a-fA-F]{2}|u[0-9a-fA-F]{4}|U[0-9a-fA-F]{8}|.)/g, (_, e: string) => {
    const map: Record<string, string> = { n: '\n', t: '\t', r: '\r', '"': '"', '\\': '\\', '/': '/', '0': '\0', b: '\b', f: '\f', e: '\u001b', a: '\u0007', v: '\v', ' ': ' ', N: '\u0085', _: '\u00a0', L: '\u2028', P: '\u2029' }
    if (e.length > 1) return String.fromCodePoint(parseInt(e.slice(1), 16))
    if (e in map) return map[e]
    throw new KitError(`Line ${no}: unknown escape "\\${e}" in a double-quoted string.`)
  })
}

/** Plain (unquoted) scalars, resolved with the YAML 1.2 core schema. */
export function yamlPlain(s: string, no: number): Json {
  const t = s.trim()
  if (t === '' || t === '~' || /^(null|Null|NULL)$/.test(t)) return null
  if (/^(true|True|TRUE)$/.test(t)) return true
  if (/^(false|False|FALSE)$/.test(t)) return false
  if (/^[-+]?\d+$/.test(t)) {
    const n = Number(t)
    return Number.isSafeInteger(n) ? n : t
  }
  if (/^0x[0-9a-fA-F]+$/.test(t)) return parseInt(t.slice(2), 16)
  if (/^0o[0-7]+$/.test(t)) return parseInt(t.slice(2), 8)
  if (/^[-+]?(\.\d+|\d+(\.\d*)?)([eE][-+]?\d+)?$/.test(t)) return Number(t)
  if (/^[-+]?\.(inf|Inf|INF)$/.test(t) || /^\.(nan|NaN|NAN)$/.test(t)) throw new KitError(`Line ${no}: ${t} has no equivalent in JSON.`)
  return t
}

function unsupported(t: string, no: number) {
  const c = t[0]
  if (c === '&') throw new KitError(`Line ${no}: anchors (&name) are not supported. Write the value out in full.`)
  if (c === '*') throw new KitError(`Line ${no}: aliases (*name) are not supported. Write the value out in full.`)
  if (c === '!') throw new KitError(`Line ${no}: tags such as !!str are not supported.`)
  if (c === '?' && (t.length === 1 || t[1] === ' ')) throw new KitError(`Line ${no}: complex keys (?) are not supported.`)
  if (c === '@' || c === '`') throw new KitError(`Line ${no}: a plain value cannot start with "${c}". Put it in quotes.`)
}

/** Parses an inline value: quoted string, flow [..] or {..}, or a plain scalar. */
function yamlInline(src: string, no: number): Json {
  const t = src.trim()
  unsupported(t, no)
  let i = 0
  const s = t
  const skip = () => {
    while (i < s.length && /\s/.test(s[i])) i++
  }
  const quoted = (): string => {
    const q = s[i]
    let j = i + 1
    let raw = ''
    for (;;) {
      if (j >= s.length) throw new KitError(`Line ${no}: a quoted string is not closed. Quoted strings must end on the same line here.`)
      const c = s[j]
      if (q === '"' && c === '\\') {
        raw += c + (s[j + 1] ?? '')
        j += 2
        continue
      }
      if (c === q) {
        if (q === "'" && s[j + 1] === "'") {
          raw += "'"
          j += 2
          continue
        }
        break
      }
      raw += c
      j++
    }
    i = j + 1
    return q === '"' ? unescapeDouble(raw, no) : raw
  }
  const flowValue = (): Json => {
    skip()
    const c = s[i]
    if (c === '[') {
      i++
      const arr: Json[] = []
      for (;;) {
        skip()
        if (s[i] === ']') {
          i++
          return arr
        }
        if (i >= s.length) throw new KitError(`Line ${no}: a "[" is never closed.`)
        arr.push(flowValue())
        skip()
        if (s[i] === ',') i++
        else if (s[i] !== ']') throw new KitError(`Line ${no}: expected "," or "]" in a flow list.`)
      }
    }
    if (c === '{') {
      i++
      const obj: Record<string, Json> = {}
      for (;;) {
        skip()
        if (s[i] === '}') {
          i++
          return obj
        }
        if (i >= s.length) throw new KitError(`Line ${no}: a "{" is never closed.`)
        const key = flowScalar(true)
        skip()
        let val: Json = null
        if (s[i] === ':') {
          i++
          skip()
          if (s[i] !== ',' && s[i] !== '}') val = flowValue()
        }
        obj[String(key ?? 'null')] = val
        skip()
        if (s[i] === ',') i++
        else if (s[i] !== '}') throw new KitError(`Line ${no}: expected "," or "}" in a flow map.`)
      }
    }
    return flowScalar(false)
  }
  const flowScalar = (isKey: boolean): Json => {
    skip()
    if (s[i] === '"' || s[i] === "'") return quoted()
    unsupported(s.slice(i), no)
    const start = i
    while (i < s.length) {
      const c = s[i]
      if (c === ',' || c === ']' || c === '}' || c === '[' || c === '{') break
      if (c === ':' && (isKey || s[i + 1] === ' ' || s[i + 1] === ',' || s[i + 1] === '}' || s[i + 1] === ']' || i + 1 === s.length)) break
      i++
    }
    return yamlPlain(s.slice(start, i), no)
  }

  if (s[0] === '[' || s[0] === '{') {
    const v = flowValue()
    skip()
    if (i < s.length) throw new KitError(`Line ${no}: unexpected text after the closing bracket.`)
    return v
  }
  if (s[0] === '"' || s[0] === "'") {
    const v = quoted()
    skip()
    if (i < s.length) throw new KitError(`Line ${no}: unexpected text after a quoted string.`)
    return v
  }
  return yamlPlain(s, no)
}

class YamlReader {
  private lines: YLine[]
  private raw: string[]
  private i = 0
  constructor(text: string) {
    this.raw = text.replace(/^\ufeff/, '').replace(/\r\n?/g, '\n').split('\n')
    this.lines = []
    let docs = 0
    for (let k = 0; k < this.raw.length; k++) {
      const r = this.raw[k]
      const lead = /^[ \t]*/.exec(r)![0]
      this.lines.push({ no: k + 1, indent: lead.length, text: r.slice(lead.length) })
      if (/^---(\s|$)/.test(r)) {
        docs++
        if (docs > 1 || this.hasContentBefore(k)) throw new KitError(`Line ${k + 1}: this file holds more than one YAML document. Convert them one at a time.`)
      }
    }
  }
  private hasContentBefore(k: number) {
    return this.raw.slice(0, k).some((r) => stripComment(r).trim() && !/^%/.test(r))
  }
  /** Next line with content, comments stripped; skips document markers and directives. */
  private peek(): YLine | null {
    while (this.i < this.lines.length) {
      const l = this.lines[this.i]
      const t = stripComment(l.text)
      if (!t || (l.indent === 0 && (/^---(\s|$)/.test(l.text) || /^%/.test(l.text)))) {
        this.i++
        continue
      }
      if (l.indent === 0 && /^\.\.\.(\s|$)/.test(l.text)) {
        this.i = this.lines.length
        return null
      }
      if (/^[ ]*\t/.test(this.raw[l.no - 1]) || /\t/.test(this.raw[l.no - 1].slice(0, l.indent))) throw new KitError(`Line ${l.no}: indent with spaces, not tabs.`)
      return { ...l, text: t }
    }
    return null
  }
  parseDocument(): Json {
    const first = this.peek()
    if (!first) return null
    const v = this.node(first.indent)
    const rest = this.peek()
    if (rest) throw new KitError(`Line ${rest.no}: unexpected indentation or content. Check that this line lines up with the ones above it.`)
    return v
  }
  private isSeq(t: string) {
    return t === '-' || t.startsWith('- ')
  }
  private node(indent: number): Json {
    const l = this.peek()
    if (!l || l.indent < indent) return null
    if (this.isSeq(l.text)) return this.seq(l.indent)
    if (this.isMapLine(l.text)) return this.map(l.indent)
    // a lone scalar, possibly a flow collection spread over several lines
    this.i++
    return yamlInline(this.gatherFlow(l), l.no)
  }
  private isMapLine(t: string) {
    return t[0] !== '[' && t[0] !== '{' && keyColon(t) !== -1
  }
  /** Joins following lines while brackets are open, so multi-line flow collections parse. */
  private gatherFlow(l: YLine, value = l.text) {
    let text = value
    const open = (s: string) => {
      let d = 0
      let q: string | null = null
      for (let k = 0; k < s.length; k++) {
        const c = s[k]
        if (q) {
          if (q === '"' && c === '\\') k++
          else if (c === q) q = null
        } else if (c === '"' || c === "'") q = c
        else if (c === '[' || c === '{') d++
        else if (c === ']' || c === '}') d--
      }
      return d
    }
    if (!/^[[{]/.test(text.trim())) return text
    while (open(text) > 0) {
      const next = this.peek()
      if (!next) throw new KitError(`Line ${l.no}: a bracket opened here is never closed.`)
      text += ' ' + next.text
      this.i++
    }
    return text
  }
  private blockScalar(header: string, parentIndent: number, no: number): string {
    const m = /^([|>])([+-]?)([1-9]?)([+-]?)$/.exec(header)
    if (!m) throw new KitError(`Line ${no}: cannot read the block scalar header "${header}".`)
    const style = m[1]
    const chomp = m[2] || m[4]
    const explicit = m[3] ? parentIndent + Number(m[3]) : 0
    const lines: string[] = []
    let contentIndent = explicit
    while (this.i < this.lines.length) {
      const r = this.raw[this.i]
      if (!r.trim()) {
        lines.push('')
        this.i++
        continue
      }
      const ind = /^ */.exec(r)![0].length
      if (!contentIndent) {
        if (ind <= parentIndent) break
        contentIndent = ind
      }
      if (ind < contentIndent) break
      lines.push(r.slice(contentIndent))
      this.i++
    }
    let trailing = 0
    while (lines.length && lines[lines.length - 1] === '') {
      lines.pop()
      trailing++
    }
    let body: string
    if (style === '|') body = lines.join('\n')
    else {
      body = ''
      for (let k = 0; k < lines.length; k++) {
        const cur = lines[k]
        if (k > 0) {
          const prev = lines[k - 1]
          const more = (x: string) => /^\s/.test(x)
          if (prev === '') body += '\n'
          else if (cur === '') body += ''
          else if (more(prev) || more(cur)) body += '\n'
          else body += ' '
        }
        body += cur
      }
    }
    if (!lines.length) return chomp === '+' ? '\n'.repeat(trailing) : ''
    if (chomp === '-') return body
    if (chomp === '+') return body + '\n' + '\n'.repeat(trailing)
    return body + '\n'
  }
  /** The value after "key:" or "- ": inline, block scalar, or a nested block below. */
  private valueAfter(rest: string, ownerIndent: number, no: number, inSeq: boolean): Json {
    if (rest === '') {
      const next = this.peek()
      if (!next) return null
      if (next.indent > ownerIndent) return this.node(next.indent)
      if (!inSeq && next.indent === ownerIndent && this.isSeq(next.text)) return this.seq(ownerIndent)
      return null
    }
    if (/^[|>]/.test(rest)) {
      this.i++
      return this.blockScalar(rest, ownerIndent, no)
    }
    unsupported(rest, no)
    this.i++
    const l = this.lines[this.i - 1]
    const full = this.gatherFlow(l, rest)
    let value = yamlInline(full, no)
    // a plain scalar may continue on more-indented lines; YAML folds them with spaces
    if (typeof value === 'string' && !/^["'[{]/.test(rest.trim())) {
      for (;;) {
        const next = this.peek()
        if (!next || next.indent <= ownerIndent || this.isSeq(next.text) || keyColon(next.text) !== -1) break
        value += ' ' + next.text.trim()
        this.i++
      }
    }
    return value
  }
  private map(indent: number): Record<string, Json> {
    const obj: Record<string, Json> = {}
    for (;;) {
      const l = this.peek()
      if (!l || l.indent < indent) break
      if (l.indent > indent) throw new KitError(`Line ${l.no}: unexpected indentation.`)
      if (this.isSeq(l.text)) break
      const c = keyColon(l.text)
      if (c === -1) throw new KitError(`Line ${l.no}: expected "key: value" here.`)
      const rawKey = l.text.slice(0, c).trim()
      unsupported(rawKey, l.no)
      const key = /^["']/.test(rawKey) ? String(yamlInline(rawKey, l.no)) : rawKey
      if (key === '<<') throw new KitError(`Line ${l.no}: merge keys (<<) are not supported.`)
      if (Object.prototype.hasOwnProperty.call(obj, key)) throw new KitError(`Line ${l.no}: the key "${key}" appears twice in the same map.`)
      const rest = l.text.slice(c + 1).trim()
      if (rest === '') this.i++
      obj[key] = this.valueAfter(rest, indent, l.no, false)
    }
    return obj
  }
  private seq(indent: number): Json[] {
    const arr: Json[] = []
    for (;;) {
      const l = this.peek()
      if (!l || l.indent < indent) break
      if (l.indent > indent) throw new KitError(`Line ${l.no}: unexpected indentation.`)
      if (!this.isSeq(l.text)) break
      const rest = l.text.slice(1).replace(/^ +/, '')
      const offset = l.text.length - rest.length
      if (rest === '') {
        this.i++
        arr.push(this.valueAfter('', indent, l.no, true))
        continue
      }
      // "- key: value" or "- - x": the item is a block that starts at the column after the dash
      const isNested = this.isSeq(rest) || (!/^[|>]/.test(rest) && this.isMapLine(rest))
      if (isNested) {
        const entry = this.lines[this.i]
        this.lines[this.i] = { no: entry.no, indent: indent + offset, text: entry.text.slice(offset) }
        arr.push(this.node(indent + offset))
        continue
      }
      arr.push(this.valueAfter(rest, indent, l.no, true))
    }
    return arr
  }
}

export function parseYaml(text: string): Json {
  return new YamlReader(text).parseDocument()
}

// ---------------------------------------------------------------- XML

const XML_NAME = /^[A-Za-z_][\w.-]*$/
/** A safe element name: invalid characters become underscores. */
export function xmlName(k: string) {
  if (XML_NAME.test(k)) return k
  let n = k.replace(/[^\w.-]/g, '_')
  if (!/^[A-Za-z_]/.test(n)) n = `_${n}`
  return n || '_'
}
const xmlEsc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export function jsonToXml(v: Json, rootName = 'root', itemName = 'item', declaration = true) {
  const out: string[] = []
  const scalar = (x: Json) => (x === null ? '' : String(x))
  const el = (name: string, x: Json, depth: number) => {
    const pad = '  '.repeat(depth)
    const tag = xmlName(name)
    if (Array.isArray(x)) {
      for (const item of x) el(name, item, depth)
      return
    }
    if (!isObj(x)) {
      const s = scalar(x)
      out.push(s === '' ? `${pad}<${tag}/>` : `${pad}<${tag}>${xmlEsc(s)}</${tag}>`)
      return
    }
    // "@attr": {...} and plain "@name": value keys both become attributes
    const attrPairs: [string, Json][] = [
      ...(isObj(x['@attr']) ? Object.entries(x['@attr']) : []),
      ...Object.entries(x).filter(([k, av]) => k.startsWith('@') && k !== '@attr' && !isObj(av) && !Array.isArray(av)),
    ]
    const attrs = attrPairs.map(([a, av]) => ` ${xmlName(a.replace(/^@/, ''))}="${xmlEsc(scalar(av))}"`).join('')
    const text = '#text' in x ? scalar(x['#text']) : ''
    const children = Object.entries(x).filter(([k]) => k !== '@attr' && k !== '#text' && !k.startsWith('@'))
    if (!children.length) {
      out.push(text === '' ? `${pad}<${tag}${attrs}/>` : `${pad}<${tag}${attrs}>${xmlEsc(text)}</${tag}>`)
      return
    }
    out.push(`${pad}<${tag}${attrs}>`)
    if (text !== '') out.push(`${pad}  ${xmlEsc(text)}`)
    for (const [k, cv] of children) el(k, cv, depth + 1)
    out.push(`${pad}</${tag}>`)
  }
  if (Array.isArray(v)) el(rootName, { [itemName]: v }, 0)
  else if (isObj(v) && Object.keys(v).length === 1 && !('@attr' in v) && !('#text' in v) && !Array.isArray(Object.values(v)[0])) {
    const [k, x] = Object.entries(v)[0]
    el(k, x, 0)
  } else el(rootName, v, 0)
  return (declaration ? '<?xml version="1.0" encoding="UTF-8"?>\n' : '') + out.join('\n') + '\n'
}

export function xmlToJson(xml: string, trim = true): Json {
  if (!xml.trim()) throw new KitError('Paste some XML first.')
  const doc = new DOMParser().parseFromString(xml, 'application/xml')
  const err = doc.getElementsByTagName('parsererror')[0]
  if (err) {
    // Chrome appends the browser's rendering of the broken page to the message; keep only the reason
    const msg = (err.textContent || '').replace(/\s+/g, ' ').split(/Below is a rendering|This page contains/)[0].trim()
    throw new KitError(`This is not well-formed XML. ${msg.slice(0, 300)}`)
  }
  const root = doc.documentElement
  const conv = (e: Element): Json => {
    const obj: Record<string, Json> = {}
    if (e.attributes.length) obj['@attr'] = Object.fromEntries([...e.attributes].map((a) => [a.name, a.value]))
    let text = ''
    const kids = new Map<string, Json[]>()
    for (const n of [...e.childNodes]) {
      if (n.nodeType === 1) {
        const c = n as Element
        const list = kids.get(c.nodeName)
        if (list) list.push(conv(c))
        else kids.set(c.nodeName, [conv(c)])
      } else if (n.nodeType === 3 || n.nodeType === 4) text += n.nodeValue || ''
    }
    // an element that appears more than once becomes an array, once stays a value
    for (const [name, list] of kids) obj[name] = list.length > 1 ? list : list[0]
    const t = trim ? text.replace(/\s+/g, ' ').trim() : text
    const keys = Object.keys(obj)
    if (!keys.length) return t
    if (t) obj['#text'] = t
    return obj
  }
  return { [root.nodeName]: conv(root) }
}

// ---------------------------------------------------------------- CSV tools

export function dedupeRows(head: string[], body: string[][], by: string, loose: boolean) {
  let col = -1
  if (by.trim()) {
    const want = by.trim()
    col = head.findIndex((h) => h === want)
    if (col === -1) col = head.findIndex((h) => h.toLowerCase() === want.toLowerCase())
    if (col === -1 && /^\d+$/.test(want)) col = Number(want) - 1
    if (col < 0 || col >= head.length) throw new KitError(`There is no column called "${want}". Columns: ${head.join(', ')}.`)
  }
  const norm = (s: string) => (loose ? s.trim().toLowerCase() : s)
  const seen = new Set<string>()
  const kept: string[][] = []
  for (const r of body) {
    const key = col === -1 ? JSON.stringify(r.map(norm)) : norm(r[col] ?? '')
    if (seen.has(key)) continue
    seen.add(key)
    kept.push(r)
  }
  return { kept, removed: body.length - kept.length }
}

/** Resolves "email, 3, Name" into column indexes, by name first, then by 1-based number. */
export function pickColumns(head: string[], spec: string) {
  const parts = spec.split(/[,\n]/).map((s) => s.trim()).filter(Boolean)
  if (!parts.length) throw new KitError('List the columns to keep, by name or number, separated by commas.')
  return parts.map((p) => {
    let i = head.indexOf(p)
    if (i === -1) i = head.findIndex((h) => h.toLowerCase() === p.toLowerCase())
    if (i === -1 && /^\d+$/.test(p)) i = Number(p) - 1
    if (i < 0 || i >= head.length) throw new KitError(`There is no column "${p}". Columns: ${head.map((h, k) => `${k + 1}. ${h}`).join(', ')}.`)
    return i
  })
}

export type SqlDialect = 'ansi' | 'mysql' | 'mssql'
type SqlType = 'int' | 'decimal' | 'bool' | 'date' | 'text'

export function inferSqlType(values: string[]): { type: SqlType; sql: (d: SqlDialect) => string } {
  const filled = values.map((v) => v.trim()).filter((v) => v !== '')
  const all = (re: RegExp) => filled.length > 0 && filled.every((v) => re.test(v))
  if (all(/^-?\d{1,18}$/) && filled.every((v) => Number.isSafeInteger(Number(v)))) {
    const big = filled.some((v) => Math.abs(Number(v)) > 2147483647)
    return { type: 'int', sql: () => (big ? 'BIGINT' : 'INTEGER') }
  }
  if (all(/^-?\d+(\.\d+)?$/)) {
    let intDigits = 1
    let scale = 0
    for (const v of filled) {
      const [a, b = ''] = v.replace('-', '').split('.')
      intDigits = Math.max(intDigits, a.replace(/^0+(?=\d)/, '').length)
      scale = Math.max(scale, b.length)
    }
    const p = Math.min(38, intDigits + scale)
    return { type: 'decimal', sql: () => `DECIMAL(${p}, ${Math.min(scale, p)})` }
  }
  if (all(/^(true|false)$/i)) return { type: 'bool', sql: (d) => (d === 'mssql' ? 'BIT' : 'BOOLEAN') }
  if (all(/^\d{4}-\d{2}-\d{2}$/)) return { type: 'date', sql: () => 'DATE' }
  const longest = filled.reduce((m, v) => Math.max(m, [...v].length), 0)
  return {
    type: 'text',
    sql: (d) => (longest <= 255 ? `VARCHAR(${longest <= 50 ? 50 : 255})` : d === 'mssql' ? 'NVARCHAR(MAX)' : 'TEXT'),
  }
}

export function sqlIdent(name: string, d: SqlDialect) {
  if (d === 'mysql') return '`' + name.replace(/`/g, '``') + '`'
  if (d === 'mssql') return '[' + name.replace(/]/g, ']]') + ']'
  return '"' + name.replace(/"/g, '""') + '"'
}

export function sqlLiteral(v: string, type: SqlType, d: SqlDialect) {
  const t = v.trim()
  if (t === '') return 'NULL'
  if (type === 'int' || type === 'decimal') return t
  if (type === 'bool') return d === 'mssql' ? (t.toLowerCase() === 'true' ? '1' : '0') : t.toUpperCase()
  let s = v.replace(/'/g, "''")
  // MySQL treats a backslash in a string as an escape unless told otherwise
  if (d === 'mysql') s = s.replace(/\\/g, '\\\\')
  return `${d === 'mssql' && /[^ -~\s]/.test(s) ? 'N' : ''}'${s}'`
}

export function csvToSql(head: string[], body: string[][], table: string, d: SqlDialect, perInsert: number, create: boolean) {
  const name = table.trim() || 'my_table'
  const types = head.map((_, c) => inferSqlType(body.map((r) => r[c] ?? '')))
  const tbl = name
    .split('.')
    .map((p) => sqlIdent(p, d))
    .join('.')
  const out: string[] = []
  if (create) {
    out.push(`CREATE TABLE ${tbl} (`)
    out.push(head.map((h, c) => `  ${sqlIdent(h, d)} ${types[c].sql(d)}`).join(',\n'))
    out.push(');', '')
  }
  const cols = head.map((h) => sqlIdent(h, d)).join(', ')
  const size = Math.max(1, Math.min(1000, Math.floor(perInsert) || 1))
  for (let k = 0; k < body.length; k += size) {
    const chunk = body.slice(k, k + size).map((r) => `(${head.map((_, c) => sqlLiteral(r[c] ?? '', types[c].type, d)).join(', ')})`)
    out.push(size === 1 ? `INSERT INTO ${tbl} (${cols}) VALUES ${chunk[0]};` : `INSERT INTO ${tbl} (${cols}) VALUES\n  ${chunk.join(',\n  ')};`)
  }
  return out.join('\n') + '\n'
}

export function markdownTable(head: string[], body: string[][], align: string, pad = true) {
  const cell = (s: string) => s.replace(/\\/g, '\\\\').replace(/\|/g, '\\|').replace(/\r?\n/g, '<br>')
  const h = head.map(cell)
  const b = body.map((r) => head.map((_, c) => cell(r[c] ?? '')))
  const isNum = (c: number) => {
    const vals = b.map((r) => r[c].trim()).filter(Boolean)
    return vals.length > 0 && vals.every((v) => /^[-+]?[\d,]*\.?\d+%?$/.test(v))
  }
  const aligns = head.map((_, c) => (align === 'auto' ? (isNum(c) ? 'right' : 'left') : align))
  const width = head.map((_, c) => (pad ? Math.max(3, [...h[c]].length, ...b.map((r) => [...r[c]].length)) : 3))
  const fit = (s: string, c: number) => {
    if (!pad) return s
    const gap = width[c] - [...s].length
    if (aligns[c] === 'right') return ' '.repeat(gap) + s
    if (aligns[c] === 'center') return ' '.repeat(Math.floor(gap / 2)) + s + ' '.repeat(Math.ceil(gap / 2))
    return s + ' '.repeat(gap)
  }
  const rule = (c: number) => {
    const w = width[c]
    if (aligns[c] === 'center') return ':' + '-'.repeat(w - 2) + ':'
    if (aligns[c] === 'right') return '-'.repeat(w - 1) + ':'
    if (aligns[c] === 'left' && align !== 'none') return ':' + '-'.repeat(w - 1)
    return '-'.repeat(w)
  }
  const line = (cells: string[]) => `| ${cells.join(' | ')} |`
  return [line(h.map(fit)), line(head.map((_, c) => rule(c))), ...b.map((r) => line(r.map(fit)))].join('\n') + '\n'
}

// ---------------------------------------------------------------- JSON to TypeScript

type Shape = { prims: Set<string>; obj?: { fields: Map<string, Shape>; seen: Map<string, number>; count: number }; arr?: Shape; arrSeen: boolean }
const newShape = (): Shape => ({ prims: new Set(), arrSeen: false })

function addToShape(s: Shape, v: Json) {
  if (v === null) s.prims.add('null')
  else if (Array.isArray(v)) {
    s.arrSeen = true
    s.arr ||= newShape()
    for (const x of v) addToShape(s.arr, x)
  } else if (typeof v === 'object') {
    s.obj ||= { fields: new Map(), seen: new Map(), count: 0 }
    s.obj.count++
    for (const [k, x] of Object.entries(v)) {
      if (!s.obj.fields.has(k)) s.obj.fields.set(k, newShape())
      addToShape(s.obj.fields.get(k)!, x)
      s.obj.seen.set(k, (s.obj.seen.get(k) || 0) + 1)
    }
  } else s.prims.add(typeof v)
}

const pascal = (s: string) =>
  s
    .replace(/[^A-Za-z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join('') || 'Item'

export function singular(s: string) {
  if (/ies$/i.test(s) && s.length > 4) return s.slice(0, -3) + 'y'
  if (/(ss|us|is)$/i.test(s)) return s
  if (/(xes|ches|shes|sses)$/i.test(s)) return s.slice(0, -2)
  if (/s$/i.test(s) && s.length > 2) return s.slice(0, -1)
  return s
}

export function jsonToTs(v: Json, rootName = 'Root', exported = true) {
  const root = newShape()
  addToShape(root, v)
  const blocks: string[] = []
  const used = new Set<string>()
  const ex = exported ? 'export ' : ''
  const uniq = (n: string) => {
    let name = /^[A-Za-z_$]/.test(n) ? n : `T${n}`
    let k = 2
    while (used.has(name)) name = `${n}${k++}`
    used.add(name)
    return name
  }
  const typeOf = (s: Shape, hint: string): string => {
    const parts: string[] = []
    if (s.obj) parts.push(iface(s.obj, hint))
    if (s.arrSeen) {
      const inner = s.arr && (s.arr.prims.size || s.arr.obj || s.arr.arrSeen) ? typeOf(s.arr, singular(hint)) : 'unknown'
      parts.push(inner.includes(' | ') ? `(${inner})[]` : `${inner}[]`)
    }
    for (const p of ['string', 'number', 'boolean']) if (s.prims.has(p)) parts.push(p)
    if (s.prims.has('null')) parts.push('null')
    return parts.length ? parts.join(' | ') : 'unknown'
  }
  const iface = (o: NonNullable<Shape['obj']>, hint: string) => {
    const name = uniq(pascal(hint))
    const lines: string[] = []
    // reserve our slot so nested interfaces print after their parent
    const at = blocks.push('') - 1
    for (const [k, fs] of o.fields) {
      const key = /^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)
      const optional = (o.seen.get(k) || 0) < o.count ? '?' : ''
      lines.push(`  ${key}${optional}: ${typeOf(fs, k)}`)
    }
    blocks[at] = `${ex}interface ${name} {\n${lines.join('\n')}\n}`
    return name
  }
  const rootIsObj = !!root.obj && !root.arrSeen && !root.prims.size
  if (rootIsObj) typeOf(root, rootName)
  else {
    const name = uniq(pascal(rootName))
    const at = blocks.push('') - 1
    blocks[at] = `${ex}type ${name} = ${typeOf(root, root.arrSeen ? `${pascal(rootName)}Item` : rootName)}`
  }
  return blocks.join('\n\n') + '\n'
}

// ---------------------------------------------------------------- mock data

/** Small fast seeded generator (mulberry32). Same seed, same sequence. */
export function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const FIRST = ['James', 'Mary', 'Ahmed', 'Priya', 'Chen', 'Sofia', 'Liam', 'Amara', 'Lucas', 'Yuki', 'Olivia', 'Mateo', 'Fatima', 'Noah', 'Isabella', 'Ravi', 'Emma', 'Kwame', 'Ana', 'Hiro', 'Leila', 'Daniel', 'Zara', 'Omar', 'Grace', 'Ivan', 'Nadia', 'Ethan', 'Mei', 'Samuel', 'Chloe', 'Diego', 'Aisha', 'Lena', 'Tomas', 'Hannah']
const LAST = ['Smith', 'Khan', 'Garcia', 'Nguyen', 'Müller', 'Rossi', 'Okafor', 'Tanaka', 'Silva', 'Patel', 'Johnson', 'Kowalski', 'Haddad', 'Larsen', 'Dubois', 'Kim', 'Rahman', 'Brown', 'Novak', 'Lopez', 'Ivanova', 'Mensah', 'Andersson', 'Costa', 'Wright', 'Schmidt', 'Ali', 'Martin', 'Sato', 'Fernandez']
const PLACES: [string, string][] = [
  ['London', 'United Kingdom'], ['Manchester', 'United Kingdom'], ['New York', 'United States'], ['Chicago', 'United States'], ['Austin', 'United States'],
  ['Toronto', 'Canada'], ['Vancouver', 'Canada'], ['Berlin', 'Germany'], ['Munich', 'Germany'], ['Paris', 'France'], ['Lyon', 'France'], ['Madrid', 'Spain'],
  ['Barcelona', 'Spain'], ['Rome', 'Italy'], ['Milan', 'Italy'], ['Amsterdam', 'Netherlands'], ['Stockholm', 'Sweden'], ['Warsaw', 'Poland'], ['Lisbon', 'Portugal'],
  ['Dublin', 'Ireland'], ['Tokyo', 'Japan'], ['Osaka', 'Japan'], ['Seoul', 'South Korea'], ['Singapore', 'Singapore'], ['Mumbai', 'India'], ['Bengaluru', 'India'],
  ['Dhaka', 'Bangladesh'], ['Dubai', 'United Arab Emirates'], ['Lagos', 'Nigeria'], ['Nairobi', 'Kenya'], ['Cape Town', 'South Africa'], ['Cairo', 'Egypt'],
  ['São Paulo', 'Brazil'], ['Buenos Aires', 'Argentina'], ['Mexico City', 'Mexico'], ['Sydney', 'Australia'], ['Melbourne', 'Australia'], ['Auckland', 'New Zealand'],
]
const CO_A = ['North', 'Blue', 'Bright', 'Silver', 'Green', 'Summit', 'Harbor', 'Pioneer', 'Cedar', 'Atlas', 'Nova', 'Iron', 'Clear', 'Red', 'Golden', 'Swift']
const CO_B = ['wind', 'field', 'stone', 'bridge', 'line', 'point', 'river', 'peak', 'light', 'gate', 'works', 'leaf']
const CO_C = ['Labs', 'Ltd', 'Inc', 'Group', 'Systems', 'Partners', 'Studio', 'Logistics', 'Health', 'Foods', 'Energy', 'Software']
const JOBS = ['Software Engineer', 'Product Manager', 'Data Analyst', 'Designer', 'Accountant', 'Sales Manager', 'Nurse', 'Teacher', 'Marketing Lead', 'Support Specialist', 'Operations Manager', 'HR Coordinator', 'Architect', 'Pharmacist', 'Electrician', 'Project Manager', 'Copywriter', 'Financial Advisor', 'Chef', 'Researcher']
const AREA = ['201', '212', '303', '312', '415', '503', '512', '617', '702', '206']

export const MOCK_COLUMNS: [string, string][] = [
  ['id', 'ID'], ['first_name', 'First name'], ['last_name', 'Last name'], ['full_name', 'Full name'], ['email', 'Email'], ['phone', 'Phone'],
  ['city', 'City'], ['country', 'Country'], ['company', 'Company'], ['job_title', 'Job title'], ['date', 'Date'], ['price', 'Price'], ['active', 'Boolean'], ['uuid', 'UUID'],
]

export function mockRows(count: number, columns: string[], seed: number) {
  const r = rng(seed)
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)]
  const ascii = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ü/g, 'u').replace(/[^A-Za-z]/g, '').toLowerCase()
  const start = Date.UTC(2020, 0, 1)
  const span = Date.UTC(2025, 11, 31) - start
  const rows: Record<string, string | number | boolean>[] = []
  for (let n = 1; n <= count; n++) {
    const first = pick(FIRST)
    const last = pick(LAST)
    const [city, country] = pick(PLACES)
    const hex = Array.from({ length: 32 }, () => Math.floor(r() * 16).toString(16))
    hex[12] = '4'
    hex[16] = ((parseInt(hex[16], 16) & 3) | 8).toString(16)
    const all: Record<string, string | number | boolean> = {
      id: n,
      first_name: first,
      last_name: last,
      full_name: `${first} ${last}`,
      email: `${ascii(first)}.${ascii(last)}${n}@${pick(['example.com', 'example.org', 'example.net'])}`,
      // 555-0100 to 555-0199 are set aside for fiction, so these never reach a real person
      phone: `(${pick(AREA)}) 555-01${String(Math.floor(r() * 100)).padStart(2, '0')}`,
      city,
      country,
      company: `${pick(CO_A)}${pick(CO_B)} ${pick(CO_C)}`,
      job_title: pick(JOBS),
      date: new Date(start + Math.floor(r() * (span / 86400000)) * 86400000).toISOString().slice(0, 10),
      price: Math.round((0.99 + r() * 999) * 100) / 100,
      active: r() < 0.5,
      uuid: `${hex.slice(0, 8).join('')}-${hex.slice(8, 12).join('')}-${hex.slice(12, 16).join('')}-${hex.slice(16, 20).join('')}-${hex.slice(20).join('')}`,
    }
    rows.push(Object.fromEntries(columns.map((c) => [c, all[c]])))
  }
  return rows
}

// ---------------------------------------------------------------- statistics

export function parseNumbers(text: string, decimalComma = false) {
  const nums: number[] = []
  const bad: string[] = []
  for (const tok of text.split(decimalComma ? /[\s;]+/ : /[\s,;]+/)) {
    if (!tok) continue
    let t = tok.replace(/^[$€£¥]/, '').replace(/%$/, '')
    if (decimalComma) t = t.replace(',', '.')
    const n = Number(t)
    if (t !== '' && Number.isFinite(n)) nums.push(n)
    else bad.push(tok)
  }
  return { nums, bad }
}

/** Linear interpolation between closest ranks (the method Excel calls QUARTILE.INC). */
export function quantile(sorted: number[], p: number) {
  if (!sorted.length) return NaN
  const h = (sorted.length - 1) * p
  const lo = Math.floor(h)
  const hi = Math.ceil(h)
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (h - lo)
}

export function stats(nums: number[]) {
  const n = nums.length
  const sorted = [...nums].sort((a, b) => a - b)
  const sum = nums.reduce((a, b) => a + b, 0)
  const mean = sum / n
  const ss = nums.reduce((a, x) => a + (x - mean) ** 2, 0)
  const freq = new Map<number, number>()
  for (const x of nums) freq.set(x, (freq.get(x) || 0) + 1)
  let top = 0
  for (const c of freq.values()) if (c > top) top = c
  const mode = top > 1 ? [...freq].filter(([, c]) => c === top).map(([x]) => x).sort((a, b) => a - b) : []
  const q1 = quantile(sorted, 0.25)
  const q3 = quantile(sorted, 0.75)
  return {
    count: n,
    sum,
    mean,
    median: quantile(sorted, 0.5),
    mode,
    modeCount: top,
    min: sorted[0],
    max: sorted[n - 1],
    range: sorted[n - 1] - sorted[0],
    popVariance: ss / n,
    sampleVariance: n > 1 ? ss / (n - 1) : NaN,
    popSd: Math.sqrt(ss / n),
    sampleSd: n > 1 ? Math.sqrt(ss / (n - 1)) : NaN,
    q1,
    q3,
    iqr: q3 - q1,
  }
}

export const fmtNum = (x: number) => (Number.isNaN(x) ? 'not defined' : String(Number(x.toPrecision(12))))

// ---------------------------------------------------------------- JSON diff

export type DiffEntry = { kind: 'added' | 'removed' | 'changed'; path: string; before?: Json; after?: Json }

const pathKey = (base: string, k: string | number) => (typeof k === 'number' ? `${base}[${k}]` : /^[A-Za-z_$][\w$]*$/.test(k) ? `${base}.${k}` : `${base}[${JSON.stringify(k)}]`)

export function jsonDiff(a: Json, b: Json, path = '$', out: DiffEntry[] = []): DiffEntry[] {
  const kind = (v: Json) => (v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v)
  if (kind(a) !== kind(b)) {
    out.push({ kind: 'changed', path, before: a, after: b })
    return out
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    const n = Math.max(a.length, b.length)
    for (let i = 0; i < n; i++) {
      if (i >= a.length) out.push({ kind: 'added', path: pathKey(path, i), after: b[i] })
      else if (i >= b.length) out.push({ kind: 'removed', path: pathKey(path, i), before: a[i] })
      else jsonDiff(a[i], b[i], pathKey(path, i), out)
    }
    return out
  }
  if (isObj(a) && isObj(b)) {
    for (const k of Object.keys(a)) {
      if (!(k in b)) out.push({ kind: 'removed', path: pathKey(path, k), before: a[k] })
      else jsonDiff(a[k], b[k], pathKey(path, k), out)
    }
    for (const k of Object.keys(b)) if (!(k in a)) out.push({ kind: 'added', path: pathKey(path, k), after: b[k] })
    return out
  }
  if (a !== b) out.push({ kind: 'changed', path, before: a, after: b })
  return out
}

// ---------------------------------------------------------------- shared bits for specs

const DELIM_FIELD = {
  key: 'delimiter',
  label: 'Delimiter',
  type: 'select' as const,
  default: 'auto',
  options: [
    ['auto', 'Detect automatically'],
    [',', 'Comma ,'],
    [';', 'Semicolon ;'],
    ['tab', 'Tab'],
    ['|', 'Pipe |'],
  ] as [string, string][],
}
const HEADER_FIELD = { key: 'header', label: 'First row is the header', type: 'checkbox' as const, default: true }
const SAMPLE_CSV = `id,name,email,city,signed_up,plan,active
1,Ana Costa,ana@example.com,Lisbon,2024-03-02,pro,true
2,"Okafor, Chidi",chidi@example.com,Lagos,2024-03-05,free,true
3,Mei Tanaka,mei@example.com,Tokyo,2024-04-11,pro,false
4,Liam Brown,liam@example.com,Dublin,2024-05-20,team,true
2,"Okafor, Chidi",chidi@example.com,Lagos,2024-03-05,free,true
5,"Sofia ""Sol"" Rossi",sofia@example.com,Milan,2024-06-01,free,true`
const SAMPLE_JSON = `{"store":"Corner Books","open":true,"rating":4.7,"tags":["books","coffee"],"address":{"street":"12 High St","city":"Bristol","postcode":"BS1 4DJ"},"staff":[{"name":"Ana","role":"manager","since":2019},{"name":"Tom","role":"bookseller"}]}`
const SAMPLE_ARRAY = `[
  {"id": 1, "name": "Ana", "address": {"city": "Lisbon", "zip": "1100"}, "tags": ["admin", "editor"]},
  {"id": 2, "name": "Chidi", "address": {"city": "Lagos"}, "active": true},
  {"id": 3, "name": "Mei, Tanaka", "address": {"city": "Tokyo", "zip": "100-0001"}}
]`
const SAMPLE_YAML = `# Service settings
name: billing-api
version: 2.4.1
enabled: true
replicas: 3
ports: [8080, 9090]
owner:
  team: payments
  email: "payments@example.com"
env:
  - name: LOG_LEVEL
    value: info
  - name: TIMEOUT_MS
    value: "1500"
description: |
  Handles invoices and refunds.
  Talks to the ledger service.
`
const SAMPLE_XML = `<?xml version="1.0" encoding="UTF-8"?>
<catalog>
  <book id="bk101" lang="en">
    <author>Gambardella, Matthew</author>
    <title>XML Developer's Guide</title>
    <price currency="USD">44.95</price>
  </book>
  <book id="bk102">
    <author>Ralls, Kim</author>
    <title>Midnight Rain</title>
    <price currency="USD">5.95</price>
  </book>
</catalog>`

const jsonText = (v: Json, filename: string, indent = 2): KitOutput => ({ type: 'text', text: JSON.stringify(v, null, indent) + '\n', filename })
const readWorkbook = async (file: File) => {
  const bytes = new Uint8Array(await file.arrayBuffer())
  // .xlsx, .xlsm, .xlsb and .ods are ZIP files; SheetJS would read anything else as loose text
  if (/\.(xlsx|xlsm|xlsb|ods)$/i.test(file.name) && !(bytes[0] === 0x50 && bytes[1] === 0x4b))
    throw new KitError(`${file.name} is not a valid ${file.name.split('.').pop()!.toUpperCase()} file. It may be damaged, or be another format with the wrong extension.`)
  // Anything that is neither a ZIP-based workbook (xlsx, ods) nor an older one (xls, OLE2) is not a
  // spreadsheet, and SheetJS would read a PDF or a text file as garbled cells.
  const zip = bytes[0] === 0x50 && bytes[1] === 0x4b
  const ole = bytes[0] === 0xd0 && bytes[1] === 0xcf && bytes[2] === 0x11 && bytes[3] === 0xe0
  if (!zip && !ole && !/\.(csv|tsv)$/i.test(file.name)) {
    const isPdf = bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46
    throw new KitError(
      isPdf
        ? `${file.name} is a PDF, not a spreadsheet. Convert it to a spreadsheet first, or open it in an app that can read PDF tables.`
        : `${file.name} is not a spreadsheet. Use an .xlsx, .xls or .ods file.`,
    )
  }
  const XLSX = await import('xlsx')
  try {
    return { XLSX, wb: XLSX.read(bytes, { type: 'array', cellDates: true }) }
  } catch {
    throw new KitError(`${file.name} could not be read as a spreadsheet. It may be damaged or password protected.`)
  }
}
const baseName = (name: string) => name.replace(/\.[^.]+$/, '')
const safeFile = (s: string) => s.replace(/[\\/:*?"<>|]+/g, '_').trim() || 'sheet'

// ---------------------------------------------------------------- specs

export const SPECS: KitSpec[] = [
  {
    slug: 'json-formatter',
    input: { kind: 'text', placeholder: 'Paste JSON…', sample: SAMPLE_JSON },
    live: true,
    fields: [
      {
        key: 'indent',
        label: 'Layout',
        type: 'select',
        default: '2',
        options: [
          ['2', 'Beautify, 2 spaces'],
          ['4', 'Beautify, 4 spaces'],
          ['tab', 'Beautify, tabs'],
          ['min', 'Minify (one line)'],
        ],
      },
      { key: 'sort', label: 'Sort keys A to Z', type: 'checkbox', default: false },
    ],
    run: ({ text, opts }) => ({ type: 'text', text: formatJsonText(text, str(opts, 'indent'), bool(opts, 'sort')) + '\n', filename: 'formatted.json' }),
  },
  {
    slug: 'json-validator',
    input: { kind: 'text', placeholder: 'Paste JSON to check…', sample: '{\n  "name": "Corner Books",\n  "open": true,\n  "tags": ["books", "coffee",],\n  "rating": 4.7\n}' },
    live: true,
    run: ({ text: raw }) => {
      const text = raw.replace(/^\ufeff/, '')
      if (!text.trim()) throw new KitError('Paste some JSON first.')
      try {
        const v = JSON.parse(text) as Json
        const kind = Array.isArray(v) ? `an array of ${v.length} item${v.length === 1 ? '' : 's'}` : isObj(v) ? `an object with ${Object.keys(v).length} key${Object.keys(v).length === 1 ? '' : 's'}` : `a single ${v === null ? 'null' : typeof v}`
        let depth = 0
        const walk = (x: Json, d: number) => {
          depth = Math.max(depth, d)
          if (Array.isArray(x)) x.forEach((y) => walk(y, d + 1))
          else if (isObj(x)) Object.values(x).forEach((y) => walk(y, d + 1))
        }
        walk(v, 0)
        return { type: 'rows', headline: 'Valid JSON', rows: [['Top level', kind], ['Deepest nesting', String(depth)], ['Size', `${new TextEncoder().encode(text).length.toLocaleString('en-US')} bytes`]] }
      } catch (e) {
        const where = locateJsonError(text)
        if (!where) return { type: 'text', text: `Invalid JSON\n\n${e instanceof Error ? e.message : 'Unknown problem'}\n` }
        const { line, col } = lineCol(text, where.pos)
        return {
          type: 'text',
          text: `Invalid JSON\n\nLine ${line}, column ${col}: ${where.message}.\n\n${excerpt(text, line, col)}\n\nFix this first problem and check again. A later problem only shows once the ones before it are gone.\n`,
        }
      }
    },
  },
  {
    slug: 'json-to-csv',
    input: { kind: 'text', placeholder: 'Paste a JSON array of objects…', sample: SAMPLE_ARRAY },
    live: true,
    fields: [{ key: 'flatten', label: 'Flatten nested objects into dot paths (address.city)', type: 'checkbox', default: true }],
    run: ({ text, opts }) => {
      const { head, body } = jsonToTable(parseJson(text), bool(opts, 'flatten'))
      return { type: 'table', head, body, filename: 'data.csv' }
    },
  },
  {
    slug: 'csv-to-json',
    input: { kind: 'text', placeholder: 'Paste CSV…', sample: SAMPLE_CSV },
    live: true,
    fields: [
      DELIM_FIELD,
      HEADER_FIELD,
      { key: 'typed', label: 'Turn numbers, true/false and empty cells into JSON types', type: 'checkbox', default: true },
      {
        key: 'shape',
        label: 'Output',
        type: 'select',
        default: 'objects',
        options: [
          ['objects', 'Array of objects'],
          ['arrays', 'Array of arrays'],
        ],
        show: (o) => o.header !== false,
      },
      { key: 'indent', label: 'Indent', type: 'select', default: '2', options: [['2', '2 spaces'], ['4', '4 spaces'], ['0', 'Minified']] },
    ],
    run: ({ text, opts }) => {
      const { head, body, header } = readTable(text, opts)
      const typed = bool(opts, 'typed')
      const indent = num(opts, 'indent')
      const value: Json =
        header && str(opts, 'shape') !== 'arrays'
          ? csvToObjects(head, body, typed)
          : (header ? [head, ...body] : body).map((r, i) => r.map((c) => (typed && (!header || i > 0) ? typedValue(c) : c)))
      return { type: 'text', text: (indent ? JSON.stringify(value, null, indent) : JSON.stringify(value)) + '\n', filename: 'data.json' }
    },
  },
  {
    slug: 'csv-viewer',
    input: { kind: 'text', placeholder: 'Paste CSV…', sample: SAMPLE_CSV },
    live: true,
    fields: [
      DELIM_FIELD,
      HEADER_FIELD,
      {
        key: 'view',
        label: 'Show',
        type: 'select',
        default: 'table',
        options: [
          ['table', 'The table'],
          ['columns', 'Column summary'],
          ['overview', 'Overview'],
        ],
      },
    ],
    run: ({ text, opts }) => {
      const { head, body, delimiter } = readTable(text, opts)
      const view = str(opts, 'view')
      if (view === 'table') return { type: 'table', head, body, filename: 'table.csv' }
      const cols = head.map((h, c) => {
        const vals = body.map((r) => r[c] ?? '')
        const filled = vals.filter((v) => v.trim() !== '')
        const t = inferSqlType(vals).type
        const label = { int: 'Whole numbers', decimal: 'Numbers', bool: 'True / false', date: 'Dates', text: 'Text' }[t]
        return [h, filled.length ? label : 'Empty', String(filled.length), String(vals.length - filled.length), String(new Set(filled).size), filled[0] ?? '']
      })
      if (view === 'columns') return { type: 'table', head: ['Column', 'Looks like', 'Filled', 'Empty', 'Distinct', 'First value'], body: cols, filename: 'columns.csv' }
      const cells = body.length * head.length
      const empty = cols.reduce((a, c) => a + Number(c[3]), 0)
      const dupes = body.length - new Set(body.map((r) => JSON.stringify(r))).size
      const ragged = parseCsv(text, delimiter).filter((r) => r.length !== head.length).length
      return {
        type: 'rows',
        headline: `${body.length.toLocaleString('en-US')} rows × ${head.length} columns`,
        rows: [
          ['Rows (without header)', body.length.toLocaleString('en-US')],
          ['Columns', String(head.length)],
          ['Delimiter', delimiter === '\t' ? 'Tab' : delimiter],
          ['Empty cells', `${empty.toLocaleString('en-US')} of ${cells.toLocaleString('en-US')}`],
          ['Duplicate rows', dupes.toLocaleString('en-US')],
          ['Rows with a different number of fields', ragged.toLocaleString('en-US')],
        ],
      }
    },
  },
  {
    slug: 'excel-to-csv',
    input: { kind: 'files', accept: '.xlsx,.xls,.xlsm,.xlsb,.ods,.csv', label: 'Drop a spreadsheet (.xlsx, .xls or .ods)' },
    action: 'Convert to CSV',
    fields: [
      { key: 'sheets', label: 'Sheets', type: 'select', default: 'first', options: [['first', 'First sheet only'], ['all', 'Every sheet, one CSV each']] },
      { key: 'delimiter', label: 'Delimiter', type: 'select', default: ',', options: [[',', 'Comma ,'], [';', 'Semicolon ;'], ['tab', 'Tab']] },
      { key: 'bom', label: 'Add a byte order mark (helps Excel open accents correctly)', type: 'checkbox', default: true },
    ],
    run: async ({ files, opts }) => {
      const file = files[0]
      const { XLSX, wb } = await readWorkbook(file)
      const names = str(opts, 'sheets') === 'all' ? wb.SheetNames : wb.SheetNames.slice(0, 1)
      if (!names.length) throw new KitError('This workbook has no sheets.')
      const FS = str(opts, 'delimiter') === 'tab' ? '\t' : str(opts, 'delimiter') || ','
      const bom = bool(opts, 'bom') ? '\ufeff' : ''
      const out = names.map((n) => {
        const csv = XLSX.utils.sheet_to_csv(wb.Sheets[n], { FS, blankrows: false, dateNF: 'yyyy-mm-dd' })
        return { name: `${baseName(file.name)}${names.length > 1 ? `-${safeFile(n)}` : ''}.csv`, blob: new Blob([bom + csv], { type: 'text/csv;charset=utf-8' }) }
      })
      return { type: 'files', files: out, note: 'CSV keeps the values only. Formulas are saved as their last calculated result, and formatting, charts and images are left out.' }
    },
  },
  {
    slug: 'csv-to-excel',
    input: { kind: 'text', placeholder: 'Paste CSV…', sample: SAMPLE_CSV },
    action: 'Make the Excel file',
    fields: [
      DELIM_FIELD,
      { key: 'typed', label: 'Store numbers as numbers', type: 'checkbox', default: true },
      { key: 'sheet', label: 'Sheet name', type: 'text', default: 'Sheet1' },
      { key: 'name', label: 'File name', type: 'text', default: 'data' },
    ],
    run: async ({ text, opts }) => {
      if (!text.trim()) throw new KitError('Paste some CSV first.')
      const rows = parseCsv(text, delimiterFrom(opts, text))
      const typed = bool(opts, 'typed')
      const aoa = rows.map((r) =>
        r.map((c) => {
          if (!typed) return c
          const v = typedValue(c)
          return typeof v === 'number' || typeof v === 'boolean' ? v : c
        }),
      )
      const XLSX = await import('xlsx')
      const wb = XLSX.utils.book_new()
      const sheet = (str(opts, 'sheet').replace(/[\\/?*[\]:]/g, ' ').trim() || 'Sheet1').slice(0, 31)
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(aoa), sheet)
      const data = XLSX.write(wb, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer
      return { type: 'files', files: [{ name: `${safeFile(str(opts, 'name') || 'data')}.xlsx`, blob: new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }) }], note: `${rows.length.toLocaleString('en-US')} rows written.` }
    },
  },
  {
    slug: 'excel-to-json',
    input: { kind: 'files', accept: '.xlsx,.xls,.xlsm,.xlsb,.ods,.csv', label: 'Drop a spreadsheet (.xlsx, .xls or .ods)' },
    action: 'Convert to JSON',
    fields: [
      { key: 'sheets', label: 'Sheets', type: 'select', default: 'first', options: [['first', 'First sheet only'], ['all', 'Every sheet, keyed by sheet name']] },
      { key: 'header', label: 'First row is the header', type: 'checkbox', default: true },
      { key: 'blank', label: 'Keep empty cells as null', type: 'checkbox', default: true },
    ],
    run: async ({ files, opts }) => {
      const { XLSX, wb } = await readWorkbook(files[0])
      const header = bool(opts, 'header')
      const read = (n: string): Json =>
        JSON.parse(
          JSON.stringify(
            XLSX.utils.sheet_to_json(wb.Sheets[n], {
              header: header ? undefined : 1,
              defval: bool(opts, 'blank') ? null : undefined,
              raw: true,
              blankrows: false,
            }),
          ),
        ) as Json
      if (!wb.SheetNames.length) throw new KitError('This workbook has no sheets.')
      const value: Json = str(opts, 'sheets') === 'all' ? Object.fromEntries(wb.SheetNames.map((n) => [n, read(n)])) : read(wb.SheetNames[0])
      return jsonText(value, `${baseName(files[0].name)}.json`)
    },
  },
  {
    slug: 'json-to-yaml',
    input: { kind: 'text', placeholder: 'Paste JSON…', sample: SAMPLE_JSON },
    live: true,
    run: ({ text }) => ({ type: 'text', text: toYaml(parseJson(text)), filename: 'data.yaml' }),
  },
  {
    slug: 'yaml-to-json',
    input: { kind: 'text', placeholder: 'Paste YAML…', sample: SAMPLE_YAML },
    live: true,
    fields: [{ key: 'indent', label: 'Indent', type: 'select', default: '2', options: [['2', '2 spaces'], ['4', '4 spaces'], ['0', 'Minified']] }],
    run: ({ text, opts }) => {
      const v = parseYaml(text)
      const indent = num(opts, 'indent')
      return { type: 'text', text: (indent ? JSON.stringify(v, null, indent) : JSON.stringify(v)) + '\n', filename: 'data.json' }
    },
  },
  {
    slug: 'json-to-xml',
    input: { kind: 'text', placeholder: 'Paste JSON…', sample: '{"book":{"@attr":{"id":"bk101"},"title":"Midnight Rain","author":["Ralls, Kim","Corets, Eva"],"price":{"@attr":{"currency":"USD"},"#text":5.95}}}' },
    live: true,
    fields: [
      { key: 'root', label: 'Root element name', type: 'text', default: 'root', help: 'Used when the JSON does not already have a single top-level key.' },
      { key: 'item', label: 'Element name for array items at the top', type: 'text', default: 'item' },
      { key: 'decl', label: 'Add the <?xml ?> declaration', type: 'checkbox', default: true },
    ],
    run: ({ text, opts }) => ({ type: 'text', text: jsonToXml(parseJson(text), str(opts, 'root') || 'root', str(opts, 'item') || 'item', bool(opts, 'decl')), filename: 'data.xml' }),
  },
  {
    slug: 'xml-to-json',
    input: { kind: 'text', placeholder: 'Paste XML…', sample: SAMPLE_XML },
    live: true,
    fields: [{ key: 'trim', label: 'Collapse whitespace in text', type: 'checkbox', default: true }],
    run: ({ text, opts }) => jsonText(xmlToJson(text, bool(opts, 'trim')), 'data.json'),
  },
  {
    slug: 'csv-remove-duplicates',
    input: { kind: 'text', placeholder: 'Paste CSV…', sample: SAMPLE_CSV },
    live: true,
    fields: [
      DELIM_FIELD,
      HEADER_FIELD,
      { key: 'by', label: 'Compare by column (leave empty for whole rows)', type: 'text', default: '', placeholder: 'e.g. email or 3' },
      { key: 'loose', label: 'Ignore case and spaces at the ends', type: 'checkbox', default: false },
    ],
    run: ({ text, opts }) => {
      const { head, body, delimiter, header } = readTable(text, opts)
      const { kept, removed } = dedupeRows(head, body, str(opts, 'by'), bool(opts, 'loose'))
      if (header) return { type: 'table', head, body: kept, filename: 'deduplicated.csv' }
      return { type: 'text', text: toCsv(kept, delimiter) + '\n', filename: `deduplicated-${removed}-removed.csv` }
    },
  },
  {
    slug: 'csv-column-extractor',
    input: { kind: 'text', placeholder: 'Paste CSV…', sample: SAMPLE_CSV },
    live: true,
    fields: [
      DELIM_FIELD,
      HEADER_FIELD,
      { key: 'cols', label: 'Columns to keep, in order', type: 'text', default: 'name, email', placeholder: 'name, email or 2, 3', help: 'Names or numbers (1 is the first column), separated by commas. The order you type is the order you get.' },
    ],
    run: ({ text, opts }) => {
      const { head, body, delimiter, header } = readTable(text, opts)
      const idx = pickColumns(head, str(opts, 'cols'))
      const rows = body.map((r) => idx.map((i) => r[i] ?? ''))
      if (header) return { type: 'table', head: idx.map((i) => head[i]), body: rows, filename: 'columns.csv' }
      return { type: 'text', text: toCsv(rows, delimiter) + '\n', filename: 'columns.csv' }
    },
  },
  {
    slug: 'csv-to-sql',
    input: { kind: 'text', placeholder: 'Paste CSV with a header row…', sample: SAMPLE_CSV },
    live: true,
    fields: [
      DELIM_FIELD,
      { key: 'table', label: 'Table name', type: 'text', default: 'customers' },
      { key: 'dialect', label: 'Database', type: 'select', default: 'ansi', options: [['ansi', 'PostgreSQL / SQLite (standard)'], ['mysql', 'MySQL / MariaDB'], ['mssql', 'SQL Server']] },
      { key: 'create', label: 'Include CREATE TABLE', type: 'checkbox', default: true },
      { key: 'batch', label: 'Rows per INSERT', type: 'number', default: 1, min: 1, max: 1000, help: 'More rows per statement load faster. SQL Server accepts up to 1000.' },
    ],
    run: ({ text, opts }) => {
      const { head, body } = readTable(text, { ...opts, header: true })
      return { type: 'text', text: csvToSql(head, body, str(opts, 'table'), (str(opts, 'dialect') || 'ansi') as SqlDialect, num(opts, 'batch') || 1, bool(opts, 'create')), filename: `${safeFile(str(opts, 'table') || 'table')}.sql` }
    },
  },
  {
    slug: 'csv-to-markdown-table',
    input: { kind: 'text', placeholder: 'Paste CSV…', sample: SAMPLE_CSV },
    live: true,
    fields: [
      DELIM_FIELD,
      HEADER_FIELD,
      { key: 'align', label: 'Alignment', type: 'select', default: 'auto', options: [['auto', 'Numbers right, text left'], ['left', 'Left'], ['center', 'Center'], ['right', 'Right'], ['none', 'Not set']] },
      { key: 'pad', label: 'Line up the columns', type: 'checkbox', default: true },
    ],
    run: ({ text, opts }) => {
      const { head, body } = readTable(text, opts)
      return { type: 'text', text: markdownTable(head, body, str(opts, 'align'), bool(opts, 'pad')), filename: 'table.md' }
    },
  },
  {
    slug: 'json-to-typescript',
    input: { kind: 'text', placeholder: 'Paste a JSON example…', sample: SAMPLE_JSON },
    live: true,
    fields: [
      { key: 'root', label: 'Root type name', type: 'text', default: 'Root' },
      { key: 'export', label: 'Add export', type: 'checkbox', default: true },
    ],
    run: ({ text, opts }) => ({ type: 'text', text: jsonToTs(parseJson(text), str(opts, 'root') || 'Root', bool(opts, 'export')), filename: 'types.ts' }),
  },
  {
    slug: 'mock-data-generator',
    input: { kind: 'none' },
    action: 'Generate data',
    fields: [
      { key: 'rows', label: 'Rows', type: 'number', default: 25, min: 1, max: 10000 },
      { key: 'format', label: 'Format', type: 'select', default: 'csv', options: [['csv', 'CSV (table)'], ['json', 'JSON']] },
      ...MOCK_COLUMNS.map(([key, label]) => ({ key: `c_${key}`, label, type: 'checkbox' as const, default: ['id', 'full_name', 'email', 'city', 'country'].includes(key) })),
      { key: 'fixed', label: 'Repeatable (same seed, same data)', type: 'checkbox', default: false },
      { key: 'seed', label: 'Seed', type: 'number', default: 42, min: 0, show: (o) => o.fixed === true },
    ],
    run: ({ opts }) => {
      const count = Math.floor(num(opts, 'rows'))
      if (count < 1 || count > 10000) throw new KitError('Choose between 1 and 10,000 rows.')
      const cols = MOCK_COLUMNS.map(([k]) => k).filter((k) => bool(opts, `c_${k}`))
      if (!cols.length) throw new KitError('Tick at least one column.')
      const seed = bool(opts, 'fixed') ? Math.floor(num(opts, 'seed')) : crypto.getRandomValues(new Uint32Array(1))[0]
      const rows = mockRows(count, cols, seed)
      if (str(opts, 'format') === 'json') return jsonText(rows as Json, 'mock-data.json')
      return { type: 'table', head: cols, body: rows.map((r) => cols.map((c) => String(r[c]))), filename: 'mock-data.csv' }
    },
  },
  {
    slug: 'statistics-calculator',
    input: { kind: 'text', placeholder: 'Numbers separated by commas, spaces or new lines…', sample: '12, 15, 15, 18, 21, 22, 22, 22, 25, 30, 41' },
    live: true,
    fields: [
      {
        key: 'comma',
        label: 'A comma is',
        type: 'select',
        default: 'sep',
        options: [
          ['sep', 'A separator: 1, 2, 3'],
          ['dec', 'A decimal mark: 1,5 2,25'],
        ],
        help: 'With decimal commas, separate numbers with spaces, new lines or semicolons. Thousands separators are not read.',
      },
    ],
    run: ({ text, opts }) => {
      const { nums, bad } = parseNumbers(text, str(opts, 'comma') === 'dec')
      if (!nums.length) throw new KitError('No numbers were found. Separate them with commas, spaces or new lines.')
      const s = stats(nums)
      const f = fmtNum
      return {
        type: 'rows',
        headline: `Mean ${f(s.mean)}`,
        rows: [
          ['Count', String(s.count)],
          ['Sum', f(s.sum)],
          ['Mean (average)', f(s.mean)],
          ['Median', f(s.median)],
          ['Mode', s.mode.length ? `${s.mode.slice(0, 10).map(f).join(', ')}${s.mode.length > 10 ? ' …' : ''} (appears ${s.modeCount} times)` : 'None, every value appears once'],
          ['Minimum', f(s.min)],
          ['Maximum', f(s.max)],
          ['Range', f(s.range)],
          ['Variance (population)', f(s.popVariance)],
          ['Variance (sample)', f(s.sampleVariance)],
          ['Standard deviation (population)', f(s.popSd)],
          ['Standard deviation (sample)', f(s.sampleSd)],
          ['First quartile (Q1)', f(s.q1)],
          ['Third quartile (Q3)', f(s.q3)],
          ['Interquartile range (IQR)', f(s.iqr)],
        ],
        note: `Quartiles use linear interpolation, the same method as Excel QUARTILE.INC.${bad.length ? ` Skipped ${bad.length} entr${bad.length === 1 ? 'y' : 'ies'} that ${bad.length === 1 ? 'is' : 'are'} not a number: ${bad.slice(0, 5).join(', ')}${bad.length > 5 ? ' …' : ''}.` : ''}`,
      }
    },
  },
  {
    slug: 'json-diff',
    input: {
      kind: 'two-texts',
      labels: ['Original JSON', 'Changed JSON'],
      samples: ['{"name":"Corner Books","open":true,"rating":4.5,"tags":["books","coffee"],"address":{"city":"Bristol","postcode":"BS1 4DJ"}}', '{"name":"Corner Books","open":false,"rating":4.7,"tags":["books","coffee","events"],"address":{"city":"Bristol"},"phone":"0117 496 0000"}'],
    },
    live: true,
    run: ({ text, text2 }) => {
      const a = parseJson(text, 'Original')
      const b = parseJson(text2, 'Changed')
      const d = jsonDiff(a, b)
      if (!d.length) return { type: 'empty', message: 'No differences. The two documents hold the same data.' }
      const show = (v: Json | undefined) => (v === undefined ? '' : JSON.stringify(v).slice(0, 300))
      return { type: 'table', head: ['Change', 'Path', 'Old value', 'New value'], body: d.map((e) => [e.kind, e.path, show(e.before), show(e.after)]), filename: 'json-diff.csv' }
    },
  },
]
