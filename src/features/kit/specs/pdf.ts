// New PDF tools, run through the kit workbench. Everything happens in the browser with pdf-lib
// and pdf.js, loaded only when a tool runs.
import type { PDFDict as PDFDictT, PDFDocument, PDFEmbeddedPage, PDFNumber as PDFNumberT, PDFPage } from 'pdf-lib'
import type { Output } from '../../../components/ui/ResultList'
import { stripExt } from '../../../lib/download'
import { bool, KitError, num, str, type KitField, type KitSpec } from '../types'

// ---------------------------------------------------------------- pure helpers (unit-tested)

export const SHEETS: Record<string, [number, number]> = {
  A3: [841.89, 1190.55],
  A4: [595.28, 841.89],
  A5: [419.53, 595.28],
  Letter: [612, 792],
  Legal: [612, 1008],
  Tabloid: [792, 1224],
}
export const MM = 72 / 25.4

/** Columns and rows for n pages per sheet, laid out to suit the sheet's orientation. */
export function nUpGrid(n: number, landscape: boolean): [cols: number, rows: number] {
  const table: Record<number, [number, number]> = { 2: [1, 2], 4: [2, 2], 6: [2, 3], 8: [2, 4], 9: [3, 3], 16: [4, 4] }
  const [c, r] = table[n] || [1, 1]
  return landscape ? [r, c] : [c, r]
}

/** Largest box with the page's aspect ratio inside the cell, centred. */
export function fitBox(pw: number, ph: number, cw: number, ch: number) {
  const s = Math.min(cw / pw, ch / ph)
  return { scale: s, w: pw * s, h: ph * s, dx: (cw - pw * s) / 2, dy: (ch - ph * s) / 2 }
}

/**
 * Saddle-stitch order: for a booklet of `pages` pages (padded to a multiple of four with blanks,
 * shown as -1), each sheet side holds two pages. Fold the printed stack in half and it reads in order.
 */
export function bookletOrder(pages: number): [left: number, right: number][] {
  const total = Math.max(4, Math.ceil(pages / 4) * 4)
  const at = (i: number) => (i < pages ? i : -1)
  const sides: [number, number][] = []
  for (let k = 0; k < total / 2; k++) {
    const hi = total - 1 - k
    sides.push(k % 2 === 0 ? [at(hi), at(k)] : [at(k), at(hi)])
  }
  return sides
}

/** Merges two page lists alternately (a1 b1 a2 b2…), optionally reading the second backwards. */
export function interleaveOrder(a: number, b: number, reverseB: boolean): [file: 0 | 1, index: number][] {
  const out: [0 | 1, number][] = []
  for (let i = 0; i < Math.max(a, b); i++) {
    if (i < a) out.push([0, i])
    if (i < b) out.push([1, reverseB ? b - 1 - i : i])
  }
  return out
}

export function batesLabel(prefix: string, n: number, digits: number, suffix: string) {
  return `${prefix}${String(n).padStart(Math.max(1, Math.min(12, digits)), '0')}${suffix}`
}

/** Replaces {page} {total} {date} {file} in a header or footer template. */
export function fillTemplate(t: string, v: { page: number; total: number; date: string; file: string }) {
  return t.replace(/\{page\}/gi, String(v.page)).replace(/\{total\}/gi, String(v.total)).replace(/\{date\}/gi, v.date).replace(/\{file\}/gi, v.file)
}

/** Share of pixels darker than near-white in RGBA data; ignores fully transparent pixels. */
export function inkCoverage(data: Uint8ClampedArray, threshold = 235): number {
  let ink = 0
  let seen = 0
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] === 0) continue
    seen++
    const l = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]
    if (l < threshold) ink++
  }
  return seen ? ink / seen : 0
}

/** Pages a "1, 3-5, 8-" spec selects, 0-based; blank means every page. */
export function pickPages(spec: string, total: number): number[] {
  if (!spec.trim()) return Array.from({ length: total }, (_, i) => i)
  const out: number[] = []
  for (const part of spec.split(/[,\s]+/).filter(Boolean)) {
    const m = /^(\d*)-(\d*)$/.exec(part)
    if (m) {
      const a = m[1] ? Math.max(1, +m[1]) : 1
      const b = m[2] ? Math.min(total, +m[2]) : total
      for (let i = a; i <= b; i++) out.push(i - 1)
    } else if (/^\d+$/.test(part)) {
      if (+part >= 1 && +part <= total) out.push(+part - 1)
    } else throw new KitError(`"${part}" is not a page or a range. Use numbers like 1, 3-5 or 8-.`)
  }
  if (!out.length) throw new KitError('Those pages are not in this file.')
  return [...new Set(out)]
}

/** pdf-lib's standard fonts only cover Windows-1252; anything else becomes "?" rather than crashing. */
export function winAnsiSafe(s: string) {
  return s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/…/g, '...').replace(/[^\u0009\u000A\u000D -~ -ÿ€–•]/g, '?')
}

/** Characters that the standard PDF font cannot draw; winAnsiSafe turns each into "?". */
export function unsupportedChars(s: string): string[] {
  return [...new Set([...s].filter((c) => winAnsiSafe(c).includes('?') && c !== '?'))]
}

const unsupportedNote = (chars: string[]) =>
  chars.length ? `Some characters cannot be drawn in the standard font and were replaced with "?": ${chars.join(' ')}. Use Latin letters for them to keep the original text.` : undefined

/** Greedy word wrap by a width function; long words are broken by characters. */
export function wrapLine(line: string, maxWidth: number, width: (s: string) => number): string[] {
  if (!line) return ['']
  const out: string[] = []
  let cur = ''
  for (const word of line.split(/(\s+)/)) {
    const next = cur + word
    if (width(next) <= maxWidth || !cur.trim()) {
      if (width(next) <= maxWidth) {
        cur = next
        continue
      }
      // a single word wider than the line: break it
      let chunk = cur
      for (const ch of word) {
        if (width(chunk + ch) > maxWidth && chunk) {
          out.push(chunk)
          chunk = ''
        }
        chunk += ch
      }
      cur = chunk
      continue
    }
    out.push(cur.trimEnd())
    cur = word.trimStart()
  }
  if (cur || !out.length) out.push(cur.trimEnd())
  return out
}

// ---------------------------------------------------------------- pdf plumbing

type Lib = typeof import('pdf-lib')
const lib = (): Promise<Lib> => import('pdf-lib')
const pdfBlob = (bytes: Uint8Array) => new Blob([bytes as BlobPart], { type: 'application/pdf' })

async function openPdf(L: Lib, file: File): Promise<PDFDocument> {
  try {
    return await L.PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true, updateMetadata: false })
  } catch {
    throw new KitError(`${file.name} could not be read as a PDF. If it opens elsewhere, try Repair PDF first.`)
  }
}

