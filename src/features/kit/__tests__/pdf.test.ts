import { describe, expect, it } from 'vitest'
import { PDFDocument, degrees } from 'pdf-lib'
import { batesLabel, bookletOrder, fillTemplate, fitBox, inkCoverage, interleaveOrder, markdownToHtml, nUpGrid, pickPages, SPECS, winAnsiSafe, wrapLine } from '../specs/pdf'
import catalog from '../catalog/pdf'

const pdfFile = async (pages: [number, number][], rotate: number[] = []) => {
  const d = await PDFDocument.create()
  pages.forEach((s, i) => {
    const p = d.addPage(s)
    if (rotate[i]) p.setRotation(degrees(rotate[i]))
  })
  const bytes = await d.save()
  return new File([bytes as BlobPart], 'in.pdf', { type: 'application/pdf' })
}
const run = (slug: string, files: File[], opts: Record<string, string | number | boolean> = {}) => {
  const spec = SPECS.find((s) => s.slug === slug)!
  const defaults = Object.fromEntries((spec.fields || []).map((f) => [f.key, f.default]))
  return spec.run({ text: '', text2: '', files, opts: { ...defaults, ...opts } })
}
const outDoc = async (o: Awaited<ReturnType<typeof run>>, k = 0) => {
  if (o.type !== 'files') throw new Error(`expected files, got ${o.type}`)
  return PDFDocument.load(await o.files[k].blob.arrayBuffer())
}

