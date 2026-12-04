import { zipBlobs } from '../../../lib/zip'
import { bool, KitError, num, str, type KitOutput, type KitSpec } from '../types'

// File tools. Everything reads the file in this tab: type detection looks at the first bytes
// (and, for ZIP-based formats, the archive's table of contents), never at the extension alone.

// ---------------------------------------------------------------- bytes

const HEAD = 65536

const ascii = (b: Uint8Array, off: number, len: number) => {
  let s = ''
  for (let i = off; i < Math.min(b.length, off + len); i++) s += String.fromCharCode(b[i])
  return s
}
/** True when the bytes at `off` equal `sig` (numbers, or a string of single-byte characters). */
const at = (b: Uint8Array, off: number, sig: number[] | string) => {
  const arr = typeof sig === 'string' ? [...sig].map((c) => c.charCodeAt(0)) : sig
  if (off + arr.length > b.length) return false
  for (let i = 0; i < arr.length; i++) if (b[off + i] !== arr[i]) return false
  return true
}
const u16le = (b: Uint8Array, o: number) => b[o] | (b[o + 1] << 8)
const u32le = (b: Uint8Array, o: number) => (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0
const u32be = (b: Uint8Array, o: number) => ((b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]) >>> 0

export function formatBytes(n: number) {
  if (n < 1024) return `${n} B`
  const units = ['KB', 'MB', 'GB', 'TB']
  let v = n
  let u = -1
  do {
    v /= 1024
    u++
  } while (v >= 1024 && u < units.length - 1)
  return `${v.toFixed(v < 10 ? 2 : 1)} ${units[u]}`
}

export function toHex(b: Uint8Array, sep = ' ') {
  return [...b].map((x) => x.toString(16).padStart(2, '0')).join(sep)
}

/** The classic offset | hex | ASCII dump, 16 bytes a line, like hexdump -C. */
export function hexDump(b: Uint8Array, start = 0, width = 16) {
  const lines: string[] = []
  for (let i = 0; i < b.length; i += width) {
    const row = b.subarray(i, i + width)
    let hex = ''
    for (let k = 0; k < width; k++) {
      hex += k < row.length ? row[k].toString(16).padStart(2, '0') + ' ' : '   '
      if (k === width / 2 - 1) hex += ' '
    }
    let txt = ''
    for (const x of row) txt += x >= 0x20 && x < 0x7f ? String.fromCharCode(x) : '.'
    lines.push(`${(start + i).toString(16).padStart(8, '0')}  ${hex} |${txt}|`)
  }
  return lines.join('\n')
}

// ---------------------------------------------------------------- ZIP table of contents

/** Finds the end-of-central-directory record, scanning back from the end. */
export function findEocd(tail: Uint8Array) {
  for (let i = tail.length - 22; i >= 0 && i >= tail.length - 65557; i--) {
    if (tail[i] === 0x50 && tail[i + 1] === 0x4b && tail[i + 2] === 0x05 && tail[i + 3] === 0x06) {
      return { index: i, entries: u16le(tail, i + 10), size: u32le(tail, i + 12), offset: u32le(tail, i + 16) }
    }
  }
  return null
}

/** Entry names from a ZIP central directory. */
export function parseCentralDirectory(cd: Uint8Array, limit = 5000) {
  const dec = new TextDecoder()
  const names: string[] = []
  let p = 0
  while (p + 46 <= cd.length && names.length < limit && u32le(cd, p) === 0x02014b50) {
    const n = u16le(cd, p + 28)
    const extra = u16le(cd, p + 30)
    const comment = u16le(cd, p + 32)
    names.push(dec.decode(cd.subarray(p + 46, p + 46 + n)))
    p += 46 + n + extra + comment
  }
  return names
}

/** Entry names read from local headers at the start of a ZIP (fallback when there is no directory). */
export function localZipNames(b: Uint8Array, limit = 200) {
  const dec = new TextDecoder()
  const names: string[] = []
  let p = 0
  while (p + 30 <= b.length && names.length < limit && u32le(b, p) === 0x04034b50) {
    const flags = u16le(b, p + 6)
    const size = u32le(b, p + 18)
    const n = u16le(b, p + 26)
    const extra = u16le(b, p + 28)
    names.push(dec.decode(b.subarray(p + 30, p + 30 + n)))
    if (flags & 8) break // size is only known after the data; stop walking
    p += 30 + n + extra + size
  }
  return names
}

/** Entry names of a whole ZIP held in memory. */
export function zipNamesFromBytes(b: Uint8Array) {
  const e = findEocd(b.subarray(Math.max(0, b.length - 65557)))
  if (e && e.offset + e.size <= b.length) {
    const names = parseCentralDirectory(b.subarray(e.offset, e.offset + e.size))
    if (names.length) return names
  }
  return localZipNames(b)
}

/** Entry names of a ZIP file, reading only its end and its directory. */
export async function zipNamesFromBlob(f: Blob) {
  const tailStart = Math.max(0, f.size - 65557)
  const tail = new Uint8Array(await f.slice(tailStart).arrayBuffer())
  const e = findEocd(tail)
  if (e && e.size <= 8 * 1024 * 1024 && e.offset + e.size <= f.size) {
    const cd = new Uint8Array(await f.slice(e.offset, e.offset + e.size).arrayBuffer())
    const names = parseCentralDirectory(cd)
    if (names.length) return names
  }
  return localZipNames(new Uint8Array(await f.slice(0, HEAD).arrayBuffer()))
}

// ---------------------------------------------------------------- type detection

export type Detected = { label: string; mime: string; exts: string[]; text?: boolean }
const d = (label: string, mime: string, exts: string[], text = false): Detected => ({ label, mime, exts, text })

/** Extensions that are fine for any plain text file. */
export const TEXT_EXTS = new Set(
  'txt text csv tsv md markdown json jsonl ndjson xml html htm xhtml css scss less js mjs cjs ts tsx jsx vue svelte yaml yml toml ini cfg conf config env log sql py rb php pl sh bash zsh bat cmd ps1 c h cc cpp hpp cs java kt kts go rs swift dart lua r m scala clj ex exs erl hs tex bib srt vtt sub ass ics vcf rtf svg gitignore editorconfig properties gradle lock diff patch rst adoc org nfo readme license'.split(' '),
)

const ZIP_EXTS = ['zip', 'zipx', 'kmz', 'xpi', 'whl', 'nupkg', 'cbz', '3mf', 'ipa', 'aar', 'vsix', 'sketch', 'xps', 'oxps', 'appx', 'msix', 'usdz', 'pptm', 'docm', 'xlsm']

function zipKind(head: Uint8Array, names: string[]): Detected {
  // EPUB and OpenDocument store their type as the first, uncompressed entry, "mimetype"
  if (ascii(head, 30, 8) === 'mimetype' && u16le(head, 8) === 0) {
    const start = 30 + u16le(head, 26) + u16le(head, 28)
    const mt = ascii(head, start, Math.min(u32le(head, 18), 100)).trim()
    if (mt === 'application/epub+zip') return d('EPUB ebook', mt, ['epub'])
    const odf: Record<string, [string, string]> = {
      'application/vnd.oasis.opendocument.text': ['OpenDocument text', 'odt'],
      'application/vnd.oasis.opendocument.spreadsheet': ['OpenDocument spreadsheet', 'ods'],
      'application/vnd.oasis.opendocument.presentation': ['OpenDocument presentation', 'odp'],
      'application/vnd.oasis.opendocument.graphics': ['OpenDocument drawing', 'odg'],
      'application/vnd.oasis.opendocument.formula': ['OpenDocument formula', 'odf'],
    }
    if (odf[mt]) return d(odf[mt][0], mt, [odf[mt][1]])
    if (mt.startsWith('application/vnd.oasis.opendocument')) return d('OpenDocument file', mt, ['odt', 'ods', 'odp', 'odg', 'odf', 'odc', 'odb'])
  }
  const has = (p: string) => names.some((n) => n === p || n.startsWith(p))
  if (has('[Content_Types].xml') || names.length === 0) {
    if (has('word/')) return d('Word document (DOCX)', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', ['docx', 'docm', 'dotx', 'dotm'])
    if (has('xl/')) return d('Excel workbook (XLSX)', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', ['xlsx', 'xlsm', 'xltx', 'xltm', 'xlsb'])
    if (has('ppt/')) return d('PowerPoint presentation (PPTX)', 'application/vnd.openxmlformats-officedocument.presentationml.presentation', ['pptx', 'pptm', 'potx', 'ppsx'])
    if (has('visio/')) return d('Visio drawing (VSDX)', 'application/vnd.ms-visio.drawing', ['vsdx'])
  }
  if (has('META-INF/container.xml') && has('mimetype')) return d('EPUB ebook', 'application/epub+zip', ['epub'])
  if (has('AndroidManifest.xml') && has('classes.dex')) return d('Android app (APK)', 'application/vnd.android.package-archive', ['apk', 'aab'])
  if (has('META-INF/MANIFEST.MF')) return d('Java archive (JAR)', 'application/java-archive', ['jar', 'war', 'ear'])
  return d('ZIP archive', 'application/zip', ZIP_EXTS)
}

function ftyp(b: Uint8Array): Detected | null {
  if (!at(b, 4, 'ftyp')) return null
  const major = ascii(b, 8, 4)
  const size = Math.min(u32be(b, 0), 256, b.length)
  const brands = [major]
  for (let o = 16; o + 4 <= size; o += 4) brands.push(ascii(b, o, 4))
  const any = (...xs: string[]) => brands.some((x) => xs.includes(x))
  if (major === 'avif' || major === 'avis') return d('AVIF image', 'image/avif', ['avif'])
  if (['heic', 'heix', 'heim', 'heis', 'hevc', 'hevx'].includes(major)) return d('HEIC image', 'image/heic', ['heic', 'heif', 'hif'])
  if (major === 'mif1' || major === 'msf1') {
    if (any('avif', 'avis')) return d('AVIF image', 'image/avif', ['avif'])
    if (any('heic', 'heix')) return d('HEIC image', 'image/heic', ['heic', 'heif', 'hif'])
    return d('HEIF image', 'image/heif', ['heif', 'heic', 'hif'])
  }
  if (major === 'qt  ') return d('QuickTime video (MOV)', 'video/quicktime', ['mov', 'qt'])
  if (major === 'M4A ' || major === 'M4B ' || major === 'M4P ') return d('MPEG-4 audio (M4A)', 'audio/mp4', ['m4a', 'm4b', 'm4p', 'mp4'])
  if (major === 'M4V ' || major === 'M4VH' || major === 'M4VP') return d('MPEG-4 video (M4V)', 'video/x-m4v', ['m4v', 'mp4'])
  if (major.startsWith('3gp') || major.startsWith('3g2')) return d('3GPP video', 'video/3gpp', ['3gp', '3g2', '3gpp'])
  if (major === 'crx ') return d('Canon RAW photo (CR3)', 'image/x-canon-cr3', ['cr3'])
  if (major === 'jp2 ') return d('JPEG 2000 image', 'image/jp2', ['jp2'])
  return d('MPEG-4 video (MP4)', 'video/mp4', ['mp4', 'm4v', 'm4a', 'mov', 'f4v'])
}

function textKind(b: Uint8Array, complete: boolean): Detected | null {
  if (at(b, 0, [0xef, 0xbb, 0xbf])) return d('Text, UTF-8 with BOM', 'text/plain; charset=utf-8', [], true)
  if (at(b, 0, [0xff, 0xfe, 0, 0])) return d('Text, UTF-32 little-endian', 'text/plain; charset=utf-32le', [], true)
  if (at(b, 0, [0, 0, 0xfe, 0xff])) return d('Text, UTF-32 big-endian', 'text/plain; charset=utf-32be', [], true)
  if (at(b, 0, [0xff, 0xfe])) return d('Text, UTF-16 little-endian', 'text/plain; charset=utf-16le', [], true)
  if (at(b, 0, [0xfe, 0xff])) return d('Text, UTF-16 big-endian', 'text/plain; charset=utf-16be', [], true)
  const sample = b.subarray(0, 16384)
  if (!sample.length) return null
  for (const x of sample) if (x === 0 || (x < 0x20 && x !== 9 && x !== 10 && x !== 12 && x !== 13 && x !== 27)) return null
  let str: string
  try {
    str = new TextDecoder('utf-8', { fatal: true }).decode(sample, { stream: !complete })
  } catch {
    return null
  }
  const t = str.trimStart().slice(0, 2048)
  const low = t.toLowerCase()
  if (low.startsWith('<svg') || (low.startsWith('<?xml') && /<svg[\s>]/.test(low)) || (low.startsWith('<!doctype svg'))) return d('SVG image', 'image/svg+xml', ['svg'], true)
  if (low.startsWith('<!doctype html') || low.startsWith('<html') || /^<(head|body|meta|title)[\s>]/.test(low)) return d('HTML page', 'text/html', ['html', 'htm', 'xhtml'], true)
  if (low.startsWith('<?xml')) return d('XML document', 'application/xml', ['xml', 'xsd', 'xsl', 'xslt', 'rss', 'atom', 'plist', 'gpx', 'kml', 'xliff', 'config', 'csproj'], true)
  if (t.startsWith('{\\rtf')) return d('Rich Text Format (RTF)', 'application/rtf', ['rtf'], true)
  if (t.startsWith('%!PS')) return d('PostScript', 'application/postscript', ['ps', 'eps', 'ai'], true)
  if (t.startsWith('-----BEGIN ')) return d('PEM certificate or key', 'application/x-pem-file', ['pem', 'crt', 'cer', 'key', 'pub', 'csr'], true)
  if (t.startsWith('BEGIN:VCARD')) return d('vCard contact', 'text/vcard', ['vcf', 'vcard'], true)
  if (t.startsWith('BEGIN:VCALENDAR')) return d('iCalendar file', 'text/calendar', ['ics', 'ical'], true)
  if (t.startsWith('#!')) return d('Script (starts with #!)', 'text/x-script', ['sh', 'bash', 'zsh', 'py', 'pl', 'rb', 'js', ''], true)
  if (complete && /^[[{]/.test(t)) {
    try {
      JSON.parse(str)
      return d('JSON data', 'application/json', ['json', 'geojson', 'jsonld', 'har', 'ipynb', 'webmanifest'], true)
    } catch {
      /* not JSON, fall through to plain text */
    }
  }
  const isAscii = sample.every((x) => x < 0x80)
  return d(isAscii ? 'Plain text (ASCII)' : 'Plain text (UTF-8)', 'text/plain', [], true)
}

/**
 * Identifies a file from its first bytes. `zipNames` are the archive's entry names, needed to
 * tell DOCX, XLSX, PPTX, JAR and APK apart, since all of them are ZIP files underneath.
 */
export function detectBytes(b: Uint8Array, zipNames: string[] = [], complete = false): Detected | null {
  if (!b.length) return null
  if (at(b, 0, '%PDF-') || ascii(b, 0, 1024).includes('%PDF-')) return d('PDF document', 'application/pdf', ['pdf', 'ai'])
  if (at(b, 0, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return d('PNG image', 'image/png', ['png', 'apng'])
  if (at(b, 0, [0xff, 0xd8, 0xff])) return d('JPEG image', 'image/jpeg', ['jpg', 'jpeg', 'jpe', 'jfif', 'jif'])
  if (at(b, 0, 'GIF87a') || at(b, 0, 'GIF89a')) return d('GIF image', 'image/gif', ['gif'])
  if (at(b, 0, 'RIFF')) {
    const kind = ascii(b, 8, 4)
    if (kind === 'WEBP') return d('WebP image', 'image/webp', ['webp'])
    if (kind === 'WAVE') return d('WAV audio', 'audio/wav', ['wav', 'wave'])
    if (kind === 'AVI ') return d('AVI video', 'video/x-msvideo', ['avi'])
  }
  const mp4 = ftyp(b)
  if (mp4) return mp4
  if (at(b, 0, [0, 0, 0, 0x0c, 0x6a, 0x50, 0x20, 0x20, 0x0d, 0x0a, 0x87, 0x0a])) return d('JPEG 2000 image', 'image/jp2', ['jp2', 'j2k', 'jpf', 'jpx'])
  if (at(b, 0, [0xff, 0x0a]) || at(b, 0, [0, 0, 0, 0x0c, 0x4a, 0x58, 0x4c, 0x20, 0x0d, 0x0a, 0x87, 0x0a])) return d('JPEG XL image', 'image/jxl', ['jxl'])
  if (at(b, 0, 'BM') && b.length > 18 && [12, 40, 52, 56, 64, 108, 124].includes(u32le(b, 14))) return d('BMP image', 'image/bmp', ['bmp', 'dib'])
  if (at(b, 0, [0x49, 0x49, 0x2a, 0]) || at(b, 0, [0x4d, 0x4d, 0, 0x2a]) || at(b, 0, [0x49, 0x49, 0x2b, 0]) || at(b, 0, [0x4d, 0x4d, 0, 0x2b]))
    return d('TIFF image (camera RAW formats such as DNG, NEF and CR2 share it)', 'image/tiff', ['tif', 'tiff', 'dng', 'nef', 'cr2', 'arw', 'orf', 'pef', 'srw', 'sr2', 'nrw', 'raf'])
  if (at(b, 0, [0x49, 0x49, 0x55, 0])) return d('Panasonic RAW photo', 'image/x-panasonic-rw2', ['rw2', 'raw'])
  if (at(b, 0, [0, 0, 1, 0]) && b.length > 6 && u16le(b, 4) > 0 && u16le(b, 4) < 256 && (b[9] === 0 || b[9] === 255)) return d('Windows icon (ICO)', 'image/vnd.microsoft.icon', ['ico'])
  if (at(b, 0, [0, 0, 2, 0]) && b.length > 6 && u16le(b, 4) > 0 && u16le(b, 4) < 256) return d('Windows cursor (CUR)', 'image/vnd.microsoft.icon', ['cur'])
  if (at(b, 0, '8BPS')) return d('Photoshop document (PSD)', 'image/vnd.adobe.photoshop', ['psd', 'psb'])
  if (at(b, 0, 'qoif')) return d('QOI image', 'image/qoi', ['qoi'])
  if (at(b, 0, [0x50, 0x4b, 0x03, 0x04]) || at(b, 0, [0x50, 0x4b, 0x05, 0x06]) || at(b, 0, [0x50, 0x4b, 0x07, 0x08])) return zipKind(b, zipNames)
  if (at(b, 0, [0x52, 0x61, 0x72, 0x21, 0x1a, 0x07])) return d('RAR archive', 'application/vnd.rar', ['rar', 'cbr'])
  if (at(b, 0, [0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c])) return d('7-Zip archive', 'application/x-7z-compressed', ['7z'])
  if (at(b, 0, [0x1f, 0x8b])) return d('GZIP compressed file', 'application/gzip', ['gz', 'tgz', 'gzip', 'svgz'])
  if (at(b, 0, 'BZh') && b[3] >= 0x31 && b[3] <= 0x39) return d('BZIP2 compressed file', 'application/x-bzip2', ['bz2', 'tbz', 'tbz2', 'bz'])
  if (at(b, 0, [0xfd, 0x37, 0x7a, 0x58, 0x5a, 0])) return d('XZ compressed file', 'application/x-xz', ['xz', 'txz'])
  if (at(b, 0, [0x28, 0xb5, 0x2f, 0xfd])) return d('Zstandard compressed file', 'application/zstd', ['zst', 'tzst'])
  if (at(b, 257, 'ustar')) return d('TAR archive', 'application/x-tar', ['tar'])
  if (at(b, 0, 'MSCF')) return d('Windows cabinet (CAB)', 'application/vnd.ms-cab-compressed', ['cab'])
  if (at(b, 0, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])) return d('Microsoft Office 97-2003 or other OLE file', 'application/x-ole-storage', ['doc', 'xls', 'ppt', 'msi', 'msg', 'vsd', 'pub', 'dot', 'xlt', 'pot', 'pps', 'mpp'])
  if (at(b, 0x8001, 'CD001')) return d('Disc image (ISO)', 'application/x-iso9660-image', ['iso'])
  if (at(b, 0, 'ID3')) return d('MP3 audio', 'audio/mpeg', ['mp3'])
  if (at(b, 0, 'fLaC')) return d('FLAC audio', 'audio/flac', ['flac'])
  if (at(b, 0, 'OggS')) {
    if (at(b, 28, 'OpusHead')) return d('Opus audio (Ogg)', 'audio/ogg', ['opus', 'ogg', 'oga'])
    if (at(b, 28, [0x01, 0x76, 0x6f, 0x72, 0x62, 0x69, 0x73])) return d('Ogg Vorbis audio', 'audio/ogg', ['ogg', 'oga'])
    if (at(b, 28, [0x80, 0x74, 0x68, 0x65, 0x6f, 0x72, 0x61])) return d('Ogg video (Theora)', 'video/ogg', ['ogv', 'ogg'])
    return d('Ogg media', 'application/ogg', ['ogg', 'oga', 'ogv', 'opus', 'spx'])
  }
  if (at(b, 0, 'MThd')) return d('MIDI music', 'audio/midi', ['mid', 'midi', 'kar'])
  if (at(b, 0, 'FORM') && (at(b, 8, 'AIFF') || at(b, 8, 'AIFC'))) return d('AIFF audio', 'audio/aiff', ['aif', 'aiff', 'aifc'])
  if (at(b, 0, '#!AMR')) return d('AMR voice audio', 'audio/amr', ['amr'])
  if (at(b, 0, [0x1a, 0x45, 0xdf, 0xa3])) {
    const h = ascii(b, 0, 64)
    if (h.includes('webm')) return d('WebM video', 'video/webm', ['webm', 'weba'])
    return d('Matroska video (MKV)', 'video/x-matroska', ['mkv', 'mka', 'mk3d', 'mks'])
  }
  if (at(b, 0, 'FLV') && b[3] === 1) return d('Flash video (FLV)', 'video/x-flv', ['flv'])
  if (at(b, 0, [0x30, 0x26, 0xb2, 0x75, 0x8e, 0x66, 0xcf, 0x11])) return d('Windows Media (ASF, WMV, WMA)', 'video/x-ms-asf', ['wmv', 'wma', 'asf'])
  if (b[0] === 0x47 && b.length > 376 && b[188] === 0x47 && b[376] === 0x47) return d('MPEG transport stream', 'video/mp2t', ['ts', 'mts', 'm2ts', 'tsv'])
  if (at(b, 0, [0, 0, 1, 0xba])) return d('MPEG program stream video', 'video/mpeg', ['mpg', 'mpeg', 'vob', 'm2p'])
  if (at(b, 0, 'wOFF')) return d('WOFF web font', 'font/woff', ['woff'])
  if (at(b, 0, 'wOF2')) return d('WOFF2 web font', 'font/woff2', ['woff2'])
  if (at(b, 0, 'OTTO')) return d('OpenType font (OTF)', 'font/otf', ['otf'])
  if (at(b, 0, [0, 1, 0, 0]) && b.length > 12 && u16le(b, 4) !== 0) return d('TrueType font (TTF)', 'font/ttf', ['ttf', 'tte', 'dfont'])
  if (at(b, 0, 'true') || at(b, 0, 'ttcf')) return d(at(b, 0, 'ttcf') ? 'TrueType font collection (TTC)' : 'TrueType font (TTF)', 'font/collection', ['ttc', 'ttf', 'otc'])
  if (at(b, 0, 'MZ')) {
    const pe = b.length > 0x40 ? u32le(b, 0x3c) : 0
    if (pe && pe + 24 <= b.length && at(b, pe, [0x50, 0x45, 0, 0])) {
      const dll = (u16le(b, pe + 22) & 0x2000) !== 0
      const bits = u16le(b, pe + 24) === 0x20b ? '64-bit' : '32-bit'
      return dll
        ? d(`Windows library (DLL, ${bits})`, 'application/vnd.microsoft.portable-executable', ['dll', 'ocx', 'sys', 'drv', 'cpl', 'ax', 'mui', 'node'])
        : d(`Windows program (EXE, ${bits})`, 'application/vnd.microsoft.portable-executable', ['exe', 'scr', 'com', 'efi', 'sys'])
    }
    return d('DOS or Windows program', 'application/x-msdownload', ['exe', 'com', 'dll'])
  }
  if (at(b, 0, [0x7f, 0x45, 0x4c, 0x46])) {
    const type = b[5] === 2 ? (b[16] << 8) | b[17] : u16le(b, 16)
    const what = type === 3 ? 'shared library or program' : type === 2 ? 'program' : type === 1 ? 'object file' : 'file'
    return d(`Linux/Unix ${what} (ELF)`, 'application/x-elf', ['', 'so', 'o', 'elf', 'bin', 'out', 'axf', 'ko', 'prx'])
  }
  if (at(b, 0, [0xfe, 0xed, 0xfa, 0xce]) || at(b, 0, [0xfe, 0xed, 0xfa, 0xcf]) || at(b, 0, [0xce, 0xfa, 0xed, 0xfe]) || at(b, 0, [0xcf, 0xfa, 0xed, 0xfe]))
    return d('macOS program or library (Mach-O)', 'application/x-mach-binary', ['', 'dylib', 'bundle', 'o', 'so'])
  if (at(b, 0, [0xca, 0xfe, 0xba, 0xbe])) {
    // Java class files share this magic; their next field is a version number of 45 or more
    if (b.length >= 8 && u32be(b, 4) < 45) return d('macOS universal program (Mach-O)', 'application/x-mach-binary', ['', 'dylib', 'bundle'])
    return d('Java class file', 'application/java-vm', ['class'])
  }
  if (at(b, 0, [0, 0x61, 0x73, 0x6d])) return d('WebAssembly module', 'application/wasm', ['wasm'])
  if (at(b, 0, [0x64, 0x65, 0x78, 0x0a])) return d('Android Dalvik code (DEX)', 'application/vnd.android.dex', ['dex'])
  if (at(b, 0, 'SQLite format 3')) return d('SQLite database', 'application/vnd.sqlite3', ['sqlite', 'sqlite3', 'db', 'db3', 's3db', 'sl3'])
  if (at(b, 0, 'bplist')) return d('Apple binary property list', 'application/x-bplist', ['plist'])
  if (at(b, 0, [0x4c, 0, 0, 0, 1, 0x14, 2, 0])) return d('Windows shortcut (LNK)', 'application/x-ms-shortcut', ['lnk'])
  if (at(b, 0, 'BLENDER')) return d('Blender scene', 'application/x-blender', ['blend'])
  // a text byte order mark looks like an MP3 frame header, so rule text out first
  if (at(b, 0, [0xff, 0xfe]) || at(b, 0, [0xfe, 0xff]) || at(b, 0, [0xef, 0xbb, 0xbf])) return textKind(b, complete)
  if (b[0] === 0xff && (b[1] & 0xf6) === 0xf0) return d('AAC audio (ADTS)', 'audio/aac', ['aac'])
  if (b[0] === 0xff && (b[1] & 0xe0) === 0xe0 && ((b[1] >> 1) & 3) !== 0 && ((b[2] >> 4) & 0xf) !== 0xf) return d('MP3 audio', 'audio/mpeg', ['mp3', 'mp2', 'mpga'])
  return textKind(b, complete)
}

export const extOf = (name: string) => {
  const i = name.lastIndexOf('.')
  return i > 0 ? name.slice(i + 1).toLowerCase() : ''
}

export function extMatches(name: string, det: Detected | null): 'Yes' | 'No' | 'Unknown' {
  if (!det) return 'Unknown'
  const e = extOf(name)
  if (det.exts.includes(e)) return 'Yes'
  if (det.text && (TEXT_EXTS.has(e) || (!e && det.exts.length === 0))) return 'Yes'
  return 'No'
}

/** Reads what detection needs from a real file: the head, and the ZIP directory if it is one. */
export async function detectFile(f: Blob) {
  const head = new Uint8Array(await f.slice(0, HEAD).arrayBuffer())
  const isZip = at(head, 0, [0x50, 0x4b])
  const names = isZip ? await zipNamesFromBlob(f).catch(() => [] as string[]) : []
  return { head, det: detectBytes(head, names, f.size <= HEAD) }
}

// ---------------------------------------------------------------- base64

/** Base64 of bytes, built in chunks so large files do not overflow the call stack. */
export function bytesToBase64(b: Uint8Array) {
  let s = ''
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000))
  return btoa(s)
}

export function wrapLines(s: string, width = 76) {
  const out: string[] = []
  for (let i = 0; i < s.length; i += width) out.push(s.slice(i, i + width))
  return out.join('\n')
}

/** Accepts a data: URL or raw base64 (standard or URL-safe, with or without padding or line breaks). */
export function decodeBase64Input(input: string): { bytes: Uint8Array; mime: string } {
  let s = input.trim()
  let mime = ''
  const m = /^data:([^,]*?),/i.exec(s)
  if (m) {
    const params = m[1].split(';')
    mime = params[0]?.trim() || ''
    s = s.slice(m[0].length)
    if (!params.some((p) => p.trim().toLowerCase() === 'base64')) {
      // a data URL without ;base64 holds percent-encoded text
      try {
        return { bytes: new TextEncoder().encode(decodeURIComponent(s)), mime: mime || 'text/plain' }
      } catch {
        throw new KitError('This data URL is not base64 and its text could not be decoded.')
      }
    }
  }
  s = s.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/')
  if (!s) throw new KitError('Paste some base64 first.')
  const bad = /[^A-Za-z0-9+/=]/.exec(s)
  if (bad) throw new KitError(`"${bad[0]}" at position ${bad.index + 1} is not a base64 character.`)
  if (/=[^=]/.test(s)) throw new KitError('Padding (=) can only appear at the very end.')
  s = s.replace(/=+$/, '')
  if (s.length % 4 === 1) throw new KitError('This base64 is one character too long or too short. Part of it may be missing.')
  s += '='.repeat((4 - (s.length % 4)) % 4)
  const bin = atob(s)
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  return { bytes, mime }
}

// ---------------------------------------------------------------- batch rename

export type RenameOpts = { pattern: string; find: string; replace: string; regex: boolean; matchCase: boolean; caseMode: string; extCase: string; start: number; step: number }

// eslint-disable-next-line no-control-regex -- control characters are not allowed in file names
const ILLEGAL = /[\\/:*?"<>|\u0000-\u001f]+/g

export function applyCase(s: string, mode: string) {
  switch (mode) {
    case 'lower':
      return s.toLowerCase()
    case 'upper':
      return s.toUpperCase()
    case 'title':
      return s.toLowerCase().replace(/(^|[\s_-])(\p{L})/gu, (_, a: string, c: string) => a + c.toUpperCase())
    case 'kebab':
      return s
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
    case 'snake':
      return s
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '')
    default:
      return s
  }
}

/** New names for a list of files, unique within the list. */
export function renameAll(files: { name: string; lastModified: number }[], o: RenameOpts) {
  let re: RegExp | null = null
  if (o.find) {
    try {
      re = o.regex ? new RegExp(o.find, o.matchCase ? 'g' : 'gi') : new RegExp(o.find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), o.matchCase ? 'g' : 'gi')
    } catch (e) {
      throw new KitError(`The pattern to find is not a valid regular expression: ${e instanceof Error ? e.message : ''}`)
    }
  }
  const pattern = o.pattern || '{name}'
  const unknown = /\{(?!name\}|ext\}|n\}|n:\d{1,2}\}|date\})[^}]*\}/.exec(pattern)
  if (unknown) throw new KitError(`${unknown[0]} is not a token. Use {name}, {ext}, {n}, {n:3} or {date}.`)
  const used = new Set<string>()
  return files.map((f, i) => {
    const dot = f.name.lastIndexOf('.')
    const base0 = dot > 0 ? f.name.slice(0, dot) : f.name
    const ext0 = dot > 0 ? f.name.slice(dot + 1) : ''
    const base = re ? base0.replace(re, o.replace) : base0
    const n = o.start + i * o.step
    const date = new Date(f.lastModified || Date.now())
    const ymd = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    let stem = pattern
      .replace(/\{name\}/g, base)
      .replace(/\{ext\}/g, ext0)
      .replace(/\{n:(\d{1,2})\}/g, (_, w: string) => String(n).padStart(Number(w), '0'))
      .replace(/\{n\}/g, String(n))
      .replace(/\{date\}/g, ymd)
    stem = applyCase(stem, o.caseMode).replace(ILLEGAL, '_').trim().replace(/[. ]+$/, '') || 'file'
    const ext = o.extCase === 'lower' ? ext0.toLowerCase() : o.extCase === 'upper' ? ext0.toUpperCase() : ext0
    let name = ext ? `${stem}.${ext}` : stem
    for (let k = 2; used.has(name.toLowerCase()); k++) name = ext ? `${stem} (${k}).${ext}` : `${stem} (${k})`
    used.add(name.toLowerCase())
    return name
  })
}