const one = (files: File[]) => {
  if (!files[0]) throw new KitError('Add a PDF first.')
  return files[0]
}

async function save(doc: PDFDocument, name: string, note?: string) {
  doc.setProducer('PrintxPDF')
  const out: Output = { name, blob: pdfBlob(await doc.save({ useObjectStreams: true })), note }
  return { type: 'files' as const, files: [out] }
}

const rotationOf = (p: PDFPage) => (((p.getRotation().angle % 360) + 360) % 360) as 0 | 90 | 180 | 270

/** Draws an embedded page upright inside a box, honouring the source page's /Rotate. */
function placePage(L: Lib, target: PDFPage, emb: PDFEmbeddedPage, rot: number, box: { x: number; y: number; w: number; h: number }) {
  const vw = rot % 180 ? emb.height : emb.width
  const vh = rot % 180 ? emb.width : emb.height
  const f = fitBox(vw, vh, box.w, box.h)
  const W = emb.width * f.scale
  const H = emb.height * f.scale
  const bx = box.x + f.dx
  const by = box.y + f.dy
  if (rot === 90) target.drawPage(emb, { x: bx, y: by + W, width: W, height: H, rotate: L.degrees(-90) })
  else if (rot === 180) target.drawPage(emb, { x: bx + W, y: by + H, width: W, height: H, rotate: L.degrees(180) })
  else if (rot === 270) target.drawPage(emb, { x: bx + H, y: by, width: W, height: H, rotate: L.degrees(90) })
  else target.drawPage(emb, { x: bx, y: by, width: W, height: H })
  return { ...f, x: bx, y: by }
}

/** pdf-lib refuses to embed a page with no content stream (a blank page), so those come back null. */
async function embedAll(out: PDFDocument, pages: PDFPage[]): Promise<(PDFEmbeddedPage | null)[]> {
  const res: (PDFEmbeddedPage | null)[] = []
  for (const p of pages) res.push(p.node.Contents() ? await out.embedPage(p) : null)
  return res
}

const sheetField: KitField = { key: 'sheet', label: 'Sheet size', type: 'select', default: 'A4', options: Object.keys(SHEETS).map((k) => [k, k]) }
const pagesField = (label = 'Pages'): KitField => ({ key: 'pages', label, type: 'text', default: '', placeholder: 'All pages (or e.g. 1, 3-5)' })
const positionOptions: [string, string][] = [
  ['bottom-right', 'Bottom right'],
  ['bottom-center', 'Bottom centre'],
  ['bottom-left', 'Bottom left'],
  ['top-right', 'Top right'],
  ['top-center', 'Top centre'],
  ['top-left', 'Top left'],
]

/** Writes one line of text at a corner of the visual page, upright whatever the page rotation. */
async function stamp(page: PDFPage, text: string, position: string, size: number, font: import('pdf-lib').PDFFont, color: import('pdf-lib').RGB, margin = 28) {
  const { visualRect } = await import('../../pdf/engines')
  const tw = font.widthOfTextAtSize(text, size)
  const { VW, VH } = visualRect(page, 0, 0, 1, 1)
  const vx = position.endsWith('center') ? (VW - tw) / 2 : position.endsWith('right') ? VW - tw - margin : margin
  const vy = position.startsWith('top') ? margin : VH - margin - size
  const r = visualRect(page, vx / VW, vy / VH, tw / VW, size / VH)
  page.drawText(text, { x: r.x, y: r.y, size, font, color, rotate: r.rotate })
}

const hexToRgb = (L: Lib, hex: string) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim())
  const n = m ? parseInt(m[1], 16) : 0
  return L.rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255)
}

async function renderPages(file: File, scale: number, each: (canvas: HTMLCanvasElement, index: number, total: number) => Promise<void>) {
  const { loadPdf, renderPageToCanvas } = await import('../../../lib/pdfjs')
  const pdf = await loadPdf(await file.arrayBuffer())
  for (let i = 1; i <= pdf.numPages; i++) await each(await renderPageToCanvas(pdf, i, scale), i - 1, pdf.numPages)
  return pdf.numPages
}

// ---------------------------------------------------------------- specs

