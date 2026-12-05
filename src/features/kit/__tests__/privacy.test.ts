import { describe, expect, it } from 'vitest'
import * as p from '../specs/privacy'
import catalog from '../catalog/privacy'
import { KitError } from '../types'

const enc = new TextEncoder()
const run = (slug: string, ctx: { text?: string; files?: File[]; opts?: Record<string, string | number | boolean> }) =>
  p.SPECS.find((s) => s.slug === slug)!.run({ text: ctx.text ?? '', text2: '', files: ctx.files ?? [], opts: ctx.opts ?? {} })

// ---- a tiny little-endian TIFF writer, enough to build real EXIF blocks for the parser
type Entry = [tag: number, type: 2 | 3 | 4 | 5, value: string | number[]]
function tiff(ifd0: Entry[], exif: Entry[], gps: Entry[]): Uint8Array {
  const ifdSize = (n: number) => 2 + 12 * n + 4
  const all0 = [...ifd0, [0x8769, 4, [0]] as Entry, [0x8825, 4, [0]] as Entry]
  const off0 = 8
  const offExif = off0 + ifdSize(all0.length)
  const offGps = offExif + ifdSize(exif.length)
  let data = offGps + ifdSize(gps.length)
  all0[all0.length - 2][2] = [offExif]
  all0[all0.length - 1][2] = [offGps]
  const out = new Uint8Array(4096)
  const v = new DataView(out.buffer)
  out.set([0x49, 0x49, 42, 0, 8, 0, 0, 0])
  const write = (at: number, entries: Entry[]) => {
    v.setUint16(at, entries.length, true)
    entries.forEach(([tag, type, val], i) => {
      const e = at + 2 + i * 12
      const bytes: number[] = []
      let count = 0
      if (type === 2) {
        const s = enc.encode((val as string) + '\0')
        bytes.push(...s)
        count = s.length
      } else if (type === 3) {
        for (const x of val as number[]) bytes.push(x & 255, x >> 8)
        count = (val as number[]).length
      } else if (type === 4) {
        for (const x of val as number[]) bytes.push(x & 255, (x >> 8) & 255, (x >> 16) & 255, x >>> 24)
        count = (val as number[]).length
      } else {
        const nums = val as number[]
        for (const x of nums) bytes.push(x & 255, (x >> 8) & 255, (x >> 16) & 255, x >>> 24)
        count = nums.length / 2
      }
      v.setUint16(e, tag, true)
      v.setUint16(e + 2, type, true)
      v.setUint32(e + 4, count, true)
      if (bytes.length <= 4) out.set(bytes, e + 8)
      else {
        v.setUint32(e + 8, data, true)
        out.set(bytes, data)
        data += bytes.length + (bytes.length & 1)
      }
    })
  }
  write(off0, all0)
  write(offExif, exif)
  write(offGps, gps)
  return out.slice(0, data)
}

const SAMPLE_TIFF = tiff(
  [
    [0x010f, 2, 'Canon'],
    [0x0110, 2, 'EOS R6'],
    [0x0112, 3, [6]],
  ],
  [
    [0x829a, 5, [1, 250]],
    [0x829d, 5, [28, 10]],
    [0x8827, 3, [400]],
    [0x9003, 2, '2024:06:01 14:30:00'],
    [0x920a, 5, [50, 1]],
  ],
  [
    [1, 2, 'N'],
    [2, 5, [51, 1, 30, 1, 0, 1]],
    [3, 2, 'W'],
    [4, 5, [0, 1, 7, 1, 30, 1]],
  ],
)

const seg = (marker: number, body: Uint8Array) => Uint8Array.from([0xff, marker, (body.length + 2) >> 8, (body.length + 2) & 255, ...body])
const cat = (...parts: Uint8Array[]) => Uint8Array.from(parts.flatMap((x) => [...x]))
const JPEG = cat(
  Uint8Array.from([0xff, 0xd8]),
  seg(0xe0, enc.encode('JFIF\0\x01\x01\0\0\x01\0\x01\0\0')),
  seg(0xe1, cat(enc.encode('Exif\0\0'), SAMPLE_TIFF)),
  seg(0xe1, enc.encode('http://ns.adobe.com/xap/1.0/\0<x/>')),
  seg(0xe2, cat(enc.encode('ICC_PROFILE\0'), Uint8Array.from([1, 1, 9, 9]))),
  seg(0xfe, enc.encode('a comment')),
  seg(0xdb, Uint8Array.from([0, 1, 2, 3])),
  Uint8Array.from([0xff, 0xda, 0, 4, 1, 2, 0x11, 0xff, 0x00, 0x22, 0xff, 0xd9]),
  enc.encode('GAINMAP-WITH-ITS-OWN-EXIF'),
)