// ---------------------------------------------------------------- split and join

export function splitRanges(size: number, part: number) {
  if (part <= 0) throw new KitError('The part size must be more than zero.')
  const out: [number, number][] = []
  for (let a = 0; a < size; a += part) out.push([a, Math.min(size, a + part)])
  if (!out.length) out.push([0, 0])
  return out
}

/** Natural order: part2 before part10. */
export const naturalCompare = (a: string, b: string) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' })

/** Finds a gap in numbered parts (name.001, name.002…). Returns the missing number or null. */
export function missingPart(names: string[]) {
  const nums = names.map((n) => /(\d+)$/.exec(n)?.[1]).filter((x): x is string => !!x)
  if (nums.length !== names.length || names.length < 2) return null
  const vals = nums.map(Number).sort((a, b) => a - b)
  for (let i = 1; i < vals.length; i++) if (vals[i] !== vals[i - 1] + 1) return { after: vals[i - 1], width: nums[0].length }
  return null
}

export function joinedName(first: string) {
  return first.replace(/\.(\d{2,4})$/, '').replace(/\.part\d+$/i, '') || 'joined.bin'
}

// ---------------------------------------------------------------- barcodes

// Code 128 bar and space widths for symbol values 0 to 106 (106 is the stop, with its final bar).
const C128 =
  '212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112'.split(
    ' ',
  )
