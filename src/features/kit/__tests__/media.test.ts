import { describe, expect, it } from 'vitest'
import {
  applyFades, encodeWav, fmtTime, frameDelays, frameTimes, gifFrame, gifHeader, limit, lzwEncode, makeNoise, mixToMono, mulberry32, palette676, parseTime,
  peakOf, quantize676, reverseChannels, sliceChannels, sniffContainer, sniffSampleRate, subBlocks, waveformPeaks, SPECS,
} from '../specs/media'
import catalog from '../catalog/media'

const f32 = (a: number[]) => Float32Array.from(a)
const bytes = (...parts: (string | number[])[]) => Uint8Array.from(parts.flatMap((p) => (typeof p === 'string' ? [...p].map((c) => c.charCodeAt(0)) : p)))

/** Reference GIF LZW decoder, written from the spec, to check the encoder round-trips. */
function lzwDecode(data: Uint8Array, minCodeSize: number): number[] {
  const clear = 1 << minCodeSize
  const eoi = clear + 1
  let size = minCodeSize + 1
  let dict: number[][] = []
  const reset = () => {
    dict = Array.from({ length: clear }, (_, i) => [i])
    dict.push([], [])
    size = minCodeSize + 1
  }
  reset()
  const out: number[] = []
  let prev: number[] | null = null
  let acc = 0
  let nbits = 0
  let pos = 0
  for (;;) {
    while (nbits < size) {
      if (pos >= data.length) return out
      acc |= data[pos++] << nbits
      nbits += 8
    }
    const code = acc & ((1 << size) - 1)
    acc >>>= size
    nbits -= size
    if (code === clear) {
      reset()
      prev = null
      continue
    }
    if (code === eoi) return out
    let entry: number[]
    if (code < dict.length) entry = dict[code]
    else if (prev) entry = [...prev, prev[0]]
    else throw new Error('bad code')
    out.push(...entry)
    if (prev) dict.push([...prev, entry[0]])
    prev = entry
    if (dict.length === 1 << size && size < 12) size++
  }
}