const chunk = (type: string, data: Uint8Array) => {
  const typed = cat(enc.encode(type), data)
  const out = new Uint8Array(12 + data.length)
  const v = new DataView(out.buffer)
  v.setUint32(0, data.length)
  out.set(typed, 4)
  v.setUint32(8 + data.length, p.crc32(typed))
  return out
}
const PNG = cat(
  Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk('IHDR', new Uint8Array(13)),
  chunk('tEXt', enc.encode('Author\0Jane')),
  chunk('eXIf', SAMPLE_TIFF),
  chunk('IDAT', Uint8Array.from([1, 2, 3])),
  chunk('IEND', new Uint8Array(0)),
)

const riff = (type: string, data: Uint8Array) => cat(enc.encode(type), Uint8Array.from([data.length & 255, (data.length >> 8) & 255, 0, 0]), data, data.length & 1 ? new Uint8Array(1) : new Uint8Array(0))
const webpBody = cat(enc.encode('WEBP'), riff('VP8X', Uint8Array.from([0x2c, 0, 0, 0, 0, 0, 0, 0, 0, 0])), riff('ICCP', Uint8Array.from([1, 2])), riff('VP8L', Uint8Array.from([9, 9, 9])), riff('EXIF', SAMPLE_TIFF), riff('XMP ', enc.encode('<x/>')))
const WEBP = cat(enc.encode('RIFF'), Uint8Array.from([webpBody.length & 255, (webpBody.length >> 8) & 255, 0, 0]), webpBody)

const has = (b: Uint8Array, s: string) => new TextDecoder('latin1').decode(b).includes(s)