export const C128_PATTERNS = C128

const widthsToModules = (w: string) => [...w].map((x, i) => (i % 2 ? '0' : '1').repeat(Number(x))).join('')

/**
 * Code 128 symbol values for printable ASCII, switching between code set B (text) and code set C
 * (digit pairs) wherever that makes the barcode shortest. Includes start and checksum, not stop.
 */
export function code128Values(text: string) {
  if (!text) throw new KitError('Type something to encode.')
  for (const ch of text) {
    const c = ch.codePointAt(0)!
    if (c < 32 || c > 126) throw new KitError(`"${ch}" cannot be encoded. Code 128 here takes letters, digits, punctuation and spaces (printable ASCII).`)
  }
  const n = text.length
  const isPair = (i: number) => i + 1 < n && /\d/.test(text[i]) && /\d/.test(text[i + 1])
  // costB[i] / costC[i]: fewest symbols to encode text[i..] when already in set B / C
  const costB = new Array<number>(n + 1).fill(0)
  const costC = new Array<number>(n + 1).fill(0)
  for (let i = n - 1; i >= 0; i--) {
    costB[i] = 1 + costB[i + 1]
    if (isPair(i)) costB[i] = Math.min(costB[i], 2 + costC[i + 2])
    costC[i] = 2 + costB[i + 1]
    if (isPair(i)) costC[i] = Math.min(costC[i], 1 + costC[i + 2])
  }
  let set: 'B' | 'C' = costC[0] < costB[0] ? 'C' : 'B'
  const vals = [set === 'C' ? 105 : 104]
  for (let i = 0; i < n; ) {
    if (set === 'B') {
      if (isPair(i) && 2 + costC[i + 2] < 1 + costB[i + 1]) {
        vals.push(99)
        set = 'C'
        continue
      }
      vals.push(text.charCodeAt(i) - 32)
      i++
    } else {
      if (isPair(i) && 1 + costC[i + 2] <= 2 + costB[i + 1]) {
        vals.push(Number(text.slice(i, i + 2)))
        i += 2
        continue
      }
      vals.push(100)
      set = 'B'
    }
  }
  let sum = vals[0]
  for (let k = 1; k < vals.length; k++) sum += vals[k] * k
  vals.push(sum % 103)
  return vals
}