describe('pdf kit', () => {
  it('lists exactly the tools it implements', () => {
    expect(SPECS.map((s) => s.slug).sort()).toEqual(catalog.map((t) => t.slug).sort())
  })

  it('lays out n-up grids for the sheet direction', () => {
    expect(nUpGrid(2, true)).toEqual([2, 1])
    expect(nUpGrid(4, false)).toEqual([2, 2])
    expect(nUpGrid(6, false)).toEqual([2, 3])
    expect(nUpGrid(6, true)).toEqual([3, 2])
  })

  it('fits a page into a cell keeping proportions', () => {
    const f = fitBox(100, 200, 100, 100)
    expect(f.scale).toBe(0.5)
    expect(f.dx).toBe(25)
    expect(f.dy).toBe(0)
  })

  it('imposes booklets in saddle-stitch order, padding with blanks', () => {
    expect(bookletOrder(4)).toEqual([
      [3, 0],
      [1, 2],
    ])
    expect(bookletOrder(8)).toEqual([
      [7, 0],
      [1, 6],
      [5, 2],
      [3, 4],
    ])
    expect(bookletOrder(6)).toEqual([
      [-1, 0],
      [1, -1],
      [5, 2],
      [3, 4],
    ])
  })

  it('interleaves fronts and reversed backs', () => {
    expect(interleaveOrder(3, 3, true)).toEqual([
      [0, 0],
      [1, 2],
      [0, 1],
      [1, 1],
      [0, 2],
      [1, 0],
    ])
    expect(interleaveOrder(2, 1, false)).toEqual([
      [0, 0],
      [1, 0],
      [0, 1],
    ])
  })

  it('formats Bates labels and header templates', () => {
    expect(batesLabel('ABC', 7, 6, '')).toBe('ABC000007')
    expect(batesLabel('', 1234567, 3, '-X')).toBe('1234567-X')
    expect(fillTemplate('Page {page} of {TOTAL} · {file}', { page: 2, total: 9, date: 'x', file: 'report' })).toBe('Page 2 of 9 · report')
  })

  it('parses page lists and rejects nonsense', () => {
    expect(pickPages('', 3)).toEqual([0, 1, 2])
    expect(pickPages('1, 3-', 4)).toEqual([0, 2, 3])
    expect(() => pickPages('abc', 4)).toThrow(/not a page/)
    expect(() => pickPages('9', 4)).toThrow(/not in this file/)
  })

  it('measures ink and keeps text inside the built-in fonts', () => {
    const white = new Uint8ClampedArray([255, 255, 255, 255, 255, 255, 255, 255])
    const half = new Uint8ClampedArray([0, 0, 0, 255, 255, 255, 255, 255])
    expect(inkCoverage(white)).toBe(0)
    expect(inkCoverage(half)).toBe(0.5)
    expect(winAnsiSafe('café “quoted” 漢字 €')).toBe('café "quoted" ?? €')
  })

  it('wraps words and breaks words that are too long', () => {
    const w = (s: string) => s.length
    expect(wrapLine('the quick brown fox', 10, w)).toEqual(['the quick', 'brown fox'])
    expect(wrapLine('abcdefghijkl', 5, w)).toEqual(['abcde', 'fghij', 'kl'])
    expect(wrapLine('', 5, w)).toEqual([''])
  })

  it('renders Markdown blocks and escapes HTML', () => {
    const html = markdownToHtml('# Hi\n\n- a\n- **b**\n\n| x | y |\n| --- | --- |\n| 1 | 2 |\n\n<script>x</script>')
    expect(html).toContain('<h1>Hi</h1>')
    expect(html).toContain('<li><strong>b</strong></li>')
    expect(html).toContain('<td>1</td>')
    expect(html).not.toContain('<script>')
  })

  it('puts four pages on one sheet', async () => {
    const out = await run('n-up-pdf', [await pdfFile([[595, 842], [595, 842], [595, 842], [595, 842], [595, 842]])], { n: '4' })
    const d = await outDoc(out)
    expect(d.getPageCount()).toBe(2)
  })

  it('builds a booklet of landscape sheets', async () => {
    const d = await outDoc(await run('pdf-booklet', [await pdfFile(Array(5).fill([595, 842]))]))
    expect(d.getPageCount()).toBe(4)
    const { width, height } = d.getPage(0).getSize()
    expect(width).toBeGreaterThan(height)
  })

  it('reverses, splits odd and even, and interleaves', async () => {
    const three = await pdfFile([[100, 100], [200, 200], [300, 300]])
    const rev = await outDoc(await run('reverse-pdf', [three]))
    expect(rev.getPage(0).getSize().width).toBe(300)
    const both = await run('odd-even-pages', [three], { which: 'both' })
    expect(both.type === 'files' && both.files.map((f) => f.name)).toEqual(['in-odd.pdf', 'in-even.pdf'])
    const inter = await outDoc(await run('interleave-pdf', [three, await pdfFile([[400, 400], [500, 500], [600, 600]])], { reverse: true }))
    expect(inter.getPages().map((p) => p.getSize().width)).toEqual([100, 600, 200, 500, 300, 400])
  })

  it('pads to an even page count and inserts after each page', async () => {
    const pad = await outDoc(await run('insert-blank-pages', [await pdfFile([[100, 100], [100, 100], [100, 100]])], { mode: 'even' }))
    expect(pad.getPageCount()).toBe(4)
    const each = await outDoc(await run('insert-blank-pages', [await pdfFile([[100, 100], [100, 100]])], { mode: 'after-each', count: 2 }))
    expect(each.getPageCount()).toBe(6)
  })

  it('resizes to A4 portrait and landscape, honouring rotation', async () => {
    const d = await outDoc(await run('resize-pdf', [await pdfFile([[612, 792], [612, 792]], [0, 90])], { size: 'A4' }))
    expect(d.getPage(0).getSize()).toEqual({ width: 595.28, height: 841.89 })
    expect(d.getPage(1).getSize()).toEqual({ width: 841.89, height: 595.28 })
  })

  it('keeps the page size when adding margins, scaling the content to fit', async () => {
    const d = await outDoc(await run('add-margins-pdf', [await pdfFile([[100, 100]])], { top: 10, right: 10, bottom: 10, left: 10 }))
    expect(Math.round(d.getPage(0).getSize().width)).toBe(100)
    expect(Math.round(d.getPage(0).getSize().height)).toBe(100)
  })

  it('warns when header or footer text uses characters the standard font cannot draw', async () => {
    const file = await pdfFile([[200, 200]])
    const res = await run('pdf-header-footer', [file], { header: 'Résumé 東京', footer: '' })
    expect(res.type === 'files' && res.files[0].note).toMatch(/replaced with "\?"/)
  })

  it('writes text to a PDF across pages', async () => {
    const spec = SPECS.find((s) => s.slug === 'text-to-pdf')!
    const opts = Object.fromEntries((spec.fields || []).map((f) => [f.key, f.default]))
    const out = await spec.run({ text: Array(200).fill('A line of text').join('\n'), text2: '', files: [], opts })
    const d = await outDoc(out)
    expect(d.getPageCount()).toBeGreaterThan(1)
  })

  it('adds headers, Bates numbers and reads document info', async () => {
    const file = await pdfFile([[595, 842], [595, 842]])
    expect((await outDoc(await run('pdf-header-footer', [file], { header: 'Report' }))).getPageCount()).toBe(2)
    const bates = await run('bates-numbering', [file, file], { prefix: 'X', start: 1, digits: 3 })
    expect(bates.type === 'files' && bates.files.map((f) => f.note)).toEqual(['X001 to X002', 'X003 to X004'])
    const info = await run('pdf-info', [file])
    expect(info.type === 'rows' && info.headline).toBe('2 pages')
    const count = await run('pdf-page-counter', [file, file])
    expect(count.type === 'table' && count.body.at(-1)).toEqual(['Total', '4', '2', ''])
  })

  it('refuses the wrong input plainly', async () => {
    await expect(run('interleave-pdf', [await pdfFile([[100, 100]])])).rejects.toThrow(/exactly two/)
    await expect(run('reverse-pdf', [new File(['not a pdf'], 'x.pdf')])).rejects.toThrow(/could not be read/)
  })
})
