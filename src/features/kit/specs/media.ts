import { KitError, bool, num, str, type KitField, type KitOpts, type KitSpec } from '../types'

// Audio and video tools that run on the browser's own decoders: WebAudio for sound, a <video>
// element and a canvas for pictures. Everything written out (WAV, GIF, PNG, JPG) is encoded here,
// so the output never depends on what the browser can record. The pure parts sit at the top and
// are unit-tested; jsdom has no AudioContext or canvas, so the browser glue is kept thin.

type F32 = Float32Array<ArrayBuffer>

// ---------------------------------------------------------------- pure helpers (unit-tested)

/** 16-bit PCM WAV from one Float32Array per channel (samples in -1..1). */
export function encodeWav(channels: F32[], sampleRate: number): ArrayBuffer {
  const nCh = channels.length
  if (!nCh) throw new KitError('There is no audio to save.')
  const len = channels[0].length
  const dataSize = len * nCh * 2
  if (44 + dataSize > 0xffffffff) throw new KitError('The result would be over 4 GB, which is more than a WAV file can hold. Trim it or make it mono first.')
  const buf = new ArrayBuffer(44 + dataSize)
  const v = new DataView(buf)
  const tag = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)))
  tag(0, 'RIFF')
  v.setUint32(4, 36 + dataSize, true)
  tag(8, 'WAVE')
  tag(12, 'fmt ')
  v.setUint32(16, 16, true) // fmt chunk size
  v.setUint16(20, 1, true) // PCM
  v.setUint16(22, nCh, true)
  v.setUint32(24, sampleRate, true)
  v.setUint32(28, sampleRate * nCh * 2, true) // byte rate
  v.setUint16(32, nCh * 2, true) // block align
  v.setUint16(34, 16, true) // bits per sample
  tag(36, 'data')
  v.setUint32(40, dataSize, true)
  let o = 44
  for (let i = 0; i < len; i++) {
    for (let c = 0; c < nCh; c++) {
      const s = channels[c][i]
      const q = !(s === s) ? 0 : s <= -1 ? -32768 : s >= 1 ? 32767 : s < 0 ? Math.round(s * 32768) : Math.round(s * 32767)
      v.setInt16(o, q, true)
      o += 2
    }
  }
  return buf
}

const ascii = (b: Uint8Array, at: number, n: number) => String.fromCharCode(...b.subarray(at, at + n))
const indexOfAscii = (b: Uint8Array, s: string, from = 0, to = b.length) => {
  outer: for (let i = from; i <= Math.min(to, b.length) - s.length; i++) {
    for (let k = 0; k < s.length; k++) if (b[i + k] !== s.charCodeAt(k)) continue outer
    return i
  }
  return -1
}

/**
 * The sample rate written in a file's header, for WAV, FLAC, MP3, Ogg Vorbis and Opus. Browsers
 * decode to whatever rate you ask for, so reading it first is how "keep the original" can mean it.
 */
export function sniffSampleRate(b: Uint8Array): number | null {
  if (b.length < 12) return null
  if (ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 4) === 'WAVE') {
    const v = new DataView(b.buffer, b.byteOffset, b.byteLength)
    let o = 12
    while (o + 8 <= b.length) {
      const size = v.getUint32(o + 4, true)
      if (ascii(b, o, 4) === 'fmt ' && o + 16 <= b.length) return v.getUint32(o + 12, true) || null
      o += 8 + size + (size & 1)
    }
    return null
  }
  if (ascii(b, 0, 4) === 'fLaC' && b.length >= 21) {
    const r = (b[18] << 12) | (b[19] << 4) | (b[20] >> 4)
    return r || null
  }
  if (ascii(b, 0, 4) === 'OggS') {
    if (indexOfAscii(b, 'OpusHead', 0, 512) >= 0) return 48000 // Opus always decodes at 48 kHz
    const at = indexOfAscii(b, '\x01vorbis', 0, 512)
    if (at >= 0 && at + 16 <= b.length) return new DataView(b.buffer, b.byteOffset).getUint32(at + 12, true) || null
    return null
  }
  // MP3 only: a file that starts with an ID3 tag or a frame sync. Scanning other containers (WebM,
  // MP4) for a sync pattern matched their video bytes and reported sound that is not there.
  const isMp3 = ascii(b, 0, 3) === 'ID3' || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0)
  if (!isMp3) return null
  // skip an ID3v2 tag, then read the first frame header
  let o = 0
  if (ascii(b, 0, 3) === 'ID3' && b.length >= 10) o = 10 + ((b[6] & 0x7f) << 21 | (b[7] & 0x7f) << 14 | (b[8] & 0x7f) << 7 | (b[9] & 0x7f)) + (b[5] & 0x10 ? 10 : 0)
  for (let i = o; i < Math.min(b.length - 4, o + 65536); i++) {
    if (b[i] !== 0xff || (b[i + 1] & 0xe0) !== 0xe0) continue
    const version = (b[i + 1] >> 3) & 3 // 3 MPEG-1, 2 MPEG-2, 0 MPEG-2.5
    const layer = (b[i + 1] >> 1) & 3
    const bitrate = b[i + 2] >> 4
    const rateIdx = (b[i + 2] >> 2) & 3
    if (version === 1 || layer === 0 || bitrate === 0 || bitrate === 15 || rateIdx === 3) continue
    const base = [44100, 48000, 32000][rateIdx]
    return version === 3 ? base : version === 2 ? base / 2 : base / 4
  }
  return null
}

