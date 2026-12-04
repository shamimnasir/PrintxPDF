import { describe, expect, it } from 'vitest'
import {
  applyCase,
  barcodeSvg,
  bytesToBase64,
  C128_PATTERNS,
  C39_TABLE,
  code128Modules,
  code128Values,
  code39Modules,
  code39Text,
  contrastRatio,
  decodeBase64Input,
  detectBytes,
  ean13Digits,
  ean13Modules,
  extMatches,
  findEocd,
  formatBytes,
  gtinCheckDigit,
  hexDump,
  joinedName,
  layoutBarcode,
  makeBarcode,
  missingPart,
  naturalCompare,
  parseCentralDirectory,
  renameAll,
  SPECS,
  splitRanges,
  wrapLines,
  zipNamesFromBytes,
} from '../specs/files'
import { zipStore } from '../../../lib/zip'
import catalog from '../catalog/files'

const bytes = (...parts: (number[] | string)[]) => {
  const out: number[] = []
  for (const p of parts) out.push(...(typeof p === 'string' ? [...p].map((c) => c.charCodeAt(0)) : p))
  return new Uint8Array(out)
}
const padTo = (b: Uint8Array, n: number) => {
  const o = new Uint8Array(Math.max(n, b.length))
  o.set(b)
  return o
}
const enc = new TextEncoder()
const zipOf = async (names: string[]) => new Uint8Array(await zipStore(names.map((name) => ({ name, data: enc.encode('x') }))).arrayBuffer())