describe('privacy specs', () => {
  it('has a spec for every listed tool and a listing for every spec', () => {
    expect(p.SPECS.map((s) => s.slug).sort()).toEqual(catalog.map((t) => t.slug).sort())
    expect(catalog.every((t) => t.category === 'privacy' && t.short.length <= 32)).toBe(true)
  })

  it('draws unbiased random integers in range', () => {
    const seen = new Set<number>()
    for (let i = 0; i < 500; i++) seen.add(p.randomInt(3))
    expect([...seen].sort()).toEqual([0, 1, 2])
    expect(p.randomInt(1)).toBe(0)
    expect(() => p.randomInt(0)).toThrow()
    expect(p.randomString(40, 'ab')).toMatch(/^[ab]{40}$/)
  })

  it('generates passwords with every chosen class and no look-alikes', () => {
    const classes = p.passwordClasses({ lower: true, upper: true, digits: true, symbols: true, noLookalike: true })
    for (let i = 0; i < 50; i++) {
      const pw = p.generatePassword(8, classes)
      expect(pw).toHaveLength(8)
      expect(pw).toMatch(/[a-z]/)
      expect(pw).toMatch(/[A-Z]/)
      expect(pw).toMatch(/\d/)
      expect(pw).toMatch(/[^a-zA-Z0-9]/)
      expect(pw).not.toMatch(/[Il1O0o|]/)
    }
    expect(() => p.generatePassword(10, [])).toThrow(KitError)
    expect(p.entropyBits(20, 90)).toBeCloseTo(129.8, 1)
  })

  it('has a word list of at least 1,000 unique words and makes passphrases', () => {
    expect(p.WORDS.length).toBeGreaterThanOrEqual(1000)
    expect(new Set(p.WORDS).size).toBe(p.WORDS.length)
    expect(p.WORDS.every((w) => /^[a-z]{3,9}$/.test(w))).toBe(true)
    const pp = p.passphrase(5, '-', true, false)
    expect(pp.split('-')).toHaveLength(5)
    expect(pp.split('-').every((w) => /^[A-Z][a-z]+$/.test(w) && p.WORDS.includes(w.toLowerCase()))).toBe(true)
    expect(p.passphrase(4, ' ', false, true)).toMatch(/\d/)
    expect(p.passphraseBits(5, false)).toBeCloseTo(5 * Math.log2(p.WORDS.length), 6)
  })

  it('estimates password strength and spots patterns', () => {
    expect(p.estimateStrength('password').label).toBe('Very weak')
    expect(p.estimateStrength('P@ssw0rd').warnings[0]).toMatch(/most common passwords/)
    const q = p.estimateStrength('qwerty2024!')
    expect(q.label).toBe('Very weak')
    expect(q.warnings.join(' ')).toMatch(/year/)
    expect(p.estimateStrength('aaaaaaaaaaaaaaaa').bits).toBeLessThan(15)
    const phrase = p.estimateStrength('tiger lamp river cloud')
    expect(phrase.warnings).toEqual([])
    expect(phrase.bits).toBeGreaterThan(p.estimateStrength('tiger lamp river').bits)
    expect(p.estimateStrength('correct horse battery staple').warnings.some((w) => /dictionary word/.test(w))).toBe(false)
    expect(p.estimateStrength('Purple-Heron-Quartz-Maple').bits).toBeGreaterThan(60)
    expect(p.estimateStrength('password password password').warnings.length).toBeGreaterThan(0)
    const strong = p.estimateStrength('x7#Kp2$mQ9vL!r4Z')
    expect(strong.label).toBe('Very strong')
    expect(strong.bits).toBeCloseTo(16 * Math.log2(95), 6)
    expect(p.poolSize('aB3!')).toBe(95)
    expect(p.crackTime(0.5)).toBe('instantly')
    expect(p.crackTime(7200)).toBe('about 2 hours')
    expect(p.crackTime(1e30)).toBe('longer than the age of the universe')
  })

  it('computes MD5 to the RFC 1321 test vectors', () => {
    const md5 = (s: string) => p.md5(enc.encode(s))
    expect(md5('')).toBe('d41d8cd98f00b204e9800998ecf8427e')
    expect(md5('a')).toBe('0cc175b9c0f1b6a831c399e269772661')
    expect(md5('abc')).toBe('900150983cd24fb0d6963f7d28e17f72')
    expect(md5('message digest')).toBe('f96b697d7cb7938d525a2f31aaf161d0')
    expect(md5('abcdefghijklmnopqrstuvwxyz')).toBe('c3fcd3d76192e4007dfb496cca67e13b')
    expect(md5('12345678901234567890123456789012345678901234567890123456789012345678901234567890')).toBe('57edf4a22be3c955ac49da2e2107b67a')
    expect(md5('The quick brown fox jumps over the lazy dog')).toBe('9e107d9d372bb6826bd81d3542a419d6')
  })

  it('computes SHA hashes through Web Crypto', async () => {
    expect(await p.hashBytes('SHA-1', enc.encode('abc'))).toBe('a9993e364706816aba3e25717850c26c9cd0d89d')
    expect(await p.hashBytes('SHA-256', enc.encode('abc'))).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')
    const out = await run('hash-generator', { text: 'abc', opts: { upper: true } })
    expect(out.type === 'rows' && out.rows.map(([k]) => k)).toEqual(['MD5', 'SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'])
    expect(out.type === 'rows' && out.rows[0][1]).toBe('900150983CD24FB0D6963F7D28E17F72')
  })

  it('encrypts and decrypts text, refusing a wrong password or tampering', async () => {
    const sealed = await p.encryptText('Meet at 7 ü 🚀', 'correct horse', 1000)
    const bytes = p.base64ToBytes(sealed)
    expect(bytes[0]).toBe(1)
    expect(bytes.length).toBe(1 + 16 + 12 + enc.encode('Meet at 7 ü 🚀').length + 16)
    expect(await p.decryptText(sealed, 'correct horse', 1000)).toBe('Meet at 7 ü 🚀')
    await expect(p.decryptText(sealed, 'wrong', 1000)).rejects.toThrow(/Wrong password/)
    bytes[bytes.length - 1] ^= 1
    await expect(p.decryptText(p.bytesToBase64(bytes), 'correct horse', 1000)).rejects.toThrow(/Wrong password/)
    expect(await p.encryptText('x', 'pw', 1000)).not.toBe(await p.encryptText('x', 'pw', 1000))
    await expect(p.decryptText('AAAA', 'pw')).rejects.toThrow(/too short/)
    await expect(p.encryptText('x', '')).rejects.toThrow(/Type a password/)
  })

  it('uses 250,000 PBKDF2 rounds by default', async () => {
    expect(p.KDF_ITERATIONS).toBe(250000)
    const sealed = await p.encryptText('default rounds', 'pw')
    await expect(p.decryptText(sealed, 'pw', 1000)).rejects.toThrow(/Wrong password/)
    expect(await p.decryptText(sealed, 'pw')).toBe('default rounds')
  })

  it('encrypts files with the name inside, and restores both', async () => {
    const data = Uint8Array.from({ length: 5000 }, (_, i) => i % 251)
    const sealed = await p.encryptFileBytes('report é.pdf', data, 'pw', 1000)
    expect(new TextDecoder().decode(sealed.subarray(0, 4))).toBe('PXE1')
    expect(has(sealed, 'report')).toBe(false)
    const back = await p.decryptFileBytes(sealed, 'pw', 1000)
    expect(back.name).toBe('report é.pdf')
    expect([...back.data]).toEqual([...data])
    await expect(p.decryptFileBytes(sealed, 'nope', 1000)).rejects.toThrow(/Wrong password/)
    await expect(p.decryptFileBytes(enc.encode('not ours at all, really'), 'pw', 1000)).rejects.toThrow(/not encrypted with Encrypt File/)
  })

  it('reads EXIF from JPEG, PNG and WebP', () => {
    for (const file of [JPEG, PNG, WEBP]) {
      const { tiff: t } = p.findExif(file)
      const parsed = p.parseTiff(t!)!
      const { rows, gps } = p.describeExif(parsed)
      const get = (k: string) => rows.find(([n]) => n === k)?.[1]
      expect(get('Camera make')).toBe('Canon')
      expect(get('Camera model')).toBe('EOS R6')
      expect(get('Exposure time')).toBe('1/250 s')
      expect(get('Aperture')).toBe('f/2.8')
      expect(get('ISO')).toBe('400')
      expect(get('Focal length')).toBe('50 mm')
      expect(get('Date taken')).toBe('2024:06:01 14:30:00')
      expect(get('Orientation')).toBe('Rotated 90° clockwise')
      expect(gps!.lat).toBeCloseTo(51.5, 6)
      expect(gps!.lon).toBeCloseTo(-(7 / 60 + 30 / 3600), 6)
    }
    expect(p.findExif(JPEG).other).toEqual(['XMP metadata', 'JPEG comment'])
    expect(p.findExif(PNG).other).toEqual(['tEXt text "Author"'])
    expect(p.imageKind(enc.encode('GIF89a'))).toBe('unknown')
    expect(p.parseTiff(enc.encode('garbage!'))).toBeNull()
  })

  it('strips JPEG metadata losslessly and keeps orientation and ICC', () => {
    const r = p.stripJpeg(JPEG, true, true)
    expect(r.removed).toEqual(['EXIF (camera, date, GPS)', 'XMP', 'Comment', '25 bytes after the image (such as an HDR gain map, depth map or preview)'])
    expect(has(r.bytes, 'Canon')).toBe(false)
    expect(has(r.bytes, 'GAINMAP')).toBe(false)
    expect(has(r.bytes, 'ICC_PROFILE')).toBe(true)
    expect(has(r.bytes, 'JFIF')).toBe(true)
    // the scan data is copied byte for byte
    expect([...r.bytes.slice(-12)]).toEqual([0xff, 0xda, 0, 4, 1, 2, 0x11, 0xff, 0x00, 0x22, 0xff, 0xd9])
    const left = p.parseTiff(p.findExif(r.bytes).tiff!)!
    expect(left.ifd0.get(0x0112)).toBe(6)
    expect(left.ifd0.size).toBe(1)
    expect(left.gps.size).toBe(0)
    const bare = p.stripJpeg(JPEG, false, false)
    expect(p.findExif(bare.bytes).tiff).toBeNull()
    expect(bare.removed).toContain('ICC colour profile')
  })

  it('strips PNG and WebP metadata and keeps the files valid', () => {
    const png = p.stripPng(PNG, true, true)
    expect(png.removed).toEqual(['Text fields (author, software, comments)', 'EXIF (camera, date, GPS)'])
    expect(has(png.bytes, 'Jane')).toBe(false)
    expect(has(png.bytes, 'IDAT')).toBe(true)
    expect(p.parseTiff(p.findExif(png.bytes).tiff!)!.ifd0.get(0x0112)).toBe(6)
    // every chunk CRC still checks out
    for (let o = 8; o < png.bytes.length; ) {
      const v = new DataView(png.bytes.buffer, png.bytes.byteOffset)
      const len = v.getUint32(o)
      expect(v.getUint32(o + 8 + len)).toBe(p.crc32(png.bytes.subarray(o + 4, o + 8 + len)))
      o += 12 + len
    }
    const webp = p.stripWebp(WEBP, false, false)
    expect(webp.removed).toEqual(['ICC colour profile', 'EXIF (camera, date, GPS)', 'XMP'])
    expect(p.findExif(webp.bytes).tiff).toBeNull()
    const v = new DataView(webp.bytes.buffer, webp.bytes.byteOffset)
    expect(v.getUint32(4, true)).toBe(webp.bytes.length - 8)
    expect(webp.bytes[20] & 0x2c).toBe(0) // VP8X flags for ICC, EXIF and XMP cleared
    const kept = p.stripWebp(WEBP, true, true)
    expect(kept.bytes[20] & 0x28).toBe(0x28)
    expect(p.parseTiff(p.findExif(kept.bytes).tiff!)!.ifd0.get(0x0112)).toBe(6)
  })

  it('computes CRC-32', () => {
    expect(p.crc32(enc.encode('123456789'))).toBe(0xcbf43926)
  })

  it('redacts emails, phones, cards, IPs and links but not dates or short numbers', () => {
    const src = 'Mail jane.doe@example.com or call +44 20 7946 0958 / (555) 123-4567. Card 4111 1111 1111 1111, IP 203.0.113.42 and fe80::1. On 2025-03-14 order 12345 see https://x.example.com/t/1.'
    const all = { emails: true, phones: true, cards: true, ips: true, urls: true }
    const r = p.redact(src, { ...all, style: 'label' })
    expect(r.text).toBe('Mail [EMAIL] or call [PHONE] / [PHONE]. Card [CARD], IP [IP] and [IP]. On 2025-03-14 order 12345 see [URL].')
    expect(r.counts).toEqual({ email: 1, phone: 2, card: 1, ip: 2, url: 1 })
    expect(p.redact('a@b.co', { ...all, style: 'block' }).text).toBe('█'.repeat(6))
    expect(p.redact('a@b.co', { ...all, style: 'redacted' }).text).toBe('[REDACTED]')
    expect(p.redact('a@b.co', { ...all, emails: false, style: 'label' }).text).toBe('a@b.co')
  })

  it('does not label Social Security numbers or long ID numbers as phones', () => {
    const all = { emails: true, phones: true, cards: true, ips: true, urls: true }
    expect(p.redact('SSN 123-45-6789 on file', { ...all, style: 'label' }).text).toBe('SSN 123-45-6789 on file')
    expect(p.redact('Account 12345678901 closed', { ...all, style: 'label' }).text).toBe('Account 12345678901 closed')
    expect(p.redact('Call 5551234567 now', { ...all, style: 'label' }).text).toBe('Call [PHONE] now')
  })

  it('makes TOTP codes that match RFC 4226 and RFC 6238', async () => {
    const key = p.base32Decode('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ')
    expect(new TextDecoder().decode(key)).toBe('12345678901234567890')
    expect(await p.hotp(key, 0)).toBe('755224')
    expect(await p.hotp(key, 1)).toBe('287082')
    expect(await p.hotp(key, Math.floor(59 / 30), 8)).toBe('94287082')
    expect(await p.hotp(key, Math.floor(1111111109 / 30), 8)).toBe('07081804')
    expect(await p.hotp(enc.encode('12345678901234567890123456789012'), 1, 8, 'SHA-256')).toBe('46119246')
    expect(await p.hotp(enc.encode('1234567890123456789012345678901234567890123456789012345678901234'), 1, 8, 'SHA-512')).toBe('90693936')
    expect(p.base32Decode('gezd gnbv')).toEqual(p.base32Decode('GEZDGNBV'))
    expect(() => p.base32Decode('ABC1')).toThrow(/cannot appear/)
    const o = p.readOtpInput('otpauth://totp/Acme:jane?secret=GEZDGNBV&digits=8&period=60&algorithm=SHA256', 6, 30, 'SHA-1')
    expect(o).toMatchObject({ secret: 'GEZDGNBV', digits: 8, period: 60, alg: 'SHA-256', label: 'Acme:jane' })
  })

  it('runs file specs end to end', async () => {
    const f = new File([Uint8Array.from(enc.encode('abc'))], 'a.txt')
    const sum = await run('file-checksum', { files: [f], opts: { alg: 'SHA-256', expected: 'BA7816BF8F01CFEA414140DE5DAE2223B00361A396177A9CB410FF61F20015AD  a.txt' } })
    expect(sum.type === 'table' && sum.body[0]).toEqual(['a.txt', '3 B', 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad', 'Yes, it matches'])
    const bad = await run('file-checksum', { files: [f], opts: { alg: 'MD5', expected: 'ffff' } })
    expect(bad.type === 'table' && bad.body[0][3]).toBe('NO MATCH')
    const ex = await run('exif-viewer', { files: [new File([JPEG], 'p.jpg')] })
    expect(ex.type === 'rows' && ex.headline).toBe('This photo records where it was taken')
    const none = await run('exif-viewer', { files: [new File([p.stripPng(PNG, true, false).bytes.slice()], 'p.png')] })
    expect(none.type).toBe('empty')
    const clean = await run('exif-remover', { files: [new File([JPEG], 'holiday.jpg')], opts: { orient: true, icc: true } })
    expect(clean.type === 'files' && clean.files[0].name).toBe('holiday-clean.jpg')
  })
})