/** A plain name for the container, read from the first bytes, not from the file name. */
export function sniffContainer(b: Uint8Array): string | null {
  if (b.length < 12) return null
  const h4 = ascii(b, 0, 4)
  if (h4 === 'RIFF') return ascii(b, 8, 4) === 'WAVE' ? 'WAV' : ascii(b, 8, 4) === 'AVI ' ? 'AVI' : 'RIFF'
  if (h4 === 'fLaC') return 'FLAC'
  if (h4 === 'OggS') {
    if (indexOfAscii(b, 'OpusHead', 0, 512) >= 0) return 'Ogg Opus'
    if (indexOfAscii(b, 'vorbis', 0, 512) >= 0) return 'Ogg Vorbis'
    if (indexOfAscii(b, 'theora', 0, 512) >= 0) return 'Ogg Theora'
    return 'Ogg'
  }
  if (h4 === 'FORM' && /^AIF[FC]$/.test(ascii(b, 8, 4))) return 'AIFF'
  if (ascii(b, 4, 4) === 'ftyp') {
    const brand = ascii(b, 8, 4)
    if (brand === 'M4A ' || brand === 'M4B ') return 'MPEG-4 audio (M4A)'
    if (brand === 'qt  ') return 'QuickTime (MOV)'
    if (brand.startsWith('3g')) return '3GP'
    if (brand.startsWith('heic') || brand === 'mif1') return 'HEIF image'
    return 'MPEG-4 (MP4)'
  }
  if (b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3) return indexOfAscii(b, 'webm', 0, 64) >= 0 ? 'WebM' : 'Matroska (MKV)'
  if (ascii(b, 0, 5) === '#!AMR') return 'AMR'
  if (ascii(b, 0, 3) === 'ID3') return 'MP3'
  if (b[0] === 0xff && (b[1] & 0xf6) === 0xf0) return 'AAC (ADTS)'
  if (b[0] === 0xff && (b[1] & 0xe0) === 0xe0 && ((b[1] >> 1) & 3) !== 0) return 'MP3'
  return null
}