describe('files specs', () => {
  it('has a spec for every listed tool and a listing for every spec', () => {
    expect(SPECS.map((s) => s.slug).sort()).toEqual(catalog.map((t) => t.slug).sort())
    for (const t of catalog) expect(t.category).toBe('files')
  })

  it('detects common formats from magic bytes', () => {
    const cases: [Uint8Array, string][] = [
      [bytes('%PDF-1.7'), 'application/pdf'],
      [bytes([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), 'image/png'],
      [bytes([0xff, 0xd8, 0xff, 0xe0]), 'image/jpeg'],
      [bytes('GIF89a'), 'image/gif'],
      [bytes('RIFF', [0, 0, 0, 0], 'WEBPVP8 '), 'image/webp'],
      [bytes('RIFF', [0, 0, 0, 0], 'WAVEfmt '), 'audio/wav'],
      [bytes([0, 0, 0, 0x18], 'ftypheic', [0, 0, 0, 0], 'mif1heic'), 'image/heic'],
      [bytes([0, 0, 0, 0x1c], 'ftypavif', [0, 0, 0, 0], 'avifmif1miaf'), 'image/avif'],
      [bytes([0, 0, 0, 0x18], 'ftypmif1', [0, 0, 0, 0], 'mif1avif'), 'image/avif'],
      [bytes([0, 0, 0, 0x14], 'ftypqt  ', [0, 0, 0, 0], 'qt  '), 'video/quicktime'],
      [bytes([0, 0, 0, 0x18], 'ftypisom', [0, 0, 2, 0], 'isomiso2'), 'video/mp4'],
      [bytes([0, 0, 0, 0x18], 'ftypM4A ', [0, 0, 0, 0], 'M4A mp42'), 'audio/mp4'],
      [padTo(bytes('BM', [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [40, 0, 0, 0]), 30), 'image/bmp'],
      [bytes([0x49, 0x49, 0x2a, 0]), 'image/tiff'],
      [bytes([0, 0, 1, 0, 1, 0, 16, 16, 0, 0]), 'image/vnd.microsoft.icon'],
      [bytes('Rar!', [0x1a, 0x07, 0x01, 0]), 'application/vnd.rar'],
      [bytes([0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c]), 'application/x-7z-compressed'],
      [bytes([0x1f, 0x8b, 0x08]), 'application/gzip'],
      [(() => {
        const b = padTo(bytes('file.txt'), 512)
        b.set(bytes('ustar'), 257)
        return b
      })(), 'application/x-tar'],
      [bytes('ID3', [4, 0]), 'audio/mpeg'],
      [bytes([0xff, 0xfb, 0x90, 0x64]), 'audio/mpeg'],
      [bytes([0xff, 0xf1, 0x50, 0x80]), 'audio/aac'],
      [bytes('fLaC'), 'audio/flac'],
      [padTo(bytes('OggS'), 40).map((x, i) => (i >= 28 && i < 36 ? 'OpusHead'.charCodeAt(i - 28) : x)), 'audio/ogg'],
      [bytes('MThd', [0, 0, 0, 6]), 'audio/midi'],
      [bytes([0x1a, 0x45, 0xdf, 0xa3], [0x9f, 0x42, 0x82, 0x84], 'webm'), 'video/webm'],
      [bytes([0x1a, 0x45, 0xdf, 0xa3], [0x42, 0x82, 0x88], 'matroska'), 'video/x-matroska'],
      [bytes('wOF2'), 'font/woff2'],
      [bytes('wOFF'), 'font/woff'],
      [bytes('OTTO'), 'font/otf'],
      [padTo(bytes([0, 1, 0, 0, 0, 0x10]), 16), 'font/ttf'],
      [bytes([0x7f], 'ELF', [2, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0], [3, 0]), 'application/x-elf'],
      [bytes([0xcf, 0xfa, 0xed, 0xfe]), 'application/x-mach-binary'],
      [bytes([0xca, 0xfe, 0xba, 0xbe, 0, 0, 0, 0x34]), 'application/java-vm'],
      [bytes([0xca, 0xfe, 0xba, 0xbe, 0, 0, 0, 2]), 'application/x-mach-binary'],
      [bytes('SQLite format 3', [0]), 'application/vnd.sqlite3'],
      [bytes([0, 0x61, 0x73, 0x6d, 1, 0, 0, 0]), 'application/wasm'],
      [bytes([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]), 'application/x-ole-storage'],
      [bytes('8BPS'), 'image/vnd.adobe.photoshop'],
      [bytes('<svg xmlns="http://www.w3.org/2000/svg"></svg>'), 'image/svg+xml'],
      [bytes('<?xml version="1.0"?>\n<svg></svg>'), 'image/svg+xml'],
      [bytes('<!DOCTYPE html><html></html>'), 'text/html'],
      [bytes('{\\rtf1\\ansi}'), 'application/rtf'],
      [bytes([0xef, 0xbb, 0xbf], 'hi'), 'text/plain; charset=utf-8'],
      [bytes([0xff, 0xfe, 0x68, 0]), 'text/plain; charset=utf-16le'],
    ]
    for (const [b, mime] of cases) expect(detectBytes(b, [], true)?.mime, mime).toBe(mime)
  })

  it('tells EXE from DLL by the PE header', () => {
    const pe = (characteristics: number) => {
      const b = new Uint8Array(0x100)
      b.set(bytes('MZ'), 0)
      b[0x3c] = 0x80
      b.set(bytes('PE', [0, 0]), 0x80)
      b[0x80 + 22] = characteristics & 0xff
      b[0x80 + 23] = characteristics >> 8
      b[0x80 + 24] = 0x0b
      b[0x80 + 25] = 0x02
      return b
    }
    expect(detectBytes(pe(0x0022))!.label).toBe('Windows program (EXE, 64-bit)')
    expect(detectBytes(pe(0x2022))!.label).toMatch(/^Windows library \(DLL/)
  })

  it('tells text, JSON and binary apart', () => {
    expect(detectBytes(enc.encode('{"a": 1}'), [], true)!.mime).toBe('application/json')
    expect(detectBytes(enc.encode('hello\nworld'), [], true)!.label).toBe('Plain text (ASCII)')
    expect(detectBytes(enc.encode('café'), [], true)!.label).toBe('Plain text (UTF-8)')
    expect(detectBytes(bytes([1, 2, 3, 0, 200]), [], true)).toBeNull()
    expect(detectBytes(new Uint8Array())).toBeNull()
  })

  it('reads ZIP directories to tell Office, EPUB and APK files apart', async () => {
    const docx = await zipOf(['[Content_Types].xml', '_rels/.rels', 'word/document.xml'])
    expect(zipNamesFromBytes(docx)).toEqual(['[Content_Types].xml', '_rels/.rels', 'word/document.xml'])
    expect(detectBytes(docx, zipNamesFromBytes(docx))!.label).toBe('Word document (DOCX)')
    const xlsx = await zipOf(['[Content_Types].xml', 'xl/workbook.xml'])
    expect(detectBytes(xlsx, zipNamesFromBytes(xlsx))!.label).toBe('Excel workbook (XLSX)')
    const pptx = await zipOf(['[Content_Types].xml', 'ppt/presentation.xml'])
    expect(detectBytes(pptx, zipNamesFromBytes(pptx))!.exts).toContain('pptx')
    const apk = await zipOf(['AndroidManifest.xml', 'classes.dex', 'META-INF/MANIFEST.MF'])
    expect(detectBytes(apk, zipNamesFromBytes(apk))!.mime).toBe('application/vnd.android.package-archive')
    const jar = await zipOf(['META-INF/MANIFEST.MF', 'a/B.class'])
    expect(detectBytes(jar, zipNamesFromBytes(jar))!.mime).toBe('application/java-archive')
    const plain = await zipOf(['notes.txt'])
    expect(detectBytes(plain, zipNamesFromBytes(plain))!.mime).toBe('application/zip')
    // EPUB: the first entry is an uncompressed "mimetype" file
    const epub = new Uint8Array(await zipStore([{ name: 'mimetype', data: enc.encode('application/epub+zip') }, { name: 'META-INF/container.xml', data: enc.encode('<x/>') }]).arrayBuffer())
    expect(detectBytes(epub, [])!.mime).toBe('application/epub+zip')
    const ods = new Uint8Array(await zipStore([{ name: 'mimetype', data: enc.encode('application/vnd.oasis.opendocument.spreadsheet') }]).arrayBuffer())
    expect(detectBytes(ods, [])!.exts).toEqual(['ods'])
    expect(findEocd(docx)!.entries).toBe(3)
    const e = findEocd(docx)!
    expect(parseCentralDirectory(docx.subarray(e.offset, e.offset + e.size))).toHaveLength(3)
  })

  it('compares the extension with the detected type', () => {
    const png = detectBytes(bytes([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
    expect(extMatches('photo.PNG', png)).toBe('Yes')
    expect(extMatches('photo.jpg', png)).toBe('No')
    expect(extMatches('x.bin', null)).toBe('Unknown')
    expect(extMatches('notes.md', detectBytes(enc.encode('# hi'), [], true))).toBe('Yes')
    expect(extMatches('README', detectBytes(enc.encode('# hi'), [], true))).toBe('Yes')
  })

  it('formats sizes and hex dumps', () => {
    expect(formatBytes(512)).toBe('512 B')
    expect(formatBytes(1536)).toBe('1.50 KB')
    expect(formatBytes(5 * 1024 * 1024)).toBe('5.00 MB')
    expect(hexDump(enc.encode('Hello, hex viewer!'), 16)).toBe(
      '00000010  48 65 6c 6c 6f 2c 20 68  65 78 20 76 69 65 77 65  |Hello, hex viewe|\n00000020  72 21                                             |r!|',
    )
  })

  it('encodes and decodes Base64', () => {
    const b = enc.encode('any carnal pleas')
    expect(bytesToBase64(b)).toBe('YW55IGNhcm5hbCBwbGVhcw==')
    expect(bytesToBase64(new Uint8Array(100000)).length).toBe(133336)
    expect(wrapLines('abcdef', 4)).toBe('abcd\nef')
    expect([...decodeBase64Input('YW55IGNhcm5hbCBwbGVhcw').bytes]).toEqual([...b])
    expect(decodeBase64Input('data:text/plain;base64,aGk=').mime).toBe('text/plain')
    expect(new TextDecoder().decode(decodeBase64Input('data:,hello%20world').bytes)).toBe('hello world')
    expect([...decodeBase64Input('-_8').bytes]).toEqual([0xfb, 0xff])
    expect(() => decodeBase64Input('abc!')).toThrow(/position 4/)
    expect(() => decodeBase64Input('abcde')).toThrow(/too long or too short/)
    expect(() => decodeBase64Input('ab=c')).toThrow(/Padding/)
  })

  it('renames files from a pattern', () => {
    const files = [
      { name: 'IMG_0001.JPG', lastModified: Date.UTC(2024, 4, 3, 12) },
      { name: 'IMG_0002.JPG', lastModified: Date.UTC(2024, 4, 3, 12) },
      { name: 'notes', lastModified: 0 },
    ]
    const base = { pattern: 'trip-{n:3}', find: '', replace: '', regex: false, matchCase: false, caseMode: 'keep', extCase: 'lower', start: 1, step: 1 }
    expect(renameAll(files, base)).toEqual(['trip-001.jpg', 'trip-002.jpg', 'trip-003'])
    expect(renameAll(files, { ...base, pattern: '{name}', find: 'img_', replace: 'Paris ' })).toEqual(['Paris 0001.jpg', 'Paris 0002.jpg', 'notes'])
    expect(renameAll(files, { ...base, pattern: '{date} {name}', caseMode: 'kebab', extCase: 'keep' }).slice(0, 2)).toEqual(['2024-05-03-img-0001.JPG', '2024-05-03-img-0002.JPG'])
    expect(renameAll(files, { ...base, pattern: 'same' })).toEqual(['same.jpg', 'same (2).jpg', 'same'])
    expect(renameAll([{ name: 'a:b?.txt', lastModified: 0 }], { ...base, pattern: '{name}' })).toEqual(['a_b_.txt'])
    expect(renameAll(files, { ...base, pattern: '{name}', find: '\\d+', replace: '#', regex: true }).slice(0, 1)).toEqual(['IMG_#.jpg'])
    expect(() => renameAll(files, { ...base, pattern: '{nmae}' })).toThrow(/not a token/)
    expect(() => renameAll(files, { ...base, find: '(', regex: true })).toThrow(/regular expression/)
    expect(applyCase('hello wide_world', 'title')).toBe('Hello Wide_World')
    expect(applyCase('Crème Brûlée!', 'snake')).toBe('creme_brulee')
  })

  it('splits and joins', () => {
    expect(splitRanges(25, 10)).toEqual([
      [0, 10],
      [10, 20],
      [20, 25],
    ])
    expect(splitRanges(0, 10)).toEqual([[0, 0]])
    expect(['f.010', 'f.002', 'f.001'].sort(naturalCompare)).toEqual(['f.001', 'f.002', 'f.010'])
    expect(['part10', 'part2'].sort(naturalCompare)).toEqual(['part2', 'part10'])
    expect(missingPart(['a.001', 'a.002', 'a.004'])).toEqual({ after: 2, width: 3 })
    expect(missingPart(['a.001', 'a.002'])).toBeNull()
    expect(joinedName('movie.mkv.001')).toBe('movie.mkv')
    expect(joinedName('backup.part1')).toBe('backup')
  })

  it('has well-formed Code 128 and Code 39 tables', () => {
    expect(C128_PATTERNS).toHaveLength(107)
    for (let i = 0; i < 106; i++) expect([...C128_PATTERNS[i]].reduce((a, c) => a + Number(c), 0), `symbol ${i}`).toBe(11)
    expect(new Set(C128_PATTERNS).size).toBe(107)
    const c39 = Object.entries(C39_TABLE)
    expect(c39).toHaveLength(44)
    expect(new Set(c39.map(([, p]) => p)).size).toBe(44)
    for (const [c, p] of c39) {
      expect(p.split('w').length - 1, c).toBe(3)
      const wideBars = [...p].filter((x, i) => x === 'w' && i % 2 === 0).length
      expect(wideBars, c).toBe('$/+%'.includes(c) ? 0 : 2)
    }
  })

  it('encodes Code 128 with the shortest mix of code sets B and C', () => {
    expect(code128Values('1234567890')).toEqual([105, 12, 34, 56, 78, 90, 85])
    expect(code128Values('PJJ123C')).toEqual([104, 48, 42, 42, 17, 18, 19, 35, 55])
    expect(code128Values('AB12345678').slice(0, 8)).toEqual([104, 33, 34, 99, 12, 34, 56, 78])
    expect(code128Values('12345')).toEqual([104, 17, 99, 23, 45, 53])
    const m = code128Modules('Hi')
    expect(m.startsWith('11010010000')).toBe(true)
    expect(m.endsWith('1100011101011')).toBe(true)
    expect(m).toHaveLength(11 * 4 + 13)
    expect(code128Modules('00').startsWith('11010011100')).toBe(true)
    expect(() => code128Values('é')).toThrow(/cannot be encoded/)
  })

  it('works out and checks EAN-13 and UPC-A check digits', () => {
    expect(gtinCheckDigit('400638133393')).toBe(1)
    expect(gtinCheckDigit('590123412345')).toBe(7)
    expect(gtinCheckDigit('03600029145')).toBe(2)
    expect(ean13Digits('590123412345', 'ean13')).toMatchObject({ digits: '5901234123457', added: true })
    expect(ean13Digits('036000291452', 'upca')).toMatchObject({ digits: '0036000291452', shown: '036000291452', added: false })
    expect(() => ean13Digits('5901234123450', 'ean13')).toThrow(/should be 7/)
    expect(() => ean13Digits('12ab', 'ean13')).toThrow(/12 digits/)
    const m = ean13Modules('5901234123457')
    expect(m).toHaveLength(95)
    expect(m.slice(0, 3)).toBe('101')
    expect(m.slice(45, 50)).toBe('01010')
    // first digit 5 sets the parity LGGLLG; digit 9 in L is 0001011, digit 0 in G is 0100111
    expect(m.slice(3, 10)).toBe('0001011')
    expect(m.slice(10, 17)).toBe('0100111')
    // the right half starts with digit 1, which in R is 1100110
    expect(m.slice(50, 57)).toBe('1100110')
  })

  it('encodes Code 39 with an optional mod 43 check', () => {
    expect(code39Text('code-39', false)).toBe('CODE-39')
    expect(code39Text('CODE 39', true)).toBe('CODE 39R')
    expect(() => code39Text('a_b', false)).toThrow(/cannot be encoded/)
    const m = code39Modules('A', 3)
    // *A* is three characters of 15 modules each, with a one-module gap between them
    expect(m).toHaveLength(15 * 3 + 2)
    expect(m.startsWith('1000101110111010')).toBe(true)
  })

  it('lays out barcodes as SVG', () => {
    const bc = makeBarcode('ean13', '590123412345')
    expect(bc.note).toBe('Check digit 7 was added.')
    const l = layoutBarcode(bc, 2, 60, true)
    expect(l.width).toBe((95 + 22) * 2)
    expect(l.texts.map((t) => t.s)).toEqual(['5', '901234', '123457'])
    const tall = l.rects.filter((r) => r.h > 60)
    expect(tall).toHaveLength(6)
    const svg = barcodeSvg(l, '#000000', '#ffffff')
    expect(svg).toMatch(/^<svg xmlns="http:\/\/www.w3.org\/2000\/svg" width="234"/)
    expect(svg).toContain('>123457</text>')
    const upc = makeBarcode('upca', '03600029145')
    expect(upc.texts.map((t) => t.s)).toEqual(['0', '36000', '29145', '2'])
    const c = makeBarcode('code128', 'a<b')
    expect(barcodeSvg(layoutBarcode(c, 1, 40, true), '#000', '#fff')).toContain('a&lt;b')
    expect(layoutBarcode(c, 1, 40, false).texts).toHaveLength(0)
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 0)
    expect(contrastRatio('#777777', '#888888')!).toBeLessThan(2)
  })
})