export const SPECS: KitSpec[] = [
  {
    slug: 'n-up-pdf',
    input: { kind: 'files', accept: '.pdf' },
    action: 'Put pages on sheets',
    fields: [
      { key: 'n', label: 'Pages per sheet', type: 'select', default: '2', options: [['2', '2 pages'], ['4', '4 pages'], ['6', '6 pages'], ['8', '8 pages'], ['9', '9 pages'], ['16', '16 pages']] },
      sheetField,
      { key: 'orient', label: 'Sheet direction', type: 'select', default: 'auto', options: [['auto', 'Best fit'], ['portrait', 'Portrait'], ['landscape', 'Landscape']], help: 'Best fit turns the sheet sideways for 2, 6 and 8 pages, so each page is as large as possible.' },
      { key: 'margin', label: 'Margin', type: 'number', default: 8, min: 0, max: 50, suffix: 'mm' },
      { key: 'gap', label: 'Gap between pages', type: 'number', default: 4, min: 0, max: 30, suffix: 'mm' },
      { key: 'border', label: 'Draw a thin border round each page', type: 'checkbox', default: false },
    ],
    run: async ({ files, opts }) => {
      const L = await lib()
      const file = one(files)
      const src = await openPdf(L, file)
      const n = num(opts, 'n') || 2
      const [sw, sh] = SHEETS[str(opts, 'sheet')] || SHEETS.A4
      const orient = str(opts, 'orient')
      const landscape = orient === 'landscape' || (orient === 'auto' && [2, 6, 8].includes(n))
      const [W, H] = landscape ? [sh, sw] : [sw, sh]
      const [cols, rows] = nUpGrid(n, landscape)
      const m = num(opts, 'margin') * MM
      const g = num(opts, 'gap') * MM
      const cw = (W - 2 * m - (cols - 1) * g) / cols
      const ch = (H - 2 * m - (rows - 1) * g) / rows
      if (cw < 20 || ch < 20) throw new KitError('The margin and gap leave no room for the pages. Make them smaller.')
      const out = await L.PDFDocument.create()
      const srcPages = src.getPages()
      const embedded = await embedAll(out, srcPages)
      let sheet: PDFPage | null = null
      embedded.forEach((emb, i) => {
        const slot = i % n
        if (!slot) sheet = out.addPage([W, H])
        const c = slot % cols
        const r = Math.floor(slot / cols)
        const box = { x: m + c * (cw + g), y: H - m - (r + 1) * ch - r * g, w: cw, h: ch }
        if (!emb) return
        const p = placePage(L, sheet!, emb, rotationOf(srcPages[i]), box)
        if (bool(opts, 'border')) sheet!.drawRectangle({ x: p.x, y: p.y, width: p.w, height: p.h, borderWidth: 0.5, borderColor: L.rgb(0.6, 0.6, 0.6) })
      })
      return save(out, `${stripExt(file.name)}-${n}-up.pdf`, `${srcPages.length} pages on ${out.getPageCount()} sheet${out.getPageCount() === 1 ? '' : 's'}.`)
    },
  },
  {
    slug: 'pdf-booklet',
    input: { kind: 'files', accept: '.pdf' },
    action: 'Make the booklet',
    fields: [
      sheetField,
      { key: 'margin', label: 'Outer margin', type: 'number', default: 6, min: 0, max: 30, suffix: 'mm' },
      { key: 'creep', label: 'Fold line', type: 'checkbox', default: false, help: 'Adds a faint dashed line where the sheet folds.' },
    ],
    run: async ({ files, opts }) => {
      const L = await lib()
      const file = one(files)
      const src = await openPdf(L, file)
      const [sw, sh] = SHEETS[str(opts, 'sheet')] || SHEETS.A4
      const [W, H] = [sh, sw] // a booklet sheet is landscape
      const m = num(opts, 'margin') * MM
      const out = await L.PDFDocument.create()
      const srcPages = src.getPages()
      const embedded = await embedAll(out, srcPages)
      const sides = bookletOrder(srcPages.length)
      for (const [left, right] of sides) {
        const sheet = out.addPage([W, H])
        const half = W / 2
        ;[left, right].forEach((idx, k) => {
          const emb = idx < 0 ? null : embedded[idx]
          if (emb) placePage(L, sheet, emb, rotationOf(srcPages[idx]), { x: k * half + m, y: m, w: half - 2 * m, h: H - 2 * m })
        })
        if (bool(opts, 'creep')) sheet.drawLine({ start: { x: half, y: 0 }, end: { x: half, y: H }, thickness: 0.4, color: L.rgb(0.75, 0.75, 0.75), dashArray: [4, 4] })
      }
      const blanks = sides.length * 2 - srcPages.length
      return save(
        out,
        `${stripExt(file.name)}-booklet.pdf`,
        `${out.getPageCount()} sheet sides${blanks ? `, ${blanks} blank page${blanks === 1 ? '' : 's'} added at the end` : ''}. Print double-sided, flipping on the short edge, then fold the stack in half.`,
      )
    },
  },
  {
    slug: 'pdf-header-footer',
    input: { kind: 'files', accept: '.pdf' },
    action: 'Add header and footer',
    fields: [
      { key: 'header', label: 'Header text', type: 'text', default: '', placeholder: 'e.g. Quarterly report' },
      { key: 'headerPos', label: 'Header position', type: 'select', default: 'top-center', options: positionOptions.filter(([v]) => v.startsWith('top')) },
      { key: 'footer', label: 'Footer text', type: 'text', default: 'Page {page} of {total}', placeholder: 'e.g. Page {page} of {total}' },
      { key: 'footerPos', label: 'Footer position', type: 'select', default: 'bottom-center', options: positionOptions.filter(([v]) => v.startsWith('bottom')) },
      { key: 'size', label: 'Text size', type: 'number', default: 9, min: 6, max: 24, suffix: 'pt' },
      { key: 'color', label: 'Colour', type: 'color', default: '#333333' },
      { key: 'skip', label: 'Leave the first page clean', type: 'checkbox', default: false },
      pagesField(),
    ],
    run: async ({ files, opts }) => {
      const L = await lib()
      const file = one(files)
      const doc = await openPdf(L, file)
      const header = winAnsiSafe(str(opts, 'header'))
      const footer = winAnsiSafe(str(opts, 'footer'))
      if (!header.trim() && !footer.trim()) throw new KitError('Type a header, a footer or both.')
      const lost = unsupportedChars(str(opts, 'header') + str(opts, 'footer'))
      const font = await doc.embedFont(L.StandardFonts.Helvetica)
      const total = doc.getPageCount()
      const picked = new Set(pickPages(str(opts, 'pages'), total))
      const date = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
      const color = hexToRgb(L, str(opts, 'color'))
      for (const [i, page] of doc.getPages().entries()) {
        if (!picked.has(i) || (bool(opts, 'skip') && i === 0)) continue
        const v = { page: i + 1, total, date, file: stripExt(file.name) }
        if (header.trim()) await stamp(page, fillTemplate(header, v), str(opts, 'headerPos'), num(opts, 'size'), font, color)
        if (footer.trim()) await stamp(page, fillTemplate(footer, v), str(opts, 'footerPos'), num(opts, 'size'), font, color)
      }
      return save(doc, `${stripExt(file.name)}-header-footer.pdf`, unsupportedNote(lost))
    },
  },
  {
    slug: 'bates-numbering',
    input: { kind: 'files', accept: '.pdf', multiple: true, label: 'Drop the PDFs in order' },
    action: 'Add Bates numbers',
    fields: [
      { key: 'prefix', label: 'Prefix', type: 'text', default: 'ABC', placeholder: 'e.g. SMITH' },
      { key: 'start', label: 'First number', type: 'number', default: 1, min: 0 },
      { key: 'digits', label: 'Digits', type: 'number', default: 6, min: 1, max: 12, help: 'Numbers are padded with zeros to this length, e.g. 000001.' },
      { key: 'suffix', label: 'Suffix', type: 'text', default: '' },
      { key: 'position', label: 'Position', type: 'select', default: 'bottom-right', options: positionOptions },
      { key: 'size', label: 'Text size', type: 'number', default: 9, min: 6, max: 24, suffix: 'pt' },
    ],
    run: async ({ files, opts }) => {
      if (!files.length) throw new KitError('Add at least one PDF.')
      const L = await lib()
      let n = Math.max(0, Math.floor(num(opts, 'start')))
      const outs: Output[] = []
      const first = n
      const lost = unsupportedChars(str(opts, 'prefix') + str(opts, 'suffix'))
      for (const file of files) {
        const doc = await openPdf(L, file)
        const font = await doc.embedFont(L.StandardFonts.HelveticaBold)
        const begin = n
        for (const page of doc.getPages()) await stamp(page, batesLabel(winAnsiSafe(str(opts, 'prefix')), n++, num(opts, 'digits'), winAnsiSafe(str(opts, 'suffix'))), str(opts, 'position'), num(opts, 'size'), font, L.rgb(0, 0, 0))
        doc.setProducer('PrintxPDF')
        outs.push({ name: `${stripExt(file.name)}-bates.pdf`, blob: pdfBlob(await doc.save({ useObjectStreams: true })), note: `${batesLabel(str(opts, 'prefix'), begin, num(opts, 'digits'), str(opts, 'suffix'))} to ${batesLabel(str(opts, 'prefix'), n - 1, num(opts, 'digits'), str(opts, 'suffix'))}` })
      }
      const count = `Numbered ${n - first} pages across ${files.length} file${files.length === 1 ? '' : 's'}, continuing from one file to the next.`
      return { type: 'files', files: outs, note: [count, unsupportedNote(lost)].filter(Boolean).join(' ') }
    },
  },
  {
    slug: 'reverse-pdf',
    input: { kind: 'files', accept: '.pdf' },
    action: 'Reverse the pages',
    run: async ({ files }) => {
      const L = await lib()
      const file = one(files)
      const src = await openPdf(L, file)
      const out = await L.PDFDocument.create()
      const order = src.getPageIndices().reverse()
      ;(await out.copyPages(src, order)).forEach((p) => out.addPage(p))
      return save(out, `${stripExt(file.name)}-reversed.pdf`)
    },
  },
  {
    slug: 'odd-even-pages',
    input: { kind: 'files', accept: '.pdf' },
    action: 'Extract the pages',
    fields: [{ key: 'which', label: 'Keep', type: 'select', default: 'odd', options: [['odd', 'Odd pages (1, 3, 5…)'], ['even', 'Even pages (2, 4, 6…)'], ['both', 'Both, as two files']] }],
    run: async ({ files, opts }) => {
      const L = await lib()
      const file = one(files)
      const src = await openPdf(L, file)
      const make = async (parity: 0 | 1, label: string): Promise<Output | null> => {
        const idx = src.getPageIndices().filter((i) => i % 2 === parity)
        if (!idx.length) return null
        const out = await L.PDFDocument.create()
        ;(await out.copyPages(src, idx)).forEach((p) => out.addPage(p))
        out.setProducer('PrintxPDF')
        return { name: `${stripExt(file.name)}-${label}.pdf`, blob: pdfBlob(await out.save({ useObjectStreams: true })) }
      }
      const which = str(opts, 'which')
      const outs = (await Promise.all([which !== 'even' ? make(0, 'odd') : null, which !== 'odd' ? make(1, 'even') : null])).filter(Boolean) as Output[]
      if (!outs.length) throw new KitError('This PDF has only one page, so it has no even pages.')
      return { type: 'files', files: outs }
    },
  },
  {
    slug: 'interleave-pdf',
    input: { kind: 'files', accept: '.pdf', multiple: true, label: 'Drop the fronts PDF, then the backs PDF' },
    action: 'Interleave the pages',
    fields: [
      { key: 'reverse', label: 'The second file is in reverse order', type: 'checkbox', default: true, help: 'Tick this when you scanned the backs by turning the whole stack over: the scanner then reads them last page first.' },
    ],
    run: async ({ files, opts }) => {
      if (files.length !== 2) throw new KitError('Add exactly two PDFs: the front sides first, then the back sides.')
      const L = await lib()
      const [a, b] = await Promise.all(files.map((f) => openPdf(L, f)))
      const out = await L.PDFDocument.create()
      const pa = await out.copyPages(a, a.getPageIndices())
      const pb = await out.copyPages(b, b.getPageIndices())
      for (const [f, i] of interleaveOrder(pa.length, pb.length, bool(opts, 'reverse'))) out.addPage(f ? pb[i] : pa[i])
      const note = pa.length !== pb.length ? `The files have different page counts (${pa.length} and ${pb.length}); the extra pages are added at the end.` : undefined
      return save(out, `${stripExt(files[0].name)}-interleaved.pdf`, note)
    },
  },
  {
    slug: 'insert-blank-pages',
    input: { kind: 'files', accept: '.pdf' },
    action: 'Insert blank pages',
    fields: [
      { key: 'mode', label: 'Where', type: 'select', default: 'after-each', options: [['after-each', 'After every page'], ['after', 'After the pages I list'], ['start', 'At the start'], ['end', 'At the end'], ['even', 'At the end if the count is odd (for double-sided printing)']] },
      { key: 'pages', label: 'After pages', type: 'text', default: '', placeholder: 'e.g. 1, 4', show: (o) => o.mode === 'after' },
      { key: 'count', label: 'Blank pages each time', type: 'number', default: 1, min: 1, max: 10 },
    ],
    run: async ({ files, opts }) => {
      const L = await lib()
      const file = one(files)
      const doc = await openPdf(L, file)
      const total = doc.getPageCount()
      const mode = str(opts, 'mode')
      const count = Math.max(1, Math.min(10, Math.floor(num(opts, 'count'))))
      const sizeOf = (i: number) => {
        const p = doc.getPage(Math.min(total - 1, Math.max(0, i)))
        const { width, height } = p.getSize()
        return (rotationOf(p) % 180 ? [height, width] : [width, height]) as [number, number]
      }
      const after = mode === 'after' ? new Set(pickPages(str(opts, 'pages'), total)) : null
      let added = 0
      if (mode === 'start') for (let k = 0; k < count; k++, added++) doc.insertPage(0, sizeOf(0))
      else if (mode === 'end') for (let k = 0; k < count; k++, added++) doc.addPage(sizeOf(total - 1))
      else if (mode === 'even') {
        if (total % 2) (doc.addPage(sizeOf(total - 1)), added++)
      } else
        for (let i = total - 1; i >= 0; i--) if (mode === 'after-each' || after!.has(i)) for (let k = 0; k < count; k++, added++) doc.insertPage(i + 1, sizeOf(i))
      return save(doc, `${stripExt(file.name)}-with-blanks.pdf`, added ? `Added ${added} blank page${added === 1 ? '' : 's'}; ${doc.getPageCount()} pages now.` : 'The page count was already even, so nothing was added.')
    },
  },
  {
    slug: 'remove-blank-pages',
    input: { kind: 'files', accept: '.pdf' },
    action: 'Find and remove blank pages',
    fields: [
      { key: 'sens', label: 'Counts as blank when ink covers less than', type: 'select', default: '0.002', options: [['0.0005', '0.05% of the page (only truly empty pages)'], ['0.002', '0.2% (empty, allowing specks)'], ['0.01', '1% (scans with smudges or a page number)']] },
    ],
    run: async ({ files, opts }) => {
      const L = await lib()
      const file = one(files)
      const limit = Number(str(opts, 'sens')) || 0.002
      const blank: number[] = []
      await renderPages(file, 0.4, async (canvas, i) => {
        const ctx = canvas.getContext('2d')
        if (ctx && inkCoverage(ctx.getImageData(0, 0, canvas.width, canvas.height).data) < limit) blank.push(i)
      })
      const src = await openPdf(L, file)
      if (!blank.length) throw new KitError('No blank pages found at this setting. Try the more tolerant one if your blank pages have specks or a page number.')
      if (blank.length === src.getPageCount()) throw new KitError('Every page looks blank at this setting, so nothing was removed. Try the strictest setting.')
      for (const i of [...blank].reverse()) src.removePage(i)
      return save(src, `${stripExt(file.name)}-no-blanks.pdf`, `Removed page${blank.length === 1 ? '' : 's'} ${blank.map((i) => i + 1).join(', ')}.`)
    },
  },
  {
    slug: 'resize-pdf',
    input: { kind: 'files', accept: '.pdf' },
    action: 'Resize the pages',
    fields: [
      { key: 'size', label: 'New page size', type: 'select', default: 'A4', options: [...Object.keys(SHEETS).map((k): [string, string] => [k, k]), ['custom', 'Custom size']] },
      { key: 'w', label: 'Width', type: 'number', default: 210, min: 20, max: 5000, suffix: 'mm', show: (o) => o.size === 'custom' },
      { key: 'h', label: 'Height', type: 'number', default: 297, min: 20, max: 5000, suffix: 'mm', show: (o) => o.size === 'custom' },
      { key: 'orient', label: 'Direction', type: 'select', default: 'match', options: [['match', 'Match each page'], ['portrait', 'Always portrait'], ['landscape', 'Always landscape']] },
      { key: 'fit', label: 'Content', type: 'select', default: 'fit', options: [['fit', 'Scale to fit, keep proportions'], ['none', 'Keep its size, centre it']] },
    ],
    run: async ({ files, opts }) => {
      const L = await lib()
      const file = one(files)
      const src = await openPdf(L, file)
      const base: [number, number] = str(opts, 'size') === 'custom' ? [num(opts, 'w') * MM, num(opts, 'h') * MM] : SHEETS[str(opts, 'size')] || SHEETS.A4
      const out = await L.PDFDocument.create()
      const pages = src.getPages()
      const embedded = await embedAll(out, pages)
      embedded.forEach((emb, i) => {
        const rot = rotationOf(pages[i])
        const { width: pw, height: ph } = pages[i].getSize()
        const vw = rot % 180 ? ph : pw
        const vh = rot % 180 ? pw : ph
        const o = str(opts, 'orient')
        const land = o === 'landscape' || (o === 'match' && vw > vh)
        const [W, H] = land ? [Math.max(...base), Math.min(...base)] : [Math.min(...base), Math.max(...base)]
        const page = out.addPage([W, H])
        if (!emb) return
        if (str(opts, 'fit') === 'none') placePage(L, page, emb, rot, { x: (W - vw) / 2, y: (H - vh) / 2, w: vw, h: vh })
        else placePage(L, page, emb, rot, { x: 0, y: 0, w: W, h: H })
      })
      return save(out, `${stripExt(file.name)}-${str(opts, 'size').toLowerCase()}.pdf`)
    },
  },
  {
    slug: 'add-margins-pdf',
    input: { kind: 'files', accept: '.pdf' },
    action: 'Add the margins',
    fields: [
      { key: 'top', label: 'Top', type: 'number', default: 10, min: 0, max: 200, suffix: 'mm' },
      { key: 'right', label: 'Right', type: 'number', default: 10, min: 0, max: 200, suffix: 'mm' },
      { key: 'bottom', label: 'Bottom', type: 'number', default: 10, min: 0, max: 200, suffix: 'mm' },
      { key: 'left', label: 'Left', type: 'number', default: 20, min: 0, max: 200, suffix: 'mm', help: 'A wider left margin leaves room to punch holes or bind.' },
      { key: 'mirror', label: 'Mirror on even pages (for binding)', type: 'checkbox', default: false },
    ],
    run: async ({ files, opts }) => {
      const L = await lib()
      const file = one(files)
      const src = await openPdf(L, file)
      const out = await L.PDFDocument.create()
      const pages = src.getPages()
      const embedded = await embedAll(out, pages)
      embedded.forEach((emb, i) => {
        const rot = rotationOf(pages[i])
        const { width: pw, height: ph } = pages[i].getSize()
        const vw = rot % 180 ? ph : pw
        const vh = rot % 180 ? pw : ph
        let [l, r] = [num(opts, 'left'), num(opts, 'right')]
        if (bool(opts, 'mirror') && i % 2 === 1) [l, r] = [r, l]
        const t = num(opts, 'top') * MM
        const b = num(opts, 'bottom') * MM
        // The page keeps its size. The content is scaled down just enough to fit inside the margins, and centred.
        const aw = vw - (l + r) * MM
        const ah = vh - t - b
        if (aw <= 0 || ah <= 0) throw new KitError(`The margins on page ${i + 1} are wider than the page. Use smaller margins.`)
        const scale = Math.min(aw / vw, ah / vh)
        const page = out.addPage([vw, vh])
        if (emb) placePage(L, page, emb, rot, { x: l * MM + (aw - vw * scale) / 2, y: b + (ah - vh * scale) / 2, w: vw * scale, h: vh * scale })
      })
      return save(out, `${stripExt(file.name)}-margins.pdf`, 'The page size is unchanged. Content was scaled down to fit inside the margins, so nothing is cut off.')
    },
  },
  {
    slug: 'text-to-pdf',
    input: { kind: 'text', label: 'Your text', placeholder: 'Paste or type the text for your PDF…', sample: 'Meeting notes\n\n1. Budget approved for the spring print run.\n2. Next review on the 14th.\n\nThe quick brown fox jumps over the lazy dog.' },
    action: 'Make the PDF',
    fields: [
      { key: 'font', label: 'Font', type: 'select', default: 'Helvetica', options: [['Helvetica', 'Sans serif (Helvetica)'], ['TimesRoman', 'Serif (Times)'], ['Courier', 'Monospaced (Courier)']] },
      { key: 'size', label: 'Text size', type: 'number', default: 11, min: 6, max: 36, suffix: 'pt' },
      sheetField,
      { key: 'margin', label: 'Margins', type: 'number', default: 20, min: 5, max: 60, suffix: 'mm' },
      { key: 'title', label: 'File name', type: 'text', default: 'document' },
      { key: 'numbers', label: 'Number the pages', type: 'checkbox', default: true },
    ],
    run: async ({ text, opts }) => {
      if (!text.trim()) throw new KitError('Type or paste some text first.')
      const L = await lib()
      const doc = await L.PDFDocument.create()
      const fontName = (['Helvetica', 'TimesRoman', 'Courier'].includes(str(opts, 'font')) ? str(opts, 'font') : 'Helvetica') as 'Helvetica' | 'TimesRoman' | 'Courier'
      const font = await doc.embedFont(L.StandardFonts[fontName])
      const size = Math.max(6, Math.min(36, num(opts, 'size') || 11))
      const [W, H] = SHEETS[str(opts, 'sheet')] || SHEETS.A4
      const m = Math.max(5, num(opts, 'margin')) * MM
      const lh = size * 1.35
      const safe = winAnsiSafe(text.replace(/\t/g, '    '))
      const lines = safe.split(/\r?\n/).flatMap((l) => wrapLine(l, W - 2 * m, (s) => font.widthOfTextAtSize(s, size)))
      const perPage = Math.max(1, Math.floor((H - 2 * m) / lh))
      for (let i = 0; i < lines.length; i += perPage) {
        const page = doc.addPage([W, H])
        lines.slice(i, i + perPage).forEach((l, k) => page.drawText(l, { x: m, y: H - m - size - k * lh, size, font, color: L.rgb(0.07, 0.07, 0.09) }))
      }
      if (bool(opts, 'numbers')) {
        const total = doc.getPageCount()
        doc.getPages().forEach((p, i) => {
          const label = `${i + 1} / ${total}`
          p.drawText(label, { x: (W - font.widthOfTextAtSize(label, 8)) / 2, y: m / 2, size: 8, font, color: L.rgb(0.45, 0.45, 0.45) })
        })
      }
      const replaced = safe !== text.replace(/\t/g, '    ').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/…/g, '...')
      doc.setTitle(str(opts, 'title') || 'document')
      return save(
        doc,
        `${(str(opts, 'title') || 'document').replace(/[^\w.-]+/g, '-')}.pdf`,
        replaced ? 'Some characters are outside the built-in PDF fonts (for example non-Latin scripts or emoji) and were replaced with "?". For those, use Markdown to PDF, which draws the text as it appears on screen.' : `${doc.getPageCount()} page${doc.getPageCount() === 1 ? '' : 's'}, with real, selectable text.`,
      )
    },
  },
  {
    slug: 'markdown-to-pdf',
    input: { kind: 'text', label: 'Your Markdown', placeholder: '# Title\n\nWrite **Markdown** here…', sample: '# Project brief\n\nA short plan for the **spring launch**.\n\n## Goals\n\n- Ship the new site\n- Double newsletter sign-ups\n\n## Timeline\n\n| Step | Date |\n| --- | --- |\n| Draft | 3 March |\n| Launch | 1 April |\n\n> Keep it simple.\n\nRead more at [printxpdf.com](https://printxpdf.com).' },
    action: 'Make the PDF',
    fields: [
      { key: 'size', label: 'Page size', type: 'select', default: 'A4', options: [['A4', 'A4'], ['Letter', 'Letter']] },
      { key: 'title', label: 'File name', type: 'text', default: 'document' },
    ],
    run: async ({ text, opts }) => {
      if (!text.trim()) throw new KitError('Type or paste some Markdown first.')
      const { htmlToPdf } = await import('../../pdf/engines')
      const outs = await htmlToPdf(markdownToHtml(text), str(opts, 'title') || 'document', str(opts, 'size') === 'Letter' ? 'Letter' : 'A4')
      return { type: 'files', files: outs, note: 'Pages are drawn the way they look on screen, so any language and emoji come out right. The text in this PDF is a picture, not selectable text; for selectable text use Text to PDF.' }
    },
  },
  {
    slug: 'pdf-info',
    input: { kind: 'files', accept: '.pdf' },
    action: 'Inspect the PDF',
    run: async ({ files }) => {
      const L = await lib()
      const file = one(files)
      const bytes = new Uint8Array(await file.arrayBuffer())
      const head = new TextDecoder('latin1').decode(bytes.subarray(0, 1024))
      const tail = new TextDecoder('latin1').decode(bytes.subarray(Math.max(0, bytes.length - 4096)))
      const version = /%PDF-(\d\.\d)/.exec(head)?.[1] || 'unknown'
      const encrypted = /\/Encrypt\b/.test(tail) || /\/Encrypt\b/.test(head)
      const doc = await openPdf(L, file)
      const pages = doc.getPages()
      const sizes = new Map<string, number>()
      for (const p of pages) {
        const { width, height } = p.getSize()
        const [w, h] = rotationOf(p) % 180 ? [height, width] : [width, height]
        const named = Object.entries(SHEETS).find(([, [a, b]]) => (Math.abs(a - w) < 2 && Math.abs(b - h) < 2) || (Math.abs(a - h) < 2 && Math.abs(b - w) < 2))?.[0]
        const label = `${(w / MM).toFixed(0)} × ${(h / MM).toFixed(0)} mm${named ? ` (${named}${w > h ? ', landscape' : ''})` : ''}`
        sizes.set(label, (sizes.get(label) || 0) + 1)
      }
      const fonts = new Set<string>()
      let images = 0
      const { PDFName, PDFDict } = L
      for (const [, obj] of doc.context.enumerateIndirectObjects()) {
        const inner = (obj as unknown as { dict?: unknown }).dict
        const dict: PDFDictT | null = obj instanceof PDFDict ? obj : inner instanceof PDFDict ? inner : null
        if (!dict) continue
        const type = dict.get(PDFName.of('Type'))?.toString()
        const sub = dict.get(PDFName.of('Subtype'))?.toString()
        if (type === '/Font' || (sub && ['/Type1', '/TrueType', '/Type0', '/Type3'].includes(sub))) {
          const base = dict.get(PDFName.of('BaseFont'))?.toString()
          if (base) fonts.add(base.replace(/^\//, '').replace(/^[A-Z]{6}\+/, ''))
        }
        if (sub === '/Image') images++
      }
      const form = doc.getForm().getFields().length
      const meta = (v: string | undefined) => (v && v.trim() ? v : 'not set')
      const kb = file.size / 1024
      return {
        type: 'rows',
        headline: `${pages.length} page${pages.length === 1 ? '' : 's'}`,
        rows: [
          ['File size', kb > 1024 ? `${(kb / 1024).toFixed(2)} MB` : `${kb.toFixed(1)} KB`],
          ['PDF version', version],
          ['Page sizes', [...sizes].map(([k, n]) => `${k}${sizes.size > 1 ? ` × ${n}` : ''}`).join('; ')],
          ['Password or restrictions', encrypted ? 'Yes, the file is encrypted' : 'No'],
          ['Form fields', form ? String(form) : 'None'],
          ['Images', String(images)],
          ['Fonts', fonts.size ? [...fonts].sort().join(', ') : 'None found (it may be a scan)'],
          ['Title', meta(doc.getTitle())],
          ['Author', meta(doc.getAuthor())],
          ['Created with', meta(doc.getCreator())],
          ['Produced by', meta(doc.getProducer())],
          ['Created', doc.getCreationDate()?.toLocaleString() || 'not set'],
          ['Last changed', doc.getModificationDate()?.toLocaleString() || 'not set'],
        ],
      }
    },
  },
  {
    slug: 'pdf-page-counter',
    input: { kind: 'files', accept: '.pdf', multiple: true, label: 'Drop any number of PDFs' },
    action: 'Count the pages',
    run: async ({ files }) => {
      if (!files.length) throw new KitError('Add at least one PDF.')
      const L = await lib()
      const body: string[][] = []
      let total = 0
      for (const f of files) {
        try {
          const d = await L.PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true, updateMetadata: false })
          const n = d.getPageCount()
          total += n
          body.push([f.name, String(n), String(Math.ceil(n / 2)), `${(f.size / 1024).toFixed(0)} KB`])
        } catch {
          body.push([f.name, 'could not read', '', `${(f.size / 1024).toFixed(0)} KB`])
        }
      }
      const sheets = body.reduce((a, r) => a + (Number(r[2]) || 0), 0)
      body.push(['Total', String(total), String(sheets), ''])
      return { type: 'table', head: ['File', 'Pages', 'Sheets, double-sided', 'Size'], body, filename: 'page-count.csv' }
    },
  },
  {
    slug: 'pdf-word-counter',
    input: { kind: 'files', accept: '.pdf' },
    action: 'Count the words',
    run: async ({ files }) => {
      const file = one(files)
      const { extractText } = await import('../../../lib/pdfjs')
      const text = (await extractText(await file.arrayBuffer())).replace(/^--- Page \d+ ---$/gm, '')
      const { countText, duration } = await import('./text')
      const c = countText(text)
      if (!c.words) throw new KitError('No text was found. The PDF is probably a scan: run OCR PDF first, then count the result.')
      return {
        type: 'rows',
        headline: `${c.words.toLocaleString('en-US')} words`,
        rows: [
          ['Characters', c.chars.toLocaleString('en-US')],
          ['Characters without spaces', c.charsNoSpaces.toLocaleString('en-US')],
          ['Sentences', c.sentences.toLocaleString('en-US')],
          ['Reading time', duration(c.words / 238)],
        ],
        note: 'Counted from the text layer. Headers, footers and page numbers count too.',
      }
    },
  },
  {
    slug: 'extract-images-from-pdf',
    input: { kind: 'files', accept: '.pdf' },
    action: 'Extract the images',
    fields: [{ key: 'min', label: 'Skip images smaller than', type: 'number', default: 32, min: 0, max: 2000, suffix: 'px' }],
    run: async ({ files, opts }) => {
      const L = await lib()
      const file = one(files)
      const doc = await openPdf(L, file)
      const { PDFName, PDFRawStream, PDFArray } = L
      const min = Math.max(0, num(opts, 'min'))
      const outs: Output[] = []
      let skipped = 0
      let k = 0
      for (const [, obj] of doc.context.enumerateIndirectObjects()) {
        if (!(obj instanceof PDFRawStream)) continue
        const d = obj.dict
        if (d.get(PDFName.of('Subtype'))?.toString() !== '/Image') continue
        const w = (d.get(PDFName.of('Width')) as PDFNumberT | undefined)?.asNumber?.() || 0
        const h = (d.get(PDFName.of('Height')) as PDFNumberT | undefined)?.asNumber?.() || 0
        if (w < min || h < min) continue
        const filterObj = d.get(PDFName.of('Filter'))
        const filter = filterObj instanceof PDFArray ? (filterObj.size() === 1 ? filterObj.get(0).toString() : 'multi') : filterObj?.toString()
        const base = `${stripExt(file.name)}-image-${String(++k).padStart(3, '0')}`
        if (filter === '/DCTDecode') {
          outs.push({ name: `${base}.jpg`, blob: new Blob([obj.contents as BlobPart], { type: 'image/jpeg' }) })
          continue
        }
        if (filter === '/JPXDecode') {
          outs.push({ name: `${base}.jp2`, blob: new Blob([obj.contents as BlobPart], { type: 'image/jp2' }) })
          continue
        }
        const bpc = (d.get(PDFName.of('BitsPerComponent')) as PDFNumberT | undefined)?.asNumber?.()
        const cs = d.get(PDFName.of('ColorSpace'))?.toString()
        const channels = cs === '/DeviceRGB' ? 3 : cs === '/DeviceGray' ? 1 : 0
        if (filter !== '/FlateDecode' || bpc !== 8 || !channels || d.get(PDFName.of('DecodeParms'))) {
          skipped++
          continue
        }
        try {
          const raw = new Uint8Array(await new Response(new Blob([obj.contents as BlobPart]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer())
          if (raw.length < w * h * channels) throw new Error('short')
          const rgba = new Uint8ClampedArray(w * h * 4)
          for (let p = 0; p < w * h; p++) {
            rgba[p * 4] = raw[p * channels]
            rgba[p * 4 + 1] = raw[p * channels + (channels === 3 ? 1 : 0)]
            rgba[p * 4 + 2] = raw[p * channels + (channels === 3 ? 2 : 0)]
            rgba[p * 4 + 3] = 255
          }
          const canvas = document.createElement('canvas')
          canvas.width = w
          canvas.height = h
          canvas.getContext('2d')!.putImageData(new ImageData(rgba, w, h), 0, 0)
          const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/png'))
          if (blob) outs.push({ name: `${base}.png`, blob })
          else skipped++
        } catch {
          skipped++
        }
      }
      if (!outs.length) throw new KitError(skipped ? `Found ${skipped} image${skipped === 1 ? '' : 's'} stored in a format this tool cannot unpack. PDF to JPG saves whole pages as pictures instead.` : 'No images were found in this PDF.')
      return { type: 'files', files: outs, preview: true, note: `${outs.length} image${outs.length === 1 ? '' : 's'} saved at their original resolution${skipped ? `; ${skipped} in less common formats were skipped` : ''}. Photos come out exactly as stored, with no quality lost.` }
    },
  },
  {
    slug: 'grayscale-pdf',
    input: { kind: 'files', accept: '.pdf' },
    action: 'Make it black and white',
    fields: [{ key: 'quality', label: 'Quality', type: 'select', default: '2', options: [['1.5', 'Standard (smaller file)'], ['2', 'High'], ['3', 'Print (largest file)']] }],
    run: async ({ files, opts }) => {
      const L = await lib()
      const file = one(files)
      const out = await L.PDFDocument.create()
      const { loadPdf } = await import('../../../lib/pdfjs')
      const pdf = await loadPdf(await file.arrayBuffer())
      const scale = Number(str(opts, 'quality')) || 2
      await renderPages(file, scale, async (canvas, i) => {
        const ctx = canvas.getContext('2d')!
        const img = ctx.getImageData(0, 0, canvas.width, canvas.height)
        const d = img.data
        for (let p = 0; p < d.length; p += 4) {
          const l = 0.2126 * d[p] + 0.7152 * d[p + 1] + 0.0722 * d[p + 2]
          d[p] = d[p + 1] = d[p + 2] = l
        }
        ctx.putImageData(img, 0, 0)
        const jpg = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.85))
        if (!jpg) throw new KitError('Your browser could not draw this page.')
        const vp = (await pdf.getPage(i + 1)).getViewport({ scale: 1 })
        const page = out.addPage([vp.width, vp.height])
        page.drawImage(await out.embedJpg(await jpg.arrayBuffer()), { x: 0, y: 0, width: vp.width, height: vp.height })
      })
      return save(out, `${stripExt(file.name)}-grayscale.pdf`, 'Pages are now grey pictures, which saves colour ink. The text can no longer be selected; run OCR PDF on the result if you need it searchable.')
    },
  },
  {
    slug: 'add-image-to-pdf',
    input: { kind: 'files', accept: '.pdf,image/png,image/jpeg', multiple: true, label: 'Drop the PDF and your logo or stamp (PNG or JPG)' },
    action: 'Stamp the image',
    fields: [
      { key: 'position', label: 'Position', type: 'select', default: 'top-right', options: [...positionOptions, ['center', 'Centre']] },
      { key: 'width', label: 'Width', type: 'number', default: 30, min: 3, max: 300, suffix: 'mm' },
      { key: 'opacity', label: 'Opacity', type: 'range', default: 100, min: 10, max: 100, step: 5, suffix: '%' },
      { key: 'margin', label: 'Distance from the edge', type: 'number', default: 10, min: 0, max: 100, suffix: 'mm' },
      pagesField(),
    ],
    run: async ({ files, opts }) => {
      const pdfFile = files.find((f) => /\.pdf$/i.test(f.name) || f.type === 'application/pdf')
      const imgFile = files.find((f) => /^image\/(png|jpeg)$/.test(f.type) || /\.(png|jpe?g)$/i.test(f.name))
      if (!pdfFile || !imgFile) throw new KitError('Add one PDF and one PNG or JPG image.')
      const L = await lib()
      const doc = await openPdf(L, pdfFile)
      const bytes = await imgFile.arrayBuffer()
      const img = /png$/i.test(imgFile.type) || /\.png$/i.test(imgFile.name) ? await doc.embedPng(bytes) : await doc.embedJpg(bytes)
      const { visualRect } = await import('../../pdf/engines')
      const w = num(opts, 'width') * MM
      const h = (w * img.height) / img.width
      const m = num(opts, 'margin') * MM
      const pos = str(opts, 'position')
      for (const i of pickPages(str(opts, 'pages'), doc.getPageCount())) {
        const page = doc.getPage(i)
        const { VW, VH } = visualRect(page, 0, 0, 1, 1)
        const vx = pos === 'center' || pos.endsWith('center') ? (VW - w) / 2 : pos.endsWith('right') ? VW - w - m : m
        const vy = pos === 'center' ? (VH - h) / 2 : pos.startsWith('top') ? m : VH - m - h
        const r = visualRect(page, vx / VW, vy / VH, w / VW, h / VH)
        page.drawImage(img, { x: r.x, y: r.y, width: w, height: h, rotate: r.rotate, opacity: num(opts, 'opacity') / 100 })
      }
      return save(doc, `${stripExt(pdfFile.name)}-stamped.pdf`)
    },
  },
]