describe('media specs', () => {
  it('has a spec for every listed tool and a listing for every spec', () => {
    expect(SPECS.map((s) => s.slug).sort()).toEqual(catalog.map((t) => t.slug).sort())
    expect(catalog.every((t) => t.category === 'media' && t.short.length <= 32)).toBe(true)
  })

  it('writes a correct 16-bit PCM WAV header and samples', () => {
    const buf = encodeWav([f32([0, 1, -1, 0.5]), f32([2, -2, 0, -0.5])], 44100)
    const v = new DataView(buf)
    const tag = (o: number) => String.fromCharCode(...new Uint8Array(buf, o, 4))
    expect(buf.byteLength).toBe(44 + 4 * 2 * 2)
    expect(tag(0)).toBe('RIFF')
    expect(v.getUint32(4, true)).toBe(36 + 16)
    expect(tag(8)).toBe('WAVE')
    expect(tag(12)).toBe('fmt ')
    expect(v.getUint32(16, true)).toBe(16)
    expect(v.getUint16(20, true)).toBe(1)
    expect(v.getUint16(22, true)).toBe(2)
    expect(v.getUint32(24, true)).toBe(44100)
    expect(v.getUint32(28, true)).toBe(176400)
    expect(v.getUint16(32, true)).toBe(4)
    expect(v.getUint16(34, true)).toBe(16)
    expect(tag(36)).toBe('data')
    expect(v.getUint32(40, true)).toBe(16)
    // interleaved L R L R, clamped
    const s = Array.from({ length: 8 }, (_, i) => v.getInt16(44 + i * 2, true))
    expect(s).toEqual([0, 32767, 32767, -32768, -32768, 0, 16384, -16384])
    expect(new Uint8Array(buf, 44, 4)).toEqual(Uint8Array.from([0, 0, 0xff, 0x7f]))
  })

  it('reads sample rates from file headers', () => {
    expect(sniffSampleRate(new Uint8Array(encodeWav([f32([0, 0])], 22050)))).toBe(22050)
    const flac = new Uint8Array(42)
    flac.set(bytes('fLaC', [0, 0, 0, 34]))
    // 44100 = 0x0AC44 in the top 20 bits of bytes 18..20
    flac.set([0x0a, 0xc4, 0x42], 18)
    expect(sniffSampleRate(flac)).toBe(44100)
    expect(sniffSampleRate(bytes([0xff, 0xfb, 0x90, 0x64], [0, 0, 0, 0, 0, 0, 0, 0]))).toBe(44100) // MPEG-1 layer III
    expect(sniffSampleRate(bytes([0xff, 0xf3, 0x84, 0x64], [0, 0, 0, 0, 0, 0, 0, 0]))).toBe(24000) // MPEG-2, index 1
    const id3 = bytes('ID3', [3, 0, 0, 0, 0, 0, 4], [0, 0, 0, 0], [0xff, 0xfb, 0x94, 0x64], [0, 0, 0, 0])
    expect(sniffSampleRate(id3)).toBe(48000)
    expect(sniffSampleRate(bytes('OggS', new Array(24).fill(0), 'OpusHead', [1, 2]))).toBe(48000)
    const vorbis = bytes('OggS', new Array(24).fill(0), [1], 'vorbis', [0, 0, 0, 0, 2], [0x44, 0xac, 0, 0], [0, 0, 0, 0])
    expect(sniffSampleRate(vorbis)).toBe(44100)
    expect(sniffSampleRate(bytes('nothing to see here'))).toBeNull()
  })

  it('names containers from their first bytes', () => {
    expect(sniffContainer(new Uint8Array(encodeWav([f32([0])], 8000)))).toBe('WAV')
    expect(sniffContainer(bytes([0, 0, 0, 0x20], 'ftypisom', [0, 0, 0, 0]))).toBe('MPEG-4 (MP4)')
    expect(sniffContainer(bytes([0, 0, 0, 0x20], 'ftypM4A ', [0, 0, 0, 0]))).toBe('MPEG-4 audio (M4A)')
    expect(sniffContainer(bytes([0, 0, 0, 0x14], 'ftypqt  ', [0, 0, 0, 0]))).toBe('QuickTime (MOV)')
    expect(sniffContainer(bytes([0x1a, 0x45, 0xdf, 0xa3], [0x9f, 0x42, 0x82, 0x84], 'webm', [0, 0]))).toBe('WebM')
    expect(sniffContainer(bytes('ID3', new Array(12).fill(0)))).toBe('MP3')
    expect(sniffContainer(bytes([0xff, 0xf1, 0x50, 0x80], new Array(10).fill(0)))).toBe('AAC (ADTS)')
    expect(sniffContainer(bytes('FORM', [0, 0, 0, 0], 'AIFF', [0, 0]))).toBe('AIFF')
    expect(sniffContainer(bytes('hello world, plain text'))).toBeNull()
  })

  it('formats and parses times', () => {
    expect(fmtTime(0)).toBe('0:00.0')
    expect(fmtTime(75.25)).toBe('1:15.3')
    expect(fmtTime(59.96)).toBe('1:00.0')
    expect(fmtTime(3723.5)).toBe('1:02:03.5')
    expect(fmtTime(75, 0)).toBe('1:15')
    expect(fmtTime(Infinity)).toBe('unknown')
    expect(parseTime('90')).toBe(90)
    expect(parseTime('1:30')).toBe(90)
    expect(parseTime('1:02:03.5')).toBe(3723.5)
    expect(parseTime('12,5s')).toBe(12.5)
    expect(parseTime('')).toBeNull()
    expect(parseTime('a minute')).toBeNull()
  })

  it('slices, fades, reverses and mixes', () => {
    const ch = f32([0, 1, 2, 3, 4, 5, 6, 7, 8, 9])
    expect([...sliceChannels([ch], 10, 0.2, 0.5)[0]]).toEqual([2, 3, 4])
    expect([...sliceChannels([ch], 10, 0.8, null)[0]]).toEqual([8, 9])
    expect(() => sliceChannels([ch], 10, 0.5, 0.2)).toThrow(/after the start/)
    expect(() => sliceChannels([ch], 10, 5, null)).toThrow(/past the end/)
    const faded = applyFades([f32(new Array(10).fill(1))], 10, 0.4, 0.2)[0]
    expect([...faded]).toEqual([0, 0.25, 0.5, 0.75, 1, 1, 1, 1, 0.5, 0])
    // fades longer than the clip are shared out
    expect([...applyFades([f32([1, 1, 1, 1])], 1, 10, 10)[0]]).toEqual([0, 0.5, 0.5, 0])
    expect([...reverseChannels([f32([1, 2, 3])])[0]]).toEqual([3, 2, 1])
    expect([...mixToMono([f32([1, 0]), f32([0, -1])])]).toEqual([0.5, -0.5])
    expect(peakOf([f32([0.2, -0.9]), f32([0.5])])).toBeCloseTo(0.9)
  })

  it('limits peaks without touching quiet audio', () => {
    const ceiling = 10 ** (-1 / 20)
    const quiet = f32([0.1, -0.2, 0.3])
    const q = limit([quiet], 44100, ceiling)
    expect(q.limited).toBe(0)
    expect([...q.out[0]]).toEqual([...quiet])
    const loud = f32(Array.from({ length: 4410 }, (_, i) => 1.8 * Math.sin(i / 5)))
    const r = limit([loud, loud.map((s) => s * 0.5)], 44100, ceiling)
    expect(peakOf(r.out)).toBeLessThanOrEqual(ceiling + 1e-6)
    expect(r.limited).toBeGreaterThan(0)
  })

  it('makes white, pink and brown noise with the expected tilt', () => {
    const n = 44100
    const roughness = (x: Float32Array) => {
      let d = 0
      let e = 0
      for (let i = 1; i < x.length; i++) {
        d += (x[i] - x[i - 1]) ** 2
        e += x[i] ** 2
      }
      return d / e
    }
    const white = makeNoise('white', n, 44100, 0.5, mulberry32(1))
    const pink = makeNoise('pink', n, 44100, 0.5, mulberry32(1))
    const brown = makeNoise('brown', n, 44100, 0.5, mulberry32(1))
    for (const x of [white, pink, brown]) {
      expect(x.length).toBe(n)
      expect(peakOf([x])).toBeCloseTo(0.5, 5)
      expect(x[0]).toBe(0)
    }
    expect(roughness(white)).toBeGreaterThan(roughness(pink))
    expect(roughness(pink)).toBeGreaterThan(roughness(brown))
    expect(roughness(white)).toBeCloseTo(2, 0)
  })

  it('picks frame times and GIF delays', () => {
    expect(frameTimes(10, 'count', 4)).toEqual([1.25, 3.75, 6.25, 8.75])
    expect(frameTimes(10, 'every', 3)).toEqual([0, 3, 6, 9])
    expect(frameTimes(1, 'count', 1)).toEqual([0.5])
    expect(frameTimes(0, 'count', 5)).toEqual([])
    expect(frameDelays(3, 10)).toEqual([10, 10, 10])
    const d = frameDelays(15, 15)
    expect(d.reduce((a, b) => a + b, 0)).toBe(100)
    expect(d.every((x) => x === 6 || x === 7)).toBe(true)
  })

  it('draws waveform peaks per column', () => {
    const { min, max } = waveformPeaks(f32([0.1, -0.5, 0.9, -0.2, 0, 0.3]), 3)
    expect([...min].map((x) => +x.toFixed(2))).toEqual([-0.5, -0.2, 0])
    expect([...max].map((x) => +x.toFixed(2))).toEqual([0.1, 0.9, 0.3])
  })

  it('quantises to the 6x7x6 palette', () => {
    const pal = palette676()
    expect(pal.length).toBe(768)
    expect([...pal.subarray(210 * 3, 210 * 3 + 3)]).toEqual([255, 0, 0])
    expect([...pal.subarray(251 * 3, 251 * 3 + 3)]).toEqual([255, 255, 255])
    const px = Uint8Array.from([255, 0, 0, 255, 255, 255, 255, 255, 0, 0, 0, 255])
    expect([...quantize676(px, 3, 1, true)]).toEqual([210, 251, 0])
    // mid grey: nearest level without dithering, an even mix of two levels with it
    const grey = new Uint8Array(16 * 4).fill(128)
    const flat = quantize676(grey, 4, 4, false)
    expect(new Set(flat).size).toBe(1)
    const dith = quantize676(grey, 4, 4, true)
    const redLevels = [...dith].map((i) => Math.floor(i / 42))
    expect(redLevels.reduce((a, b) => a + b, 0) / 16).toBe(2.5)
  })

  it('LZW-encodes so that a GIF decoder gets the same pixels back', () => {
    const rand = mulberry32(7)
    const cases = [
      new Uint8Array(0),
      Uint8Array.from([7]),
      new Uint8Array(1000).fill(3),
      Uint8Array.from({ length: 50000 }, () => Math.floor(rand() * 256)), // forces dictionary resets
      Uint8Array.from({ length: 20000 }, (_, i) => (i * 7) % 13),
    ]
    for (const c of cases) expect(lzwDecode(lzwEncode(c, 8), 8)).toEqual([...c])
    // known encoding of 0 0 0: codes clear(256), 0, 258 (the pair 0 0), eoi(257), 9 bits each, LSB first
    expect([...lzwEncode(Uint8Array.from([0, 0, 0]), 8)]).toEqual([0x00, 0x01, 0x08, 0x0c, 0x08])
  })

  it('writes a valid GIF89a header, frame and sub-blocks', () => {
    const head = gifHeader(2, 1, palette676(), true)
    expect(String.fromCharCode(...head.subarray(0, 6))).toBe('GIF89a')
    expect([...head.subarray(6, 13)]).toEqual([2, 0, 1, 0, 0xf7, 0, 0])
    expect(head.length).toBe(13 + 768 + 19)
    expect(String.fromCharCode(...head.subarray(13 + 768 + 3, 13 + 768 + 14))).toBe('NETSCAPE2.0')
    expect(gifHeader(2, 1, palette676(), false).length).toBe(13 + 768)
    const frame = gifFrame(Uint8Array.from([210, 251]), 2, 1, 7)
    expect([...frame.subarray(0, 8)]).toEqual([0x21, 0xf9, 0x04, 0x04, 7, 0, 0, 0])
    expect([...frame.subarray(8, 19)]).toEqual([0x2c, 0, 0, 0, 0, 2, 0, 1, 0, 0, 8])
    const len = frame[19]
    expect(lzwDecode(frame.subarray(20, 20 + len), 8)).toEqual([210, 251])
    expect(frame[20 + len]).toBe(0)
    const big = subBlocks(new Uint8Array(600).fill(1))
    expect([big[0], big[256], big[512], big[big.length - 1]]).toEqual([255, 255, 90, 0])
    expect(big.length).toBe(600 + 3 + 1)
  })
})

describe('media info sample rate', () => {
  it('does not read an MP3 rate out of a WebM (video-only) file', async () => {
    const { sniffSampleRate } = await import('../specs/media')
    // EBML header of a WebM file followed by bytes that happen to look like an MP3 frame sync
    const webm = new Uint8Array([0x1a, 0x45, 0xdf, 0xa3, 0x9f, 0x42, 0x86, 0x81, 0x01, 0x00, 0x00, 0x00, 0xff, 0xfb, 0x90, 0x00, 0x00, 0x00])
    expect(sniffSampleRate(webm)).toBeNull()
  })
})