export function code128Modules(text: string) {
  return [...code128Values(text), 106].map((v) => widthsToModules(C128[v])).join('')
}

/** The check digit for an EAN-13 (12 digits) or UPC-A (11 digits) body. */
export function gtinCheckDigit(body: string) {
  let sum = 0
  for (let i = 0; i < body.length; i++) {
    const fromRight = body.length - i
    sum += Number(body[i]) * (fromRight % 2 === 1 ? 3 : 1)
  }
  return (10 - (sum % 10)) % 10
}

const EAN_L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011']
const EAN_R = EAN_L.map((p) => [...p].map((c) => (c === '1' ? '0' : '1')).join(''))
const EAN_G = EAN_R.map((p) => [...p].reverse().join(''))
const EAN_PARITY = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL']

/** Completes or checks the number; returns all 13 digits and whether a check digit was added. */
export function ean13Digits(input: string, kind: 'ean13' | 'upca') {
  const s = input.replace(/[\s-]/g, '')
  const len = kind === 'ean13' ? 13 : 12
  if (!/^\d+$/.test(s) || (s.length !== len && s.length !== len - 1))
    throw new KitError(kind === 'ean13' ? 'EAN-13 takes 12 digits (the check digit is added for you) or all 13 digits.' : 'UPC-A takes 11 digits (the check digit is added for you) or all 12 digits.')
  const body = s.slice(0, len - 1)
  const check = gtinCheckDigit(body)
  if (s.length === len && Number(s[len - 1]) !== check) throw new KitError(`The check digit should be ${check}, not ${s[len - 1]}. Check the number, or leave the last digit off and it will be worked out.`)
  const full = body + check
  return { digits: kind === 'upca' ? `0${full}` : full, shown: full, added: s.length === len - 1, check }
}