// ---------------------------------------------------------------- a small Markdown renderer

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
function inline(s: string) {
  return esc(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/!\[([^\]]*)\]\((https?:[^)\s]+)\)/g, '<img alt="$1" src="$2">')
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+|\/[^)\s]*)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*([^*]+)\*\*|__([^_]+)__/g, (_, a, b) => `<strong>${a ?? b}</strong>`)
    .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>')
    .replace(/~~([^~]+)~~/g, '<del>$1</del>')
}

/** CommonMark-ish: headings, paragraphs, lists, quotes, code fences, tables, rules, inline marks. */
export function markdownToHtml(md: string): string {
  const lines = md.replace(/\r\n?/g, '\n').split('\n')
  const out: string[] = []
  let i = 0
  const isTable = (a: string, b?: string) => /^\s*\|.*\|\s*$/.test(a) && !!b && /^\s*\|?\s*:?-{3,}/.test(b)
  while (i < lines.length) {
    const line = lines[i]
    if (/^```/.test(line)) {
      const buf: string[] = []
      i++
      while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++])
      i++
      out.push(`<pre><code>${esc(buf.join('\n'))}</code></pre>`)
      continue
    }
    const h = /^(#{1,6})\s+(.*)$/.exec(line)
    if (h) {
      out.push(`<h${h[1].length}>${inline(h[2].replace(/\s+#+\s*$/, ''))}</h${h[1].length}>`)
      i++
      continue
    }
    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) {
      out.push('<hr>')
      i++
      continue
    }
    if (isTable(line, lines[i + 1])) {
      const cells = (r: string) => r.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim())
      const head = cells(line)
      i += 2
      const rows: string[][] = []
      while (i < lines.length && /^\s*\|/.test(lines[i])) rows.push(cells(lines[i++]))
      out.push(`<table><thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`)
      continue
    }
    if (/^\s*>/.test(line)) {
      const buf: string[] = []
      while (i < lines.length && /^\s*>/.test(lines[i])) buf.push(lines[i++].replace(/^\s*>\s?/, ''))
      out.push(`<blockquote>${markdownToHtml(buf.join('\n'))}</blockquote>`)
      continue
    }
    const li = /^\s*([-*+]|\d+[.)])\s+/
    if (li.test(line)) {
      const ordered = /^\s*\d/.test(line)
      const items: string[] = []
      while (i < lines.length && li.test(lines[i])) items.push(lines[i++].replace(li, '').replace(/^\[( |x)\]\s/i, (m) => (m.includes('x') || m.includes('X') ? '☑ ' : '☐ ')))
      out.push(`<${ordered ? 'ol' : 'ul'}>${items.map((t) => `<li>${inline(t)}</li>`).join('')}</${ordered ? 'ol' : 'ul'}>`)
      continue
    }
    if (!line.trim()) {
      i++
      continue
    }
    const buf: string[] = []
    while (i < lines.length && lines[i].trim() && !/^(#{1,6}\s|```|\s*>|\s*([-*+]|\d+[.)])\s)/.test(lines[i]) && !isTable(lines[i], lines[i + 1])) buf.push(lines[i++])
    out.push(`<p>${buf.map(inline).join('<br>')}</p>`)
  }
  return out.join('\n')
}