/** Seconds as "1:05.3", "1:02:03.0" or, with 0 decimals, "1:05". */
export function fmtTime(sec: number, decimals = 1): string {
  if (!Number.isFinite(sec) || sec < 0) return 'unknown'
  const f = 10 ** decimals
  const total = Math.round(sec * f) / f
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total - h * 3600 - m * 60
  const ss = s.toFixed(decimals).padStart(decimals ? 3 + decimals : 2, '0')
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`
}

/** "90", "90.5", "1:30" or "1:02:03.5" to seconds. Empty or unreadable gives null. */
export function parseTime(raw: string): number | null {
  const t = raw.trim().replace(',', '.').replace(/s$/i, '')
  if (!t) return null
  if (!/^\d+(:\d{1,2}){0,2}(\.\d+)?$/.test(t)) return null
  return t.split(':').reduce((acc, part) => acc * 60 + Number(part), 0)
}

export const fmtBytes = (n: number) =>
  n < 1024 ? `${n} B` : n < 1024 ** 2 ? `${(n / 1024).toFixed(1)} KB` : n < 1024 ** 3 ? `${(n / 1024 ** 2).toFixed(1)} MB` : `${(n / 1024 ** 3).toFixed(2)} GB`

/** Peak level in dBFS, "-inf" for silence. */
export const dbfs = (peak: number) => (peak > 0 ? `${(20 * Math.log10(peak)).toFixed(1)} dBFS` : 'silent')

export function peakOf(chs: F32[]): number {
  let p = 0
  for (const c of chs) for (let i = 0; i < c.length; i++) p = Math.max(p, Math.abs(c[i]))
  return p
}

export function mixToMono(chs: F32[]): F32 {
  const out = new Float32Array(chs[0].length)
  for (const c of chs) for (let i = 0; i < out.length; i++) out[i] += c[i] / chs.length
  return out
}

/** The part between `start` and `end` seconds (end 0 or null means to the end). */
export function sliceChannels(chs: F32[], rate: number, start: number, end: number | null): F32[] {
  const len = chs[0].length
  const s = Math.min(len, Math.max(0, Math.round(start * rate)))
  const e = end ? Math.min(len, Math.max(0, Math.round(end * rate))) : len
  if (e <= s) throw new KitError(start * rate >= len ? `The start is past the end of the audio, which is ${fmtTime(len / rate)} long.` : 'The end must come after the start.')
  return chs.map((c) => c.slice(s, e))
}

/** Linear fade in and out, in place. Fades longer than the clip share it in proportion. */
export function applyFades(chs: F32[], rate: number, fadeIn: number, fadeOut: number): F32[] {
  const len = chs[0].length
  let fi = Math.max(0, Math.round(fadeIn * rate))
  let fo = Math.max(0, Math.round(fadeOut * rate))
  if (fi + fo > len) {
    const k = len / (fi + fo)
    fi = Math.floor(fi * k)
    fo = Math.floor(fo * k)
  }
  for (const c of chs) {
    for (let i = 0; i < fi; i++) c[i] *= i / fi
    for (let i = 0; i < fo; i++) c[len - 1 - i] *= i / fo
  }
  return chs
}

export function reverseChannels(chs: F32[]): F32[] {
  return chs.map((c) => c.slice().reverse())
}

export function applyGain(chs: F32[], gain: number): F32[] {
  return chs.map((c) => c.map((s) => s * gain))
}

/**
 * A peak limiter: instant attack, 50 ms release, linked across channels. No sample comes out
 * louder than `ceiling`. Returns how many samples it had to turn down.
 */
export function limit(chs: F32[], rate: number, ceiling: number): { out: F32[]; limited: number } {
  const len = chs[0].length
  const out = chs.map((c) => new Float32Array(c.length))
  const release = Math.exp(-1 / (0.05 * rate))
  let env = 1
  let limited = 0
  for (let i = 0; i < len; i++) {
    let pk = 0
    for (const c of chs) pk = Math.max(pk, Math.abs(c[i]))
    const need = pk > ceiling ? ceiling / pk : 1
    env = Math.min(need, 1 - (1 - env) * release)
    if (env < 1 - 1e-6) limited++
    for (let c = 0; c < chs.length; c++) out[c][i] = chs[c][i] * env
  }
  return { out, limited }
}

/** Seeded random numbers in 0..1, so tests are repeatable. */
export function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** White, pink (Paul Kellet's filter) or brown noise, peak-normalised to `volume`, with 10 ms edges. */
export function makeNoise(kind: 'white' | 'pink' | 'brown', n: number, rate: number, volume = 0.5, rand: () => number = Math.random): F32 {
  const out = new Float32Array(n)
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0
  for (let i = 0; i < n; i++) {
    const w = rand() * 2 - 1
    if (kind === 'white') out[i] = w
    else if (kind === 'pink') {
      b0 = 0.99886 * b0 + w * 0.0555179
      b1 = 0.99332 * b1 + w * 0.0750759
      b2 = 0.969 * b2 + w * 0.153852
      b3 = 0.8665 * b3 + w * 0.3104856
      b4 = 0.55 * b4 + w * 0.5329522
      b5 = -0.7616 * b5 - w * 0.016898
      out[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362
      b6 = w * 0.115926
    } else {
      last = (last + 0.02 * w) / 1.02
      out[i] = last
    }
  }
  if (kind !== 'white' && n) {
    let mean = 0
    for (let i = 0; i < n; i++) mean += out[i] / n
    for (let i = 0; i < n; i++) out[i] -= mean
  }
  const pk = peakOf([out])
  const k = pk ? volume / pk : 0
  for (let i = 0; i < n; i++) out[i] *= k
  applyFades([out], rate, 0.01, 0.01)
  return out
}

/** Times to grab frames at: every `value` seconds, or `value` frames spread evenly. */
export function frameTimes(duration: number, mode: 'every' | 'count', value: number): number[] {
  if (!(duration > 0)) return []
  const last = Math.max(0, duration - 0.001)
  if (mode === 'count') {
    const n = Math.max(1, Math.floor(value))
    return Array.from({ length: n }, (_, i) => Math.min(last, ((i + 0.5) * duration) / n))
  }
  const step = Math.max(0.04, value)
  const out: number[] = []
  for (let k = 0; k * step < duration && out.length < 100000; k++) out.push(Math.min(last, Math.round(k * step * 1000) / 1000))
  return out
}

/** GIF frame delays in hundredths of a second, carrying the rounding so the total stays true. */
export function frameDelays(n: number, fps: number): number[] {
  return Array.from({ length: n }, (_, i) => Math.round(((i + 1) * 100) / fps) - Math.round((i * 100) / fps))
}

/** min/max of each of `columns` slices of the signal, for drawing a waveform. */
export function waveformPeaks(data: Float32Array, columns: number): { min: Float32Array; max: Float32Array } {
  const min = new Float32Array(columns)
  const max = new Float32Array(columns)
  const per = data.length / columns
  for (let x = 0; x < columns; x++) {
    const a = Math.floor(x * per)
    const b = Math.max(a + 1, Math.floor((x + 1) * per))
    let lo = 0
    let hi = 0
    for (let i = a; i < b && i < data.length; i++) {
      if (data[i] < lo) lo = data[i]
      if (data[i] > hi) hi = data[i]
    }
    min[x] = lo
    max[x] = hi
  }
  return { min, max }
}

// --- GIF: a fixed 6x7x6 colour cube, ordered dithering, LZW and the GIF89a container.

/** 252 colours: 6 levels of red, 7 of green (the eye is most sensitive to it), 6 of blue. */
export function palette676(): Uint8Array {
  const p = new Uint8Array(768)
  for (let r = 0; r < 6; r++)
    for (let g = 0; g < 7; g++)
      for (let b = 0; b < 6; b++) {
        const i = (r * 42 + g * 6 + b) * 3
        p[i] = Math.round((r * 255) / 5)
        p[i + 1] = Math.round((g * 255) / 6)
        p[i + 2] = Math.round((b * 255) / 5)
      }
  return p
}

const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

/** RGBA pixels to palette676 indices, with optional 4x4 ordered dithering (stable between frames). */
export function quantize676(rgba: Uint8ClampedArray | Uint8Array, w: number, h: number, dither = true): Uint8Array {
  const out = new Uint8Array(w * h)
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const p = y * w + x
      const d = dither ? (BAYER4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5 : 0
      const r = Math.min(5, Math.max(0, Math.round((rgba[p * 4] * 5) / 255 + d)))
      const g = Math.min(6, Math.max(0, Math.round((rgba[p * 4 + 1] * 6) / 255 + d)))
      const b = Math.min(5, Math.max(0, Math.round((rgba[p * 4 + 2] * 5) / 255 + d)))
      out[p] = r * 42 + g * 6 + b
    }
  return out
}

/** A growable byte buffer. */
class Bytes {
  buf = new Uint8Array(1024)
  len = 0
  push(b: number) {
    if (this.len === this.buf.length) {
      const n = new Uint8Array(this.buf.length * 2)
      n.set(this.buf)
      this.buf = n
    }
    this.buf[this.len++] = b
  }
  out() {
    return this.buf.slice(0, this.len)
  }
}

/** GIF-flavoured LZW: variable code width from minCodeSize+1 up to 12 bits, LSB first. */
export function lzwEncode(indices: Uint8Array, minCodeSize = 8): Uint8Array {
  const clear = 1 << minCodeSize
  const eoi = clear + 1
  let next = eoi + 1
  let size = minCodeSize + 1
  let dict = new Map<number, number>()
  const out = new Bytes()
  let acc = 0
  let nbits = 0
  const emit = (code: number) => {
    acc |= code << nbits
    nbits += size
    while (nbits >= 8) {
      out.push(acc & 0xff)
      acc >>>= 8
      nbits -= 8
    }
  }
  emit(clear)
  if (indices.length) {
    let cur = indices[0]
    for (let i = 1; i < indices.length; i++) {
      const k = indices[i]
      const key = cur * 256 + k
      const hit = dict.get(key)
      if (hit !== undefined) {
        cur = hit
        continue
      }
      emit(cur)
      if (next === 4096) {
        emit(clear)
        next = eoi + 1
        size = minCodeSize + 1
        dict = new Map()
      } else {
        if (next >= 1 << size) size++
        dict.set(key, next++)
      }
      cur = k
    }
    emit(cur)
  }
  emit(eoi)
  if (nbits > 0) out.push(acc & 0xff)
  return out.out()
}

/** Splits data into GIF sub-blocks of at most 255 bytes, ending with a zero-length block. */
export function subBlocks(data: Uint8Array): Uint8Array {
  const out = new Uint8Array(data.length + Math.ceil(data.length / 255) + 1)
  let o = 0
  for (let i = 0; i < data.length; i += 255) {
    const n = Math.min(255, data.length - i)
    out[o++] = n
    out.set(data.subarray(i, i + n), o)
    o += n
  }
  out[o] = 0
  return out
}

const le16 = (n: number) => [n & 0xff, (n >> 8) & 0xff]

/** Header, logical screen, 256-entry global palette and (optionally) the endless-loop block. */
export function gifHeader(w: number, h: number, palette: Uint8Array, loop = true): Uint8Array {
  const pal = new Uint8Array(768)
  pal.set(palette.subarray(0, 768))
  const head = [...'GIF89a'].map((c) => c.charCodeAt(0))
  const screen = [...le16(w), ...le16(h), 0xf7, 0, 0]
  const loopExt = loop ? [0x21, 0xff, 0x0b, ...[...'NETSCAPE2.0'].map((c) => c.charCodeAt(0)), 0x03, 0x01, 0, 0, 0] : []
  const out = new Uint8Array(head.length + screen.length + 768 + loopExt.length)
  out.set(head, 0)
  out.set(screen, 6)
  out.set(pal, 13)
  out.set(loopExt, 13 + 768)
  return out
}

/** One frame: graphic control (delay), image descriptor, LZW data. */
export function gifFrame(indices: Uint8Array, w: number, h: number, delayCs: number): Uint8Array {
  const gce = [0x21, 0xf9, 0x04, 0x04, ...le16(delayCs), 0, 0]
  const desc = [0x2c, 0, 0, 0, 0, ...le16(w), ...le16(h), 0, 8]
  const data = subBlocks(lzwEncode(indices, 8))
  const out = new Uint8Array(gce.length + desc.length + data.length)
  out.set(gce, 0)
  out.set(desc, gce.length)
  out.set(data, gce.length + desc.length)
  return out
}

// ---------------------------------------------------------------- browser glue

const MAX_FILE = 500 * 1024 * 1024
const baseName = (name: string) => name.replace(/\.[^./\\]+$/, '') || 'audio'

function needAudio() {
  if (typeof OfflineAudioContext === 'undefined') throw new KitError('This browser cannot process audio. Try a current version of Chrome, Edge, Firefox or Safari.')
}

const clampRate = (r: number) => Math.min(192000, Math.max(8000, Math.round(r)))

type Decoded = { chs: F32[]; rate: number; sourceRate: number | null }

/** Decodes any file the browser understands, at the rate written in the file when we can read it. */
async function decode(file: File, video = false): Promise<Decoded> {
  needAudio()
  if (file.size > MAX_FILE) throw new KitError(`${file.name} is ${fmtBytes(file.size)}. Files up to 500 MB can be processed in the browser.`)
  const bytes = await file.arrayBuffer()
  const sourceRate = sniffSampleRate(new Uint8Array(bytes, 0, Math.min(bytes.byteLength, 1 << 20)))
  const rate = clampRate(sourceRate ?? 48000)
  let buf: AudioBuffer
  try {
    buf = await new OfflineAudioContext(1, 1, rate).decodeAudioData(bytes)
  } catch {
    throw new KitError(
      video
        ? `This browser could not read a sound track in ${file.name}. The video may have no sound, or its audio codec is not one this browser can decode. MP4 with AAC and WebM with Opus work almost everywhere.`
        : `This browser could not decode ${file.name}. MP3, WAV, AAC/M4A, Ogg and FLAC work in most browsers; some formats, such as WMA, do not.`,
    )
  }
  if (!buf.length) throw new KitError(`${file.name} has no audio in it.`)
  if (buf.duration > 3 * 3600) throw new KitError('That is over three hours of audio, which is more than this tab can safely hold in memory.')
  const chs: F32[] = []
  for (let c = 0; c < buf.numberOfChannels; c++) chs.push(buf.getChannelData(c))
  return { chs, rate: buf.sampleRate, sourceRate }
}

/** Renders `chs` (recorded at `fromRate`) at `toRate`, letting the browser's resampler do the work. */
async function render(chs: F32[], fromRate: number, toRate: number): Promise<F32[]> {
  if (fromRate === toRate) return chs
  const len = Math.max(1, Math.round((chs[0].length * toRate) / fromRate))
  const ctx = new OfflineAudioContext(chs.length, len, toRate)
  const b = ctx.createBuffer(chs.length, chs[0].length, fromRate)
  chs.forEach((c, i) => b.copyToChannel(c, i))
  const src = ctx.createBufferSource()
  src.buffer = b
  src.connect(ctx.destination)
  src.start()
  const out = await ctx.startRendering()
  return Array.from({ length: out.numberOfChannels }, (_, i) => out.getChannelData(i))
}

const chLabel = (n: number) => (n === 1 ? 'mono' : n === 2 ? 'stereo' : `${n} channels`)

function wavFile(chs: F32[], rate: number, name: string) {
  return { name, blob: new Blob([encodeWav(chs, rate)], { type: 'audio/wav' }) }
}

const summary = (chs: F32[], rate: number) => `${fmtTime(chs[0].length / rate)}, ${rate.toLocaleString('en-US')} Hz, ${chLabel(chs.length)}, 16-bit WAV.`

const FORMAT_FIELDS: KitField[] = [
  {
    key: 'rate',
    label: 'Sample rate',
    type: 'select',
    default: 'keep',
    options: [
      ['keep', 'Keep the original'],
      ['48000', '48,000 Hz (video)'],
      ['44100', '44,100 Hz (CD)'],
      ['22050', '22,050 Hz'],
      ['16000', '16,000 Hz (speech)'],
    ],
    help: 'Lower rates make smaller files. 16,000 Hz is plenty for voice and is what most speech-to-text services expect.',
  },
  { key: 'channels', label: 'Channels', type: 'select', default: 'keep', options: [['keep', 'Keep the original'], ['mono', 'Mix down to mono']] },
]

/** Applies the sample-rate and channel choices. */
async function shape(d: Decoded, o: KitOpts): Promise<{ chs: F32[]; rate: number }> {
  let chs = str(o, 'channels') === 'mono' && d.chs.length > 1 ? [mixToMono(d.chs)] : d.chs
  const target = str(o, 'rate') === 'keep' ? d.rate : clampRate(Number(str(o, 'rate')))
  chs = await render(chs, d.rate, target)
  return { chs, rate: target }
}

function secondsField(o: KitOpts, key: string, label: string): number | null {
  const raw = str(o, key)
  if (!raw.trim()) return null
  const t = parseTime(raw)
  if (t === null) throw new KitError(`${label} "${raw}" is not a time. Write seconds (75.5) or minutes and seconds (1:15.5).`)
  return t
}

// --- video

const AUDIO_ACCEPT = 'audio/*,.mp3,.wav,.ogg,.oga,.opus,.flac,.m4a,.aac,.aif,.aiff,.caf,.weba,.webm'
const VIDEO_ACCEPT = 'video/*,.mp4,.m4v,.mov,.webm,.mkv,.ogv'

type LoadedVideo = { v: HTMLVideoElement; done: () => void }

function waitFor(el: HTMLMediaElement, event: string, ms: number, fail: string): Promise<void> {
  return new Promise((res, rej) => {
    const timer = setTimeout(() => {
      cleanup()
      rej(new KitError(fail))
    }, ms)
    const ok = () => {
      cleanup()
      res()
    }
    const bad = () => {
      cleanup()
      rej(new KitError(fail))
    }
    const cleanup = () => {
      clearTimeout(timer)
      el.removeEventListener(event, ok)
      el.removeEventListener('error', bad)
    }
    el.addEventListener(event, ok, { once: true })
    el.addEventListener('error', bad, { once: true })
  })
}

/** An off-screen <video> with metadata loaded and a usable duration. */
async function loadVideo(file: File, needPicture = true): Promise<LoadedVideo> {
  const url = URL.createObjectURL(file)
  const v = document.createElement('video')
  v.muted = true
  v.playsInline = true
  v.preload = 'auto'
  const done = () => {
    v.removeAttribute('src')
    v.load()
    URL.revokeObjectURL(url)
  }
  try {
    const meta = waitFor(v, 'loadeddata', 30000, `This browser cannot open ${file.name}. MP4 (H.264) and WebM play almost everywhere; MKV, AVI and some HEVC files do not.`)
    v.src = url
    await meta
    if (!Number.isFinite(v.duration)) {
      // files written by MediaRecorder often leave the duration blank until you seek to the end
      const p = waitFor(v, 'seeked', 15000, 'Could not work out how long this video is.')
      v.currentTime = 1e7
      await p
    }
    if (needPicture && !v.videoWidth) throw new KitError(`${file.name} has no picture this browser can show. It may be audio only, or use a video codec this browser does not support.`)
    return { v, done }
  } catch (e) {
    done()
    throw e
  }
}

async function seek(v: HTMLVideoElement, t: number) {
  if (Math.abs(v.currentTime - t) < 1e-4 && v.readyState >= 2) return
  const p = waitFor(v, 'seeked', 20000, `The video did not reach ${fmtTime(t)}. The file may be damaged.`)
  v.currentTime = t
  await p
}

function canvas(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new KitError('This browser could not create a drawing surface.')
  return { c, ctx }
}

const toBlob = (c: HTMLCanvasElement, type: string, q?: number) =>
  new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new KitError('The image could not be saved. It may be too large.'))), type, q))

/** Runs `fn` on each file in turn, collecting the outputs. */
async function eachFile<T>(files: File[], fn: (f: File) => Promise<T>): Promise<T[]> {
  if (!files.length) throw new KitError('Add a file first.')
  const out: T[] = []
  for (const f of files) out.push(await fn(f))
  return out
}

// ---------------------------------------------------------------- specs

export const SPECS: KitSpec[] = [
  {
    slug: 'audio-converter',
    input: { kind: 'files', accept: AUDIO_ACCEPT, multiple: true, label: 'Drop audio files here' },
    action: 'Convert to WAV',
    fields: FORMAT_FIELDS,
    run: async ({ files, opts }) => {
      const res = await eachFile(files, async (f) => {
        const d = await decode(f)
        const { chs, rate } = await shape(d, opts)
        return { file: wavFile(chs, rate, `${baseName(f.name)}.wav`), note: summary(chs, rate) }
      })
      return { type: 'files', files: res.map((r) => r.file), note: res.length === 1 ? res[0].note : `${res.length} files converted to 16-bit WAV.` }
    },
  },
  {
    slug: 'audio-trimmer',
    input: { kind: 'files', accept: AUDIO_ACCEPT, label: 'Drop an audio file here' },
    action: 'Trim the audio',
    fields: [
      { key: 'start', label: 'Start', type: 'text', default: '0', placeholder: '0 or 1:15', help: 'Seconds, or minutes:seconds.' },
      { key: 'end', label: 'End', type: 'text', default: '', placeholder: 'Leave empty for the end' },
      { key: 'fadeIn', label: 'Fade in', type: 'number', default: 0, min: 0, max: 60, step: 0.1, suffix: 's' },
      { key: 'fadeOut', label: 'Fade out', type: 'number', default: 0, min: 0, max: 60, step: 0.1, suffix: 's' },
    ],
    run: async ({ files, opts }) => {
      const [f] = files
      if (!f) throw new KitError('Add an audio file first.')
      const start = secondsField(opts, 'start', 'The start') ?? 0
      const end = secondsField(opts, 'end', 'The end')
      const d = await decode(f)
      const chs = applyFades(sliceChannels(d.chs, d.rate, start, end), d.rate, num(opts, 'fadeIn'), num(opts, 'fadeOut'))
      return {
        type: 'files',
        files: [wavFile(chs, d.rate, `${baseName(f.name)}-trimmed.wav`)],
        note: `The original is ${fmtTime(d.chs[0].length / d.rate)} long. The trimmed clip runs from ${fmtTime(start)} for ${summary(chs, d.rate)}`,
      }
    },
  },
  {
    slug: 'audio-volume-booster',
    input: { kind: 'files', accept: AUDIO_ACCEPT, label: 'Drop an audio file here' },
    action: 'Change the volume',
    fields: [
      { key: 'normalize', label: 'Normalise: make the loudest peak -1 dBFS', type: 'checkbox', default: false },
      { key: 'gain', label: 'Volume change', type: 'range', default: 6, min: -12, max: 12, step: 0.5, suffix: ' dB', show: (o) => !bool(o, 'normalize'), help: '+6 dB doubles the signal level. A limiter holds peaks at -1 dBFS, so the result never clips.' },
    ],
    run: async ({ files, opts }) => {
      const [f] = files
      if (!f) throw new KitError('Add an audio file first.')
      const d = await decode(f)
      const before = peakOf(d.chs)
      if (!before) throw new KitError('This file is silent, so there is nothing to make louder.')
      const ceiling = 10 ** (-1 / 20)
      let chs: F32[]
      let limited = 0
      if (bool(opts, 'normalize')) chs = applyGain(d.chs, ceiling / before)
      else {
        const r = limit(applyGain(d.chs, 10 ** (num(opts, 'gain') / 20)), d.rate, ceiling)
        chs = r.out
        limited = r.limited
      }
      const share = limited / chs[0].length
      return {
        type: 'files',
        files: [wavFile(chs, d.rate, `${baseName(f.name)}-louder.wav`)],
        note: `Peak level ${dbfs(before)} before, ${dbfs(peakOf(chs))} after.${limited ? ` The limiter turned down ${share < 0.001 ? 'under 0.1' : (share * 100).toFixed(1)}% of the samples to stop clipping.` : ''} ${summary(chs, d.rate)}`,
      }
    },
  },
  {
    slug: 'reverse-audio',
    input: { kind: 'files', accept: AUDIO_ACCEPT, label: 'Drop an audio file here' },
    action: 'Reverse it',
    run: async ({ files }) => {
      const [f] = files
      if (!f) throw new KitError('Add an audio file first.')
      const d = await decode(f)
      const chs = reverseChannels(d.chs)
      return { type: 'files', files: [wavFile(chs, d.rate, `${baseName(f.name)}-reversed.wav`)], note: summary(chs, d.rate) }
    },
  },
  {
    slug: 'audio-speed-changer',
    input: { kind: 'files', accept: AUDIO_ACCEPT, label: 'Drop an audio file here' },
    action: 'Change the speed',
    fields: [
      { key: 'speed', label: 'Speed', type: 'range', default: 1.25, min: 0.5, max: 2, step: 0.05, suffix: 'x', help: 'The pitch moves with the speed, like a record played faster or slower: 2x is one octave higher.' },
    ],
    run: async ({ files, opts }) => {
      const [f] = files
      if (!f) throw new KitError('Add an audio file first.')
      const speed = Math.min(2, Math.max(0.5, num(opts, 'speed') || 1))
      const d = await decode(f)
      // play the same samples as if recorded at rate x speed, rendered back at the original rate
      const chs = await render(d.chs, Math.max(3000, Math.round(d.rate * speed)), d.rate)
      return { type: 'files', files: [wavFile(chs, d.rate, `${baseName(f.name)}-${speed}x.wav`)], note: `From ${fmtTime(d.chs[0].length / d.rate)} to ${summary(chs, d.rate)}` }
    },
  },
  {
    slug: 'extract-audio-from-video',
    input: { kind: 'files', accept: VIDEO_ACCEPT, label: 'Drop a video file here' },
    action: 'Extract the audio',
    fields: FORMAT_FIELDS,
    run: async ({ files, opts }) => {
      const [f] = files
      if (!f) throw new KitError('Add a video file first.')
      const d = await decode(f, true)
      const { chs, rate } = await shape(d, opts)
      return { type: 'files', files: [wavFile(chs, rate, `${baseName(f.name)}.wav`)], note: `${summary(chs, rate)} WAV is uncompressed: about 10 MB per minute of stereo at 44,100 Hz.` }
    },
  },
  {
    slug: 'tone-generator',
    input: { kind: 'none' },
    action: 'Make the tone',
    fields: [
      { key: 'freq', label: 'Frequency', type: 'number', default: 440, min: 20, max: 20000, step: 1, suffix: 'Hz', help: '440 Hz is the A above middle C, the usual tuning note.' },
      { key: 'wave', label: 'Waveform', type: 'select', default: 'sine', options: [['sine', 'Sine (pure)'], ['square', 'Square'], ['sawtooth', 'Sawtooth'], ['triangle', 'Triangle']] },
      { key: 'duration', label: 'Length', type: 'number', default: 5, min: 0.1, max: 600, step: 0.1, suffix: 's' },
      { key: 'volume', label: 'Volume', type: 'range', default: 50, min: 1, max: 100, step: 1, suffix: '%' },
    ],
    run: async ({ opts }) => {
      needAudio()
      const freq = num(opts, 'freq')
      const dur = num(opts, 'duration')
      if (freq < 20 || freq > 20000) throw new KitError('Choose a frequency between 20 and 20,000 Hz.')
      if (dur < 0.1 || dur > 600) throw new KitError('Choose a length between 0.1 and 600 seconds.')
      const rate = 44100
      const len = Math.round(dur * rate)
      const ctx = new OfflineAudioContext(1, len, rate)
      const osc = ctx.createOscillator()
      osc.type = (['sine', 'square', 'sawtooth', 'triangle'].includes(str(opts, 'wave')) ? str(opts, 'wave') : 'sine') as OscillatorType
      osc.frequency.value = freq
      const g = ctx.createGain()
      const vol = Math.min(1, Math.max(0.01, num(opts, 'volume') / 100))
      const edge = Math.min(0.01, dur / 4) // 10 ms ramps stop the click at each end
      g.gain.setValueAtTime(0, 0)
      g.gain.linearRampToValueAtTime(vol, edge)
      g.gain.setValueAtTime(vol, dur - edge)
      g.gain.linearRampToValueAtTime(0, dur)
      osc.connect(g).connect(ctx.destination)
      osc.start()
      const out = await ctx.startRendering()
      const chs = [out.getChannelData(0)]
      return { type: 'files', files: [wavFile(chs, rate, `tone-${freq}hz-${osc.type}.wav`)], note: summary(chs, rate) }
    },
  },
  {
    slug: 'noise-generator',
    input: { kind: 'none' },
    action: 'Make the noise',
    fields: [
      { key: 'kind', label: 'Colour', type: 'select', default: 'pink', options: [['white', 'White: even hiss'], ['pink', 'Pink: softer, like rain'], ['brown', 'Brown: deep rumble']] },
      { key: 'duration', label: 'Length', type: 'number', default: 60, min: 1, max: 1800, step: 1, suffix: 's' },
      { key: 'volume', label: 'Volume', type: 'range', default: 50, min: 1, max: 100, step: 1, suffix: '%' },
    ],
    run: ({ opts }) => {
      const dur = num(opts, 'duration')
      if (dur < 1 || dur > 1800) throw new KitError('Choose a length between 1 second and 30 minutes.')
      const kind = (['white', 'pink', 'brown'].includes(str(opts, 'kind')) ? str(opts, 'kind') : 'pink') as 'white' | 'pink' | 'brown'
      const rate = 44100
      const chs = [makeNoise(kind, Math.round(dur * rate), rate, Math.min(1, Math.max(0.01, num(opts, 'volume') / 100)))]
      return { type: 'files', files: [wavFile(chs, rate, `${kind}-noise-${dur}s.wav`)], note: `${summary(chs, rate)} About ${fmtBytes(chs[0].length * 2)}.` }
    },
  },
  {
    slug: 'video-frame-extractor',
    input: { kind: 'files', accept: VIDEO_ACCEPT, label: 'Drop a video file here' },
    action: 'Extract the frames',
    fields: [
      { key: 'mode', label: 'Which frames', type: 'select', default: 'count', options: [['count', 'A set number, spread evenly'], ['every', 'One every few seconds']] },
      { key: 'count', label: 'Number of frames', type: 'number', default: 12, min: 1, max: 300, step: 1, show: (o) => str(o, 'mode') !== 'every' },
      { key: 'every', label: 'Every', type: 'number', default: 5, min: 0.1, max: 3600, step: 0.1, suffix: 's', show: (o) => str(o, 'mode') === 'every' },
      { key: 'format', label: 'Format', type: 'select', default: 'jpg', options: [['jpg', 'JPG (smaller)'], ['png', 'PNG (lossless)']] },
      { key: 'maxWidth', label: 'Size', type: 'select', default: '0', options: [['0', 'Original size'], ['1920', 'Up to 1920 px wide'], ['1280', 'Up to 1280 px wide'], ['640', 'Up to 640 px wide']] },
    ],
    run: async ({ files, opts }) => {
      const [f] = files
      if (!f) throw new KitError('Add a video file first.')
      const { v, done } = await loadVideo(f)
      try {
        const every = str(opts, 'mode') === 'every'
        const times = frameTimes(v.duration, every ? 'every' : 'count', every ? num(opts, 'every') : num(opts, 'count'))
        if (times.length > 300) throw new KitError(`That would be ${times.length.toLocaleString('en-US')} frames. The limit is 300 at a time; choose a longer gap.`)
        const max = Number(str(opts, 'maxWidth')) || v.videoWidth
        const w = Math.min(v.videoWidth, max)
        const h = Math.max(1, Math.round((v.videoHeight * w) / v.videoWidth))
        const { c, ctx } = canvas(w, h)
        const png = str(opts, 'format') === 'png'
        const out = []
        for (let i = 0; i < times.length; i++) {
          await seek(v, times[i])
          ctx.drawImage(v, 0, 0, w, h)
          const blob = await toBlob(c, png ? 'image/png' : 'image/jpeg', 0.92)
          out.push({ name: `${baseName(f.name)}-${String(i + 1).padStart(3, '0')}-${times[i].toFixed(2)}s.${png ? 'png' : 'jpg'}`, blob })
        }
        return { type: 'files', files: out, preview: true, note: `${out.length} frame${out.length === 1 ? '' : 's'} at ${w} x ${h} from a ${fmtTime(v.duration)} video.` }
      } finally {
        done()
      }
    },
  },
  {
    slug: 'video-to-gif',
    input: { kind: 'files', accept: VIDEO_ACCEPT, label: 'Drop a video file here' },
    action: 'Make the GIF',
    fields: [
      { key: 'start', label: 'Start at', type: 'text', default: '0', placeholder: '0 or 1:15', help: 'Seconds, or minutes:seconds.' },
      { key: 'duration', label: 'Length', type: 'number', default: 4, min: 0.5, max: 15, step: 0.5, suffix: 's' },
      { key: 'fps', label: 'Frames per second', type: 'range', default: 10, min: 5, max: 15, step: 1 },
      { key: 'width', label: 'Width', type: 'range', default: 400, min: 240, max: 640, step: 20, suffix: ' px' },
      { key: 'dither', label: 'Dither (smoother gradients, slightly larger file)', type: 'checkbox', default: true },
      { key: 'loop', label: 'Loop forever', type: 'checkbox', default: true },
    ],
    run: async ({ files, opts }) => {
      const [f] = files
      if (!f) throw new KitError('Add a video file first.')
      const start = secondsField(opts, 'start', 'The start') ?? 0
      const fps = Math.min(15, Math.max(5, Math.round(num(opts, 'fps') || 10)))
      const width = Math.min(640, Math.max(240, Math.round(num(opts, 'width') || 400)))
      const { v, done } = await loadVideo(f)
      try {
        if (start >= v.duration) throw new KitError(`The start is past the end of the video, which is ${fmtTime(v.duration)} long.`)
        const dur = Math.min(15, Math.max(0.2, num(opts, 'duration') || 4), v.duration - start)
        const n = Math.max(1, Math.round(dur * fps))
        const w = Math.min(width, v.videoWidth)
        const h = Math.max(1, Math.round((v.videoHeight * w) / v.videoWidth))
        const { ctx } = canvas(w, h)
        const delays = frameDelays(n, fps)
        const parts: Uint8Array[] = [gifHeader(w, h, palette676(), bool(opts, 'loop'))]
        for (let i = 0; i < n; i++) {
          await seek(v, Math.min(v.duration - 0.001, start + i / fps))
          ctx.drawImage(v, 0, 0, w, h)
          parts.push(gifFrame(quantize676(ctx.getImageData(0, 0, w, h).data, w, h, bool(opts, 'dither')), w, h, delays[i]))
        }
        parts.push(new Uint8Array([0x3b]))
        const blob = new Blob(parts as BlobPart[], { type: 'image/gif' })
        return { type: 'files', files: [{ name: `${baseName(f.name)}.gif`, blob }], preview: true, note: `${n} frames, ${w} x ${h}, ${fps} fps, ${fmtTime(dur)} long, ${fmtBytes(blob.size)}. GIF has no sound and only 256 colours per frame.` }
      } finally {
        done()
      }
    },
  },
  {
    slug: 'media-info',
    input: { kind: 'files', accept: `${AUDIO_ACCEPT},${VIDEO_ACCEPT}`, label: 'Drop an audio or video file here' },
    action: 'Read the details',
    run: async ({ files }) => {
      const [f] = files
      if (!f) throw new KitError('Add a file first.')
      const head = new Uint8Array(await f.slice(0, 1 << 20).arrayBuffer())
      const container = sniffContainer(head)
      const rows: [string, string][] = [
        ['File name', f.name],
        ['Size', `${fmtBytes(f.size)} (${f.size.toLocaleString('en-US')} bytes)`],
        ['Type reported by the browser', f.type || 'not stated'],
        ['Container (from the file itself)', container || 'not recognised'],
      ]
      let duration = NaN
      try {
        const { v, done } = await loadVideo(f, false)
        duration = v.duration
        if (v.videoWidth) {
          const g = (a: number, b: number): number => (b ? g(b, a % b) : a)
          const k = g(v.videoWidth, v.videoHeight)
          rows.push(['Picture size', `${v.videoWidth} x ${v.videoHeight} px`], ['Aspect ratio', `${v.videoWidth / k}:${v.videoHeight / k}`])
        } else rows.push(['Picture', 'none (audio only)'])
        done()
      } catch {
        rows.push(['Playback', 'this browser cannot open the file, so duration and size are unknown'])
      }
      if (Number.isFinite(duration) && duration > 0) rows.push(['Duration', `${fmtTime(duration, 2)} (${duration.toFixed(2)} s)`], ['Average bitrate (estimated)', `${((f.size * 8) / duration / 1000).toLocaleString('en-US', { maximumFractionDigits: 0 })} kbps`])
      const rate = sniffSampleRate(head)
      if (rate) rows.push(['Audio sample rate (from header)', `${rate.toLocaleString('en-US')} Hz`])
      if (f.size <= 200 * 1024 * 1024 && typeof OfflineAudioContext !== 'undefined') {
        try {
          const d = await decode(f, true)
          rows.push(['Audio channels', `${d.chs.length} (${chLabel(d.chs.length)})`], ['Audio peak level', dbfs(peakOf(d.chs))])
        } catch {
          rows.push(['Audio', 'no sound track this browser can decode'])
        }
      } else rows.push(['Audio', 'not analysed (file over 200 MB)'])
      return { type: 'rows', headline: f.name, rows, note: 'Bitrate is the file size divided by the duration, so it includes the container and every track. Frame rate and codec names are not exposed by browsers, so they are not shown.' }
    },
  },
  {
    slug: 'audio-waveform-image',
    input: { kind: 'files', accept: AUDIO_ACCEPT, label: 'Drop an audio file here' },
    action: 'Draw the waveform',
    fields: [
      { key: 'width', label: 'Width', type: 'number', default: 1200, min: 200, max: 4000, step: 10, suffix: 'px' },
      { key: 'height', label: 'Height', type: 'number', default: 240, min: 40, max: 1000, step: 10, suffix: 'px' },
      { key: 'style', label: 'Style', type: 'select', default: 'bars', options: [['bars', 'Rounded bars'], ['solid', 'Solid wave']] },
      { key: 'bar', label: 'Bar width', type: 'range', default: 4, min: 1, max: 20, step: 1, suffix: ' px', show: (o) => str(o, 'style') !== 'solid' },
      { key: 'color', label: 'Wave colour', type: 'color', default: '#2563eb' },
      { key: 'transparent', label: 'Transparent background', type: 'checkbox', default: false },
      { key: 'bg', label: 'Background colour', type: 'color', default: '#ffffff', show: (o) => !bool(o, 'transparent') },
      { key: 'normalize', label: 'Fill the height (scale to the loudest peak)', type: 'checkbox', default: true },
    ],
    run: async ({ files, opts }) => {
      const [f] = files
      if (!f) throw new KitError('Add an audio file first.')
      const W = Math.round(Math.min(4000, Math.max(200, num(opts, 'width'))))
      const H = Math.round(Math.min(1000, Math.max(40, num(opts, 'height'))))
      const d = await decode(f)
      const mono = d.chs.length === 1 ? d.chs[0] : mixToMono(d.chs)
      const pk = peakOf([mono])
      const scale = bool(opts, 'normalize') && pk > 0 ? 1 / pk : 1
      const { c, ctx } = canvas(W, H)
      if (!bool(opts, 'transparent')) {
        ctx.fillStyle = str(opts, 'bg') || '#ffffff'
        ctx.fillRect(0, 0, W, H)
      }
      ctx.fillStyle = str(opts, 'color') || '#2563eb'
      const mid = H / 2
      if (str(opts, 'style') === 'solid') {
        const { min, max } = waveformPeaks(mono, W)
        for (let x = 0; x < W; x++) {
          const top = mid - Math.max(0.5, max[x] * scale * mid)
          const bottom = mid - Math.min(-0.5, min[x] * scale * mid)
          ctx.fillRect(x, top, 1, bottom - top)
        }
      } else {
        const bar = Math.max(1, Math.round(num(opts, 'bar') || 4))
        const gap = Math.max(1, Math.round(bar / 2))
        const cols = Math.max(1, Math.floor((W + gap) / (bar + gap)))
        const { min, max } = waveformPeaks(mono, cols)
        const r = bar / 2
        for (let i = 0; i < cols; i++) {
          const amp = Math.max(Math.abs(min[i]), Math.abs(max[i])) * scale
          const h = Math.max(bar, amp * H)
          ctx.beginPath()
          if (typeof ctx.roundRect === 'function') ctx.roundRect(i * (bar + gap), mid - h / 2, bar, h, r)
          else ctx.rect(i * (bar + gap), mid - h / 2, bar, h)
          ctx.fill()
        }
      }
      const blob = await toBlob(c, 'image/png')
      return { type: 'files', files: [{ name: `${baseName(f.name)}-waveform.png`, blob }], preview: true, note: `${W} x ${H} PNG of ${fmtTime(mono.length / d.rate)} of audio.` }
    },
  },
]