export function ean13Modules(digits13: string) {
  const first = Number(digits13[0])
  let m = '101'
  for (let i = 1; i <= 6; i++) m += (EAN_PARITY[first][i - 1] === 'L' ? EAN_L : EAN_G)[Number(digits13[i])]
  m += '01010'
  for (let i = 7; i <= 12; i++) m += EAN_R[Number(digits13[i])]
  return m + '101'
}

const C39_CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ-. $/+%'
// n = narrow, w = wide, alternating bar and space, starting with a bar
const C39 =
  'nnnwwnwnn wnnwnnnnw nnwwnnnnw wnwwnnnnn nnnwwnnnw wnnwwnnnn nnwwwnnnn nnnwnnwnw wnnwnnwnn nnwwnnwnn wnnnnwnnw nnwnnwnnw wnwnnwnnn nnnnwwnnw wnnnwwnnn nnwnwwnnn nnnnnwwnw wnnnnwwnn nnwnnwwnn nnnnwwwnn wnnnnnnww nnwnnnnww wnwnnnnwn nnnnwnnww wnnnwnnwn nnwnwnnwn nnnnnnwww wnnnnnwwn nnwnnnwwn nnnnwnwwn wwnnnnnnw nwwnnnnnw wwwnnnnnn nwnnwnnnw wwnnwnnnn nwwnwnnnn nwnnnnwnw wwnnnnwnn nwwnnnwnn nwnwnwnnn nwnwnnnwn nwnnnwnwn nnnwnwnwn'.split(
    ' ',
  )
export const C39_TABLE: Record<string, string> = Object.fromEntries([...C39_CHARS].map((c, i) => [c, C39[i]]))
C39_TABLE['*'] = 'nwnnwnwnn'

export function code39Text(input: string, check: boolean) {
  const s = input.toUpperCase()
  if (!s) throw new KitError('Type something to encode.')
  for (const ch of s) if (!(ch in C39_TABLE) || ch === '*') throw new KitError(`"${ch}" cannot be encoded. Code 39 takes A to Z, 0 to 9, space and - . $ / + %.`)
  if (!check) return s
  const sum = [...s].reduce((a, c) => a + C39_CHARS.indexOf(c), 0)
  return s + C39_CHARS[sum % 43]
}

export function code39Modules(text: string, ratio = 3) {
  return [...`*${text}*`]
    .map((c) =>
      [...C39_TABLE[c]]
        .map((w, i) => (i % 2 ? '0' : '1').repeat(w === 'w' ? ratio : 1))
        .join(''),
    )
    .join('0')
}

export type BarcodeKind = 'code128' | 'ean13' | 'upca' | 'code39'
export type Barcode = { modules: string; long: Set<number>; quiet: number; texts: { s: string; x: number; anchor: 'start' | 'middle' | 'end' }[]; label: string; note?: string }

export function makeBarcode(kind: BarcodeKind, value: string, opts: { check39?: boolean; ratio?: number } = {}): Barcode {
  const v = value.trim()
  if (kind === 'ean13' || kind === 'upca') {
    const e = ean13Digits(v, kind)
    const modules = ean13Modules(e.digits)
    const long = new Set<number>()
    for (const i of [0, 1, 2, 45, 46, 47, 48, 49, 92, 93, 94]) long.add(i)
    const texts: Barcode['texts'] = []
    if (kind === 'ean13') {
      texts.push({ s: e.shown[0], x: -4, anchor: 'middle' }, { s: e.shown.slice(1, 7), x: 24, anchor: 'middle' }, { s: e.shown.slice(7), x: 71, anchor: 'middle' })
    } else {
      // UPC-A: the first and last digits sit outside, and their bars run full height
      for (let i = 3; i < 10; i++) long.add(i)
      for (let i = 85; i < 92; i++) long.add(i)
      texts.push({ s: e.shown[0], x: -4, anchor: 'middle' }, { s: e.shown.slice(1, 6), x: 27.5, anchor: 'middle' }, { s: e.shown.slice(6, 11), x: 67.5, anchor: 'middle' }, { s: e.shown[11], x: 99, anchor: 'middle' })
    }
    return { modules, long, quiet: 11, texts, label: e.shown, note: e.added ? `Check digit ${e.check} was added.` : undefined }
  }
  if (kind === 'code39') {
    const t = code39Text(v, !!opts.check39)
    const modules = code39Modules(t, opts.ratio || 3)
    return { modules, long: new Set(), quiet: 10, texts: [{ s: `*${t}*`, x: modules.length / 2, anchor: 'middle' }], label: t }
  }
  const modules = code128Modules(value)
  return { modules, long: new Set(), quiet: 10, texts: [{ s: value, x: modules.length / 2, anchor: 'middle' }], label: value }
}

export type BarLayout = { width: number; height: number; rects: { x: number; y: number; w: number; h: number }[]; texts: { s: string; x: number; y: number; anchor: string }[]; fontSize: number }

/** Pixel positions for every bar and label, shared by the SVG and PNG renderers. */
export function layoutBarcode(bc: Barcode, mw: number, barHeight: number, showText: boolean): BarLayout {
  const pad = Math.round(mw * 4)
  const fontSize = Math.max(10, Math.round(mw * 9))
  const isGtin = bc.long.size > 0
  const textH = showText ? fontSize + Math.round(fontSize * 0.3) : 0
  const longH = showText && isGtin ? Math.round(fontSize * 0.55) : 0
  const width = (bc.modules.length + bc.quiet * 2) * mw
  const height = pad * 2 + barHeight + textH
  const rects: BarLayout['rects'] = []
  const m = bc.modules
  for (let i = 0; i < m.length; ) {
    if (m[i] !== '1') {
      i++
      continue
    }
    const long = bc.long.has(i)
    let j = i
    while (j < m.length && m[j] === '1' && bc.long.has(j) === long) j++
    rects.push({ x: (bc.quiet + i) * mw, y: pad, w: (j - i) * mw, h: barHeight + (long ? longH : 0) })
    i = j
  }
  const baseline = pad + barHeight + (isGtin ? Math.round(fontSize * 0.85) : Math.round(fontSize * 1.05))
  const texts = showText ? bc.texts.map((t) => ({ s: t.s, x: (bc.quiet + t.x) * mw, y: baseline, anchor: t.anchor })) : []
  return { width, height, rects, texts, fontSize }
}

const xmlEsc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export function barcodeSvg(l: BarLayout, fg: string, bg: string) {
  const rects = l.rects.map((r) => `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}"/>`).join('')
  const texts = l.texts.map((t) => `<text x="${t.x}" y="${t.y}" text-anchor="${t.anchor}">${xmlEsc(t.s)}</text>`).join('')
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${l.width}" height="${l.height}" viewBox="0 0 ${l.width} ${l.height}" shape-rendering="crispEdges">` +
    `<rect width="100%" height="100%" fill="${xmlEsc(bg)}"/>` +
    `<g fill="${xmlEsc(fg)}">${rects}</g>` +
    (texts ? `<g fill="${xmlEsc(fg)}" font-family="'OCR-B', 'Courier New', monospace" font-size="${l.fontSize}">${texts}</g>` : '') +
    `</svg>\n`
  )
}

async function barcodePng(l: BarLayout, fg: string, bg: string): Promise<Blob | null> {
  const canvas = document.createElement('canvas')
  canvas.width = l.width
  canvas.height = l.height
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, l.width, l.height)
  ctx.fillStyle = fg
  for (const r of l.rects) ctx.fillRect(r.x, r.y, r.w, r.h)
  ctx.font = `${l.fontSize}px 'Courier New', monospace`
  for (const t of l.texts) {
    ctx.textAlign = t.anchor === 'middle' ? 'center' : (t.anchor as CanvasTextAlign)
    ctx.fillText(t.s, t.x, t.y)
  }
  return new Promise((res) => canvas.toBlob((b) => res(b), 'image/png'))
}

/** Relative luminance contrast, to warn about colours a scanner cannot read. */
export function contrastRatio(a: string, b: string) {
  const lum = (hex: string) => {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim())
    if (!m) return null
    const n = parseInt(m[1], 16)
    const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
      const c = v / 255
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2]
  }
  const la = lum(a)
  const lb = lum(b)
  if (la === null || lb === null) return null
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

// ---------------------------------------------------------------- specs

const readHead = async (f: File, start = 0, len = HEAD) => new Uint8Array(await f.slice(start, start + len).arrayBuffer())
const fmtDate = (ms: number) => (ms ? new Date(ms).toISOString().replace('T', ' ').slice(0, 16) : '')

export const SPECS: KitSpec[] = [
  {
    slug: 'file-type-detector',
    input: { kind: 'files', accept: '*/*', multiple: true, label: 'Drop any files to identify' },
    action: 'Identify the files',
    fields: [{ key: 'details', label: 'Show details with the first 64 bytes in hex', type: 'checkbox', default: false }],
    run: async ({ files, opts }): Promise<KitOutput> => {
      const rows = await Promise.all(
        files.map(async (f) => {
          const { head, det } = await detectFile(f)
          return { f, head, det, match: extMatches(f.name, det) }
        }),
      )
      if (bool(opts, 'details')) {
        const text = rows
          .map(({ f, head, det, match }) =>
            [
              f.name,
              `  Size:          ${formatBytes(f.size)} (${f.size.toLocaleString('en-US')} bytes)`,
              `  Last modified: ${fmtDate(f.lastModified) || 'unknown'}`,
              `  Extension:     ${extOf(f.name) ? `.${extOf(f.name)}` : '(none)'}`,
              `  Detected:      ${det ? det.label : 'Unknown (no known signature)'}`,
              `  MIME type:     ${det ? det.mime : 'application/octet-stream'}`,
              `  Browser says:  ${f.type || '(nothing)'}`,
              `  Matches:       ${match}`,
              '',
              hexDump(head.subarray(0, 64))
                .split('\n')
                .map((l) => `  ${l}`)
                .join('\n'),
            ].join('\n'),
          )
          .join('\n\n')
        return { type: 'text', text: text + '\n', filename: 'file-types.txt' }
      }
      return {
        type: 'table',
        head: ['File', 'Size', 'Modified', 'Extension', 'Detected type', 'MIME type', 'Extension matches'],
        body: rows.map(({ f, det, match }) => [f.name, formatBytes(f.size), fmtDate(f.lastModified), extOf(f.name) ? `.${extOf(f.name)}` : '(none)', det ? det.label : 'Unknown', det ? det.mime : 'application/octet-stream', match]),
        filename: 'file-types.csv',
      }
    },
  },
  {
    slug: 'hex-viewer',
    input: { kind: 'files', accept: '*/*', label: 'Drop a file to view its bytes' },
    action: 'Show the bytes',
    fields: [{ key: 'start', label: 'Start at byte', type: 'number', default: 0, min: 0, help: 'Counted in bytes from the start of the file, in decimal. Up to 64 KB is shown from here.' }],
    run: async ({ files, opts }) => {
      const f = files[0]
      const start = Math.max(0, Math.floor(num(opts, 'start')))
      if (start >= f.size && f.size > 0) throw new KitError(`The file is only ${f.size.toLocaleString('en-US')} bytes long.`)
      const bytes = await readHead(f, start)
      const end = start + bytes.length
      const head = `${f.name}: ${f.size.toLocaleString('en-US')} bytes. Showing bytes ${start.toLocaleString('en-US')} to ${Math.max(start, end - 1).toLocaleString('en-US')}${end < f.size || start > 0 ? ` (64 KB at most at a time; change "Start at byte" to see more)` : ''}.`
      return { type: 'text', text: `${head}\n\n${bytes.length ? hexDump(bytes, start) : '(empty file)'}\n`, filename: `${f.name}.hex.txt`, mono: true }
    },
  },
  {
    slug: 'batch-rename',
    input: { kind: 'files', accept: '*/*', multiple: true, label: 'Drop the files to rename' },
    action: 'Rename the files',
    fields: [
      { key: 'pattern', label: 'New name pattern', type: 'text', default: '{name}', placeholder: 'holiday-{n:3}', help: 'Tokens: {name} old name, {n} number, {n:3} number padded to 3 digits, {date} file date (YYYY-MM-DD), {ext} old extension. The extension is kept at the end for you.' },
      { key: 'find', label: 'Find in the old name', type: 'text', default: '' },
      { key: 'replace', label: 'Replace with', type: 'text', default: '' },
      { key: 'regex', label: 'Find is a regular expression', type: 'checkbox', default: false },
      { key: 'matchCase', label: 'Match case when finding', type: 'checkbox', default: false },
      { key: 'case', label: 'Letter case', type: 'select', default: 'keep', options: [['keep', 'Keep as is'], ['lower', 'lower case'], ['upper', 'UPPER CASE'], ['title', 'Title Case'], ['kebab', 'web-safe-kebab'], ['snake', 'web_safe_snake']] },
      { key: 'ext', label: 'Extension case', type: 'select', default: 'keep', options: [['keep', 'Keep as is'], ['lower', '.lower'], ['upper', '.UPPER']] },
      { key: 'start', label: 'Start numbering at', type: 'number', default: 1, min: 0 },
      { key: 'order', label: 'Number in this order', type: 'select', default: 'added', options: [['added', 'The order added'], ['name', 'By old name'], ['date', 'By file date, oldest first']] },
      { key: 'output', label: 'Result', type: 'select', default: 'zip', options: [['zip', 'A ZIP of the renamed files'], ['preview', 'Only preview the new names']] },
    ],
    run: async ({ files, opts }) => {
      const order = str(opts, 'order')
      const list = [...files]
      if (order === 'name') list.sort((a, b) => naturalCompare(a.name, b.name))
      if (order === 'date') list.sort((a, b) => a.lastModified - b.lastModified)
      const names = renameAll(list, {
        pattern: str(opts, 'pattern'),
        find: str(opts, 'find'),
        replace: str(opts, 'replace'),
        regex: bool(opts, 'regex'),
        matchCase: bool(opts, 'matchCase'),
        caseMode: str(opts, 'case'),
        extCase: str(opts, 'ext'),
        start: Math.floor(num(opts, 'start')),
        step: 1,
      })
      if (str(opts, 'output') === 'preview') return { type: 'table', head: ['Old name', 'New name'], body: list.map((f, i) => [f.name, names[i]]), filename: 'rename-plan.csv' }
      const zip = await zipBlobs(list.map((f, i) => ({ name: names[i], blob: f })))
      const changed = list.filter((f, i) => f.name !== names[i]).length
      return {
        type: 'files',
        files: [{ name: 'renamed-files.zip', blob: zip }],
        note: `${changed} of ${list.length} names changed. For example: ${list
          .slice(0, 3)
          .map((f, i) => `${f.name} to ${names[i]}`)
          .join('; ')}. Your original files are untouched.`,
      }
    },
  },
  {
    slug: 'file-to-base64',
    input: { kind: 'files', accept: '*/*', label: 'Drop a file to encode' },
    action: 'Encode to Base64',
    fields: [
      { key: 'format', label: 'Output', type: 'select', default: 'base64', options: [['base64', 'Plain Base64'], ['dataurl', 'Data URL (data:…;base64,…)'], ['css', 'CSS url(…)'], ['img', 'HTML <img> tag']] },
      { key: 'wrap', label: 'Break lines every 76 characters (email style)', type: 'checkbox', default: false, show: (o) => o.format === 'base64' },
    ],
    run: async ({ files, opts }) => {
      const f = files[0]
      if (f.size > 25 * 1024 * 1024) throw new KitError('That file is over 25 MB. Base64 makes it a third larger again, which is too much text to handle in a page. Use a smaller file.')
      const bytes = new Uint8Array(await f.arrayBuffer())
      const b64 = bytesToBase64(bytes)
      const mime = f.type || detectBytes(bytes.subarray(0, HEAD), [], true)?.mime.split(';')[0] || 'application/octet-stream'
      const url = `data:${mime};base64,${b64}`
      const fmt = str(opts, 'format')
      const text = fmt === 'dataurl' ? url : fmt === 'css' ? `url("${url}")` : fmt === 'img' ? `<img src="${url}" alt="">` : bool(opts, 'wrap') ? wrapLines(b64) : b64
      return { type: 'text', text, filename: `${f.name}.base64.txt` }
    },
  },
  {
    slug: 'base64-to-file',
    input: { kind: 'text', placeholder: 'Paste Base64 or a data: URL…', sample: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAIAAACQkWg2AAAAIklEQVR42mOQQgIn/jPAES5xhkGogRhFyOKDUcNoPAwKDQCS+AqQuOAk4wAAAABJRU5ErkJggg==' },
    action: 'Make the file',
    fields: [{ key: 'name', label: 'File name', type: 'text', default: '', placeholder: 'decoded (extension added for you)' }],
    run: ({ text, opts }) => {
      const { bytes, mime } = decodeBase64Input(text)
      if (!bytes.length) throw new KitError('That decodes to an empty file.')
      const det = detectBytes(bytes.subarray(0, HEAD), zipNamesFromBytes(bytes), true)
      const type = det?.mime.split(';')[0] || mime || 'application/octet-stream'
      const ext = det?.exts.find(Boolean) || (det?.text ? 'txt' : 'bin')
      let name = str(opts, 'name').trim().replace(/[\\/:*?"<>|]+/g, '_') || 'decoded'
      if (!/\.[A-Za-z0-9]{1,8}$/.test(name)) name += `.${ext}`
      return {
        type: 'files',
        files: [{ name, blob: new Blob([bytes as BlobPart], { type }) }],
        preview: true,
        note: `${bytes.length.toLocaleString('en-US')} bytes. Detected: ${det ? det.label : 'unknown type'}${mime && det && !det.mime.startsWith(mime) ? ` (the data URL said ${mime})` : ''}.`,
      }
    },
  },
  {
    slug: 'duplicate-file-finder',
    input: { kind: 'files', accept: '*/*', multiple: true, label: 'Drop the files to check' },
    action: 'Find duplicates',
    run: async ({ files }) => {
      if (files.length < 2) throw new KitError('Add at least two files to compare.')
      // only files of the same size can be identical, so hash just those
      const bySize = new Map<number, File[]>()
      for (const f of files) bySize.set(f.size, [...(bySize.get(f.size) || []), f])
      const byHash = new Map<string, File[]>()
      for (const group of bySize.values()) {
        if (group.length < 2) continue
        for (const f of group) {
          let hex: string
          try {
            hex = toHex(new Uint8Array(await crypto.subtle.digest('SHA-256', await f.arrayBuffer())), '')
          } catch {
            throw new KitError(`${f.name} is too large to read in this browser tab.`)
          }
          byHash.set(hex, [...(byHash.get(hex) || []), f])
        }
      }
      const groups = [...byHash].filter(([, g]) => g.length > 1)
      if (!groups.length) return { type: 'empty', message: `No duplicates among these ${files.length} files. Every file's content is different.` }
      const body: string[][] = []
      groups.forEach(([hash, g], i) => g.forEach((f) => body.push([String(i + 1), f.name, formatBytes(f.size), hash])))
      return { type: 'table', head: ['Group', 'File', 'Size', 'SHA-256'], body, filename: 'duplicates.csv' }
    },
  },
  {
    slug: 'split-file',
    input: { kind: 'files', accept: '*/*', label: 'Drop the file to split' },
    action: 'Split the file',
    fields: [{ key: 'size', label: 'Size of each part', type: 'number', default: 10, min: 0.01, step: 1, suffix: 'MB' }],
    run: async ({ files, opts }) => {
      const f = files[0]
      const partBytes = Math.floor(num(opts, 'size') * 1024 * 1024)
      if (partBytes < 1024) throw new KitError('Make each part at least 0.01 MB.')
      const ranges = splitRanges(f.size, partBytes)
      if (ranges.length > 999) throw new KitError(`That would make ${ranges.length.toLocaleString('en-US')} parts. Choose a bigger part size (999 parts at most).`)
      const parts = ranges.map(([a, b], i) => ({ name: `${f.name}.${String(i + 1).padStart(3, '0')}`, blob: f.slice(a, b, 'application/octet-stream') }))
      return {
        type: 'files',
        files: parts,
        note: `${parts.length} part${parts.length === 1 ? '' : 's'}. To put them back together, use Join Files on this site, or run copy /b "${f.name}.001"+"${f.name}.002" "${f.name}" on Windows, or cat "${f.name}".0* > "${f.name}" on Mac or Linux.`,
      }
    },
  },
  {
    slug: 'join-files',
    input: { kind: 'files', accept: '*/*', multiple: true, label: 'Drop all the parts' },
    action: 'Join the parts',
    fields: [
      { key: 'order', label: 'Order', type: 'select', default: 'name', options: [['name', 'By file name (part 2 before part 10)'], ['added', 'The order added']] },
      { key: 'name', label: 'Joined file name', type: 'text', default: '', placeholder: 'worked out from the first part' },
    ],
    run: ({ files, opts }) => {
      if (files.length < 2) throw new KitError('Add at least two parts.')
      const list = str(opts, 'order') === 'added' ? [...files] : [...files].sort((a, b) => naturalCompare(a.name, b.name))
      const gap = missingPart(list.map((f) => f.name))
      if (gap) throw new KitError(`Part ${String(gap.after + 1).padStart(gap.width, '0')} seems to be missing (the parts jump from ${String(gap.after).padStart(gap.width, '0')}). Add it and try again.`)
      const name = str(opts, 'name').trim() || joinedName(list[0].name)
      const blob = new Blob(list, { type: 'application/octet-stream' })
      return { type: 'files', files: [{ name, blob }], note: `Joined ${list.length} parts in this order: ${list.map((f) => f.name).slice(0, 6).join(', ')}${list.length > 6 ? ' …' : ''}.` }
    },
  },
  {
    slug: 'barcode-generator',
    input: { kind: 'none' },
    action: 'Make the barcode',
    fields: [
      { key: 'kind', label: 'Barcode type', type: 'select', default: 'code128', options: [['code128', 'Code 128 (letters and numbers)'], ['ean13', 'EAN-13 (retail, 13 digits)'], ['upca', 'UPC-A (retail, 12 digits)'], ['code39', 'Code 39 (A to Z, 0 to 9)']] },
      { key: 'value', label: 'Value', type: 'text', default: 'PRX-2026-0042', help: 'For EAN-13 type 12 digits and for UPC-A 11 digits; the check digit is added for you.' },
      { key: 'check39', label: 'Add the optional mod 43 check character', type: 'checkbox', default: false, show: (o) => o.kind === 'code39' },
      { key: 'height', label: 'Bar height', type: 'number', default: 80, min: 10, max: 600, suffix: 'px' },
      { key: 'module', label: 'Narrowest bar width', type: 'number', default: 2, min: 1, max: 10, step: 1, suffix: 'px', help: 'Use whole pixels. 2 or 3 suits most printers.' },
      { key: 'text', label: 'Print the value under the bars', type: 'checkbox', default: true },
      { key: 'fg', label: 'Bar colour', type: 'color', default: '#000000' },
      { key: 'bg', label: 'Background', type: 'color', default: '#ffffff' },
    ],
    run: async ({ opts }) => {
      const kind = (str(opts, 'kind') || 'code128') as BarcodeKind
      const bc = makeBarcode(kind, str(opts, 'value'), { check39: bool(opts, 'check39') })
      const mw = Math.min(10, Math.max(1, Math.round(num(opts, 'module') || 2)))
      const h = Math.min(600, Math.max(10, Math.round(num(opts, 'height') || 80)))
      const fg = str(opts, 'fg') || '#000000'
      const bg = str(opts, 'bg') || '#ffffff'
      const l = layoutBarcode(bc, mw, h, bool(opts, 'text'))
      const svg = barcodeSvg(l, fg, bg)
      const base = `barcode-${kind}-${bc.label.replace(/[^A-Za-z0-9-]+/g, '_').slice(0, 40)}`
      const out = [{ name: `${base}.svg`, blob: new Blob([svg], { type: 'image/svg+xml' }) }]
      const png = await barcodePng(l, fg, bg)
      if (png) out.push({ name: `${base}.png`, blob: png })
      const ratio = contrastRatio(fg, bg)
      const notes = [bc.note, ratio !== null && ratio < 4 ? 'The bar and background colours are close. Scanners need dark bars on a light background.' : '', 'Print a test and scan it before a large run.'].filter(Boolean)
      return { type: 'files', files: out, preview: true, note: notes.join(' ') }
    },
  },
]
