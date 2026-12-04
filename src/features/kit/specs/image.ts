import type { Output } from '../../../components/ui/ResultList'
import { formatBytes, readAsDataURL, stripExt } from '../../../lib/download'
import { decodeAny, formatOf, isHeic, isImageFile, OUT_MIME, type Decoded, type OutFormat } from '../../files/engines'
import { bool, KitError, num, str, type KitField, type KitOpts, type KitOutput, type KitSpec } from '../types'

// Image tools. Everything here runs in the tab: files are decoded with the shared engines
// (HEIC through libheif, EXIF orientation applied), drawn on a canvas, and every pixel
// operation is a pure function over RGBA bytes so it can be tested without a canvas.
// Luminance uses the Rec. 709 weights throughout: 0.2126 R + 0.7152 G + 0.0722 B.

// ================================================================ pure helpers (unit-tested)

export type Rect = { x: number; y: number; w: number; h: number }
export type Rgb = { r: number; g: number; b: number }

export const luma = (r: number, g: number, b: number) => 0.2126 * r + 0.7152 * g + 0.0722 * b
const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v)

export function hexToRgb(hex: string, fallback: Rgb = { r: 0, g: 0, b: 0 }): Rgb {
  const m = hex.trim().match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i)
  if (!m) return fallback
  const h = m[1].length === 3 ? [...m[1]].map((c) => c + c).join('') : m[1]
  return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) }
}

export const toHex = (r: number, g: number, b: number) => '#' + [r, g, b].map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('')

// ---------------------------------------------------------------- geometry

export type ResizeMode = 'width' | 'height' | 'both' | 'percent'
export type ResizeOpts = { mode: ResizeMode; width: number; height: number; fit: 'fit' | 'fill' | 'stretch'; percent: number; noUpscale: boolean }

/** Output size plus the part of the source to draw (a centred crop for "fill"). Null when the settings make no sense. */
export function planResize(sw: number, sh: number, o: ResizeOpts): { w: number; h: number; crop: Rect; capped: boolean } | null {
  const full: Rect = { x: 0, y: 0, w: sw, h: sh }
  let w: number
  let h: number
  let crop = full
  let capped = false
  if (o.mode === 'width') {
    if (!(o.width > 0)) return null
    w = o.width
    h = (sh * o.width) / sw
  } else if (o.mode === 'height') {
    if (!(o.height > 0)) return null
    h = o.height
    w = (sw * o.height) / sh
  } else if (o.mode === 'percent') {
    if (!(o.percent > 0)) return null
    w = (sw * o.percent) / 100
    h = (sh * o.percent) / 100
  } else {
    if (!(o.width > 0) || !(o.height > 0)) return null
    if (o.fit === 'stretch') {
      w = o.width
      h = o.height
      if (o.noUpscale && (w > sw || h > sh)) {
        capped = true
        w = Math.min(w, sw)
        h = Math.min(h, sh)
      }
      return { w: Math.max(1, Math.round(w)), h: Math.max(1, Math.round(h)), crop, capped }
    }
    if (o.fit === 'fill') {
      let tw = o.width
      let th = o.height
      let s = Math.max(tw / sw, th / sh)
      if (o.noUpscale && s > 1) {
        capped = true
        tw /= s
        th /= s
        s = 1
      }
      const cw = tw / s
      const ch = th / s
      crop = { x: (sw - cw) / 2, y: (sh - ch) / 2, w: cw, h: ch }
      return { w: Math.max(1, Math.round(tw)), h: Math.max(1, Math.round(th)), crop, capped }
    }
    const s = Math.min(o.width / sw, o.height / sh)
    w = sw * s
    h = sh * s
  }
  if (o.noUpscale && (w > sw || h > sh)) {
    capped = true
    w = sw
    h = sh
  }
  return { w: Math.max(1, Math.round(w)), h: Math.max(1, Math.round(h)), crop, capped }
}

/** Intermediate sizes for a high-quality downscale: halve until one more halving would pass the target, then land on it. */
export function halvingSteps(sw: number, sh: number, tw: number, th: number): [number, number][] {
  const steps: [number, number][] = []
  let cw = sw
  let ch = sh
  while (cw / 2 > tw || ch / 2 > th) {
    cw = Math.max(tw, Math.round(cw / 2))
    ch = Math.max(th, Math.round(ch / 2))
    steps.push([cw, ch])
  }
  const last = steps[steps.length - 1]
  if (!last || last[0] !== tw || last[1] !== th) steps.push([tw, th])
  return steps
}

export type Anchor = 'center' | 'top' | 'bottom' | 'left' | 'right'
export type CropOpts = { ratio: string; anchor: Anchor; unit: 'px' | '%'; x: number; y: number; width: number; height: number }

/** The crop box in source pixels, or null when it would be empty. */
export function cropRect(w: number, h: number, o: CropOpts): Rect | null {
  const m = o.ratio.match(/^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?)$/)
  if (m) {
    const r = Number(m[1]) / Number(m[2])
    if (!(r > 0)) return null
    let cw = w
    let ch = h
    if (w / h > r) cw = Math.round(h * r)
    else ch = Math.round(w / r)
    cw = clamp(cw, 1, w)
    ch = clamp(ch, 1, h)
    let x = Math.round((w - cw) / 2)
    let y = Math.round((h - ch) / 2)
    if (o.anchor === 'top') y = 0
    if (o.anchor === 'bottom') y = h - ch
    if (o.anchor === 'left') x = 0
    if (o.anchor === 'right') x = w - cw
    return { x, y, w: cw, h: ch }
  }
  const px = (v: number, of: number) => (o.unit === '%' ? (v / 100) * of : v)
  const x = Math.round(clamp(px(o.x, w), 0, w))
  const y = Math.round(clamp(px(o.y, h), 0, h))
  const cw = Math.round(Math.min(px(o.width, w), w - x))
  const ch = Math.round(Math.min(px(o.height, h), h - y))
  if (!(cw >= 1) || !(ch >= 1)) return null
  return { x, y, w: cw, h: ch }
}

/** Size of the box that holds a w x h image turned by `deg` degrees. */
export function rotatedBounds(w: number, h: number, deg: number) {
  const a = (((deg % 360) + 360) % 360) * (Math.PI / 180)
  const c = Math.abs(Math.cos(a))
  const s = Math.abs(Math.sin(a))
  const fix = (v: number) => (Math.abs(v - Math.round(v)) < 1e-6 ? Math.round(v) : Math.ceil(v))
  return { w: fix(w * c + h * s), h: fix(w * s + h * c) }
}

export const POSITIONS: [string, string][] = [
  ['top-left', 'Top left'],
  ['top', 'Top centre'],
  ['top-right', 'Top right'],
  ['left', 'Middle left'],
  ['center', 'Centre'],
  ['right', 'Middle right'],
  ['bottom-left', 'Bottom left'],
  ['bottom', 'Bottom centre'],
  ['bottom-right', 'Bottom right'],
]

/** Top-left corner of a bw x bh block placed at one of the nine points, `margin` from the edges. */
export function placeBlock(pos: string, W: number, H: number, bw: number, bh: number, margin: number) {
  const horiz = pos.endsWith('left') ? 'l' : pos.endsWith('right') ? 'r' : 'c'
  const vert = pos.startsWith('top') ? 't' : pos.startsWith('bottom') ? 'b' : 'c'
  const x = horiz === 'l' ? margin : horiz === 'r' ? W - bw - margin : (W - bw) / 2
  const y = vert === 't' ? margin : vert === 'b' ? H - bh - margin : (H - bh) / 2
  return { x, y, align: (horiz === 'l' ? 'left' : horiz === 'r' ? 'right' : 'center') as CanvasTextAlign }
}

/** Centres for a tiled watermark, relative to the image centre, in a brick pattern that covers the image at any angle. */
export function tileOffsets(w: number, h: number, stepX: number, stepY: number): [number, number][] {
  const R = Math.hypot(w, h) / 2
  const nx = Math.ceil(R / stepX) + 1
  const ny = Math.ceil(R / stepY) + 1
  const out: [number, number][] = []
  for (let j = -ny; j <= ny; j++) {
    const shift = Math.abs(j) % 2 ? stepX / 2 : 0
    for (let i = -nx; i <= nx; i++) out.push([i * stepX + shift, j * stepY])
  }
  return out
}

/** Splits w x h into a rows x cols grid; leftover pixels are spread so tiles differ by one pixel at most. */
export function splitRects(w: number, h: number, rows: number, cols: number): Rect[] {
  const xs = Array.from({ length: cols + 1 }, (_, i) => Math.round((i * w) / cols))
  const ys = Array.from({ length: rows + 1 }, (_, i) => Math.round((i * h) / rows))
  const out: Rect[] = []
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) out.push({ x: xs[c], y: ys[r], w: xs[c + 1] - xs[c], h: ys[r + 1] - ys[r] })
  return out
}

export type CollageOpts = { layout: 'horizontal' | 'vertical' | 'grid'; columns: number; gap: number; uniform: boolean }
export type CollageLayout = { width: number; height: number; cells: Rect[]; /** grid cells: crop to fill (cover) or letterbox (contain) */ fit: 'exact' | 'cover' | 'contain' }

const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b)
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2
}

/** Where each picture goes in a collage. Sizes are never scaled up in a row or a column. */
export function collageLayout(sizes: { w: number; h: number }[], o: CollageOpts): CollageLayout {
  const g = Math.max(0, Math.round(o.gap))
  const n = sizes.length
  if (o.layout === 'horizontal') {
    const H = o.uniform ? Math.min(...sizes.map((s) => s.h)) : Math.max(...sizes.map((s) => s.h))
    let x = g
    const cells = sizes.map((s) => {
      const w = o.uniform ? Math.round((s.w * H) / s.h) : s.w
      const h = o.uniform ? H : s.h
      const cell = { x, y: g + Math.round((H - h) / 2), w, h }
      x += w + g
      return cell
    })
    return { width: x, height: H + 2 * g, cells, fit: 'exact' }
  }
  if (o.layout === 'vertical') {
    const W = o.uniform ? Math.min(...sizes.map((s) => s.w)) : Math.max(...sizes.map((s) => s.w))
    let y = g
    const cells = sizes.map((s) => {
      const w = o.uniform ? W : s.w
      const h = o.uniform ? Math.round((s.h * W) / s.w) : s.h
      const cell = { x: g + Math.round((W - w) / 2), y, w, h }
      y += h + g
      return cell
    })
    return { width: W + 2 * g, height: y, cells, fit: 'exact' }
  }
  const cols = clamp(Math.round(o.columns) || 1, 1, n)
  const rows = Math.ceil(n / cols)
  const cw = Math.round(median(sizes.map((s) => s.w)))
  const ch = Math.max(1, Math.round(cw * median(sizes.map((s) => s.h / s.w))))
  const cells = sizes.map((_, i) => ({ x: g + (i % cols) * (cw + g), y: g + Math.floor(i / cols) * (ch + g), w: cw, h: ch }))
  return { width: g + cols * (cw + g), height: g + rows * (ch + g), cells, fit: o.uniform ? 'cover' : 'contain' }
}

export function scaleLayout(l: CollageLayout, s: number): CollageLayout {
  if (s >= 1) return l
  const r = (v: number) => Math.round(v * s)
  return { ...l, width: Math.max(1, r(l.width)), height: Math.max(1, r(l.height)), cells: l.cells.map((c) => ({ x: r(c.x), y: r(c.y), w: Math.max(1, r(c.w)), h: Math.max(1, r(c.h)) })) }
}

/** Source rectangle and destination rectangle to draw an image into a cell, cropping (cover) or letterboxing (contain). */
export function fitInto(sw: number, sh: number, cell: Rect, fit: CollageLayout['fit']): { src: Rect; dst: Rect } {
  const src = { x: 0, y: 0, w: sw, h: sh }
  if (fit === 'exact') return { src, dst: cell }
  if (fit === 'cover') {
    const s = Math.max(cell.w / sw, cell.h / sh)
    const w = cell.w / s
    const h = cell.h / s
    return { src: { x: (sw - w) / 2, y: (sh - h) / 2, w, h }, dst: cell }
  }
  const s = Math.min(cell.w / sw, cell.h / sh)
  const w = Math.round(sw * s)
  const h = Math.round(sh * s)
  return { src, dst: { x: cell.x + Math.round((cell.w - w) / 2), y: cell.y + Math.round((cell.h - h) / 2), w, h } }
}

/** "16:9", "4:3", "≈ 16:9" for near misses, or "1.37:1" when nothing common fits. */
export function aspectLabel(w: number, h: number): string {
  const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)
  const g = gcd(w, h)
  if (w / g <= 32 && h / g <= 32) return `${w / g}:${h / g}`
  const common: [number, number][] = [[1, 1], [4, 3], [3, 2], [16, 9], [16, 10], [21, 9], [5, 4], [3, 4], [2, 3], [9, 16], [4, 5], [10, 16]]
  const r = w / h
  const near = common.find(([a, b]) => Math.abs(r / (a / b) - 1) < 0.01)
  return near ? `≈ ${near[0]}:${near[1]}` : `${r.toFixed(2)}:1`
}

// ---------------------------------------------------------------- file bytes

export type Sniffed = { mime: string; ext: string; label: string }

/** The real format from the first bytes, whatever the file name says. */
export function sniffImageType(b: Uint8Array): Sniffed | null {
  const at = (i: number, s: string) => [...s].every((c, k) => b[i + k] === c.charCodeAt(0))
  if (b[0] === 0x89 && at(1, 'PNG')) return { mime: 'image/png', ext: 'png', label: 'PNG' }
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { mime: 'image/jpeg', ext: 'jpg', label: 'JPEG' }
  if (at(0, 'GIF8')) return { mime: 'image/gif', ext: 'gif', label: 'GIF' }
  if (at(0, 'RIFF') && at(8, 'WEBP')) return { mime: 'image/webp', ext: 'webp', label: 'WebP' }
  if (at(0, 'BM')) return { mime: 'image/bmp', ext: 'bmp', label: 'BMP' }
  if (b[0] === 0 && b[1] === 0 && b[2] === 1 && b[3] === 0) return { mime: 'image/x-icon', ext: 'ico', label: 'ICO' }
  if ((at(0, 'II') && b[2] === 42 && b[3] === 0) || (at(0, 'MM') && b[2] === 0 && b[3] === 42)) return { mime: 'image/tiff', ext: 'tiff', label: 'TIFF' }
  if (at(4, 'ftyp')) {
    const brand = String.fromCharCode(...b.slice(8, 12))
    if (brand === 'avif' || brand === 'avis') return { mime: 'image/avif', ext: 'avif', label: 'AVIF' }
    if (/^(heic|heix|hevc|hevx|heim|heis|mif1|msf1)$/.test(brand)) return { mime: 'image/heic', ext: 'heic', label: 'HEIC' }
  }
  const head = new TextDecoder().decode(b.slice(0, 512)).replace(/^﻿/, '').trimStart()
  if (/^(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)*(<!DOCTYPE svg[^>]*>\s*)?<svg[\s>]/i.test(head)) return { mime: 'image/svg+xml', ext: 'svg', label: 'SVG' }
  return null
}

/** Reads a data URL, a bare base64 string, or either wrapped in an <img> tag or CSS url(). */
export function parseBase64Image(text: string): { bytes: Uint8Array; type: Sniffed } {
  let t = text.trim()
  if (!t) throw new KitError('Paste a data URL or a base64 string first.')
  const start = t.indexOf('data:')
  if (start >= 0) {
    t = t.slice(start)
    const end = t.search(/["')]/)
    if (end > 0) t = t.slice(0, end)
  } else t = t.replace(/^["'`]|["'`]$/g, '')
  let bytes: Uint8Array
  const m = t.match(/^data:([^,]*),([\s\S]*)$/)
  if (m && !/;base64$/i.test(m[1].trim())) {
    try {
      bytes = new TextEncoder().encode(decodeURIComponent(m[2]))
    } catch {
      throw new KitError('This data URL is not encoded correctly.')
    }
  } else {
    const b64 = (m ? m[2] : t).replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/').replace(/=+$/, '')
    if (!b64) throw new KitError('The data URL has nothing after the comma.')
    if (!/^[A-Za-z0-9+/]+$/.test(b64) || b64.length % 4 === 1) throw new KitError('This is not valid base64. Check that the whole string was copied.')
    const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4))
    bytes = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  }
  const type = sniffImageType(bytes)
  if (!type) throw new KitError('This decodes, but the bytes are not an image format this tool recognises (PNG, JPEG, GIF, WebP, BMP, ICO, TIFF, AVIF, HEIC or SVG).')
  return { bytes, type }
}

/** An .ico file holding PNG images, one directory entry each. Sizes of 256 and above are written as 0, as the format requires. */
export function buildIco(images: { size: number; png: Uint8Array }[]): Uint8Array {
  const head = 6 + 16 * images.length
  const total = head + images.reduce((s, i) => s + i.png.length, 0)
  const out = new Uint8Array(total)
  const v = new DataView(out.buffer)
  v.setUint16(0, 0, true)
  v.setUint16(2, 1, true)
  v.setUint16(4, images.length, true)
  let offset = head
  images.forEach((img, i) => {
    const e = 6 + 16 * i
    out[e] = img.size >= 256 ? 0 : img.size
    out[e + 1] = img.size >= 256 ? 0 : img.size
    out[e + 2] = 0
    out[e + 3] = 0
    v.setUint16(e + 4, 1, true)
    v.setUint16(e + 6, 32, true)
    v.setUint32(e + 8, img.png.length, true)
    v.setUint32(e + 12, offset, true)
    out.set(img.png, offset)
    offset += img.png.length
  })
  return out
}

export function webManifest(o: { name: string; shortName: string; theme: string; background: string }) {
  return JSON.stringify(
    {
      name: o.name,
      short_name: o.shortName || o.name,
      icons: [
        { src: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
        { src: '/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' },
      ],
      theme_color: o.theme,
      background_color: o.background,
      display: 'standalone',
    },
    null,
    2,
  )
}

export function faviconHtml(theme: string) {
  return [
    '<link rel="icon" href="/favicon.ico" sizes="48x48">',
    '<link rel="apple-touch-icon" href="/apple-touch-icon.png">',
    '<link rel="manifest" href="/site.webmanifest">',
    `<meta name="theme-color" content="${theme}">`,
  ].join('\n')
}

// ---------------------------------------------------------------- pixel operations (RGBA, in place unless noted)

export type Preset = 'none' | 'grayscale' | 'sepia' | 'invert' | 'vintage' | 'warm' | 'cool' | 'contrast' | 'threshold' | 'posterize' | 'duotone'
export type FilterOpts = {
  preset: Preset
  threshold?: number
  levels?: number
  dark?: Rgb
  light?: Rgb
  brightness?: number
  contrast?: number
  saturation?: number
}

const contrastFactor = (c: number) => {
  const v = clamp(c, -100, 100) * 2.55
  return (259 * (v + 255)) / (255 * (259 - v))
}

/** Colour presets and brightness, contrast and saturation (each -100 to 100). Alpha is left alone. */
export function applyFilter(d: Uint8ClampedArray, o: FilterOpts): Uint8ClampedArray {
  const p = o.preset
  const t = o.threshold ?? 128
  const lv = clamp(Math.round(o.levels ?? 4), 2, 255)
  const dk = o.dark ?? { r: 0, g: 0, b: 0 }
  const lt = o.light ?? { r: 255, g: 255, b: 255 }
  const hc = contrastFactor(50)
  const fade = contrastFactor(-15)
  const br = (o.brightness ?? 0) * 2.55
  const cf = contrastFactor(o.contrast ?? 0)
  const sat = 1 + clamp(o.saturation ?? 0, -100, 100) / 100
  const adjust = br !== 0 || cf !== 1 || sat !== 1
  for (let i = 0; i < d.length; i += 4) {
    let r = d[i]
    let g = d[i + 1]
    let b = d[i + 2]
    switch (p) {
      case 'grayscale':
        r = g = b = luma(r, g, b)
        break
      case 'sepia': {
        const sr = 0.393 * r + 0.769 * g + 0.189 * b
        const sg = 0.349 * r + 0.686 * g + 0.168 * b
        const sb = 0.272 * r + 0.534 * g + 0.131 * b
        r = sr
        g = sg
        b = sb
        break
      }
      case 'invert':
        r = 255 - r
        g = 255 - g
        b = 255 - b
        break
      case 'vintage': {
        const sr = 0.393 * r + 0.769 * g + 0.189 * b
        const sg = 0.349 * r + 0.686 * g + 0.168 * b
        const sb = 0.272 * r + 0.534 * g + 0.131 * b
        r = (fade * (0.4 * r + 0.6 * sr - 128) + 128) * 0.9 + 28
        g = (fade * (0.4 * g + 0.6 * sg - 128) + 128) * 0.9 + 22
        b = (fade * (0.4 * b + 0.6 * sb - 128) + 128) * 0.9 + 12
        break
      }
      case 'warm':
        r += 18
        g += 6
        b -= 18
        break
      case 'cool':
        r -= 18
        g += 2
        b += 18
        break
      case 'contrast':
        r = hc * (r - 128) + 128
        g = hc * (g - 128) + 128
        b = hc * (b - 128) + 128
        break
      case 'threshold':
        r = g = b = luma(r, g, b) >= t ? 255 : 0
        break
      case 'posterize': {
        const q = (v: number) => (Math.round((clamp(v, 0, 255) / 255) * (lv - 1)) * 255) / (lv - 1)
        r = q(r)
        g = q(g)
        b = q(b)
        break
      }
      case 'duotone': {
        const k = luma(r, g, b) / 255
        r = dk.r + (lt.r - dk.r) * k
        g = dk.g + (lt.g - dk.g) * k
        b = dk.b + (lt.b - dk.b) * k
        break
      }
    }
    if (adjust) {
      r = cf * (r + br - 128) + 128
      g = cf * (g + br - 128) + 128
      b = cf * (b + br - 128) + 128
      if (sat !== 1) {
        const l = luma(r, g, b)
        r = l + (r - l) * sat
        g = l + (g - l) * sat
        b = l + (b - l) * sat
      }
    }
    d[i] = r
    d[i + 1] = g
    d[i + 2] = b
  }
  return d
}

/** 3x3 convolution of the colour channels (edges repeat). Returns a new array; alpha is copied. */
export function convolve3x3(d: Uint8ClampedArray, w: number, h: number, k: number[]): Uint8ClampedArray {
  const out = new Uint8ClampedArray(d.length)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const o = (y * w + x) * 4
      for (let c = 0; c < 3; c++) {
        let s = 0
        for (let ky = -1; ky <= 1; ky++) {
          const yy = clamp(y + ky, 0, h - 1)
          for (let kx = -1; kx <= 1; kx++) s += d[(yy * w + clamp(x + kx, 0, w - 1)) * 4 + c] * k[(ky + 1) * 3 + kx + 1]
        }
        out[o + c] = s
      }
      out[o + 3] = d[o + 3]
    }
  }
  return out
}

export const sharpenKernel = (amount: number) => {
  const a = clamp(amount, 0, 100) / 100
  return [0, -a, 0, -a, 1 + 4 * a, -a, 0, -a, 0]
}

/** Box widths for three passes that approximate a Gaussian of the given sigma. */
export function boxesForGauss(sigma: number, n = 3): number[] {
  const wIdeal = Math.sqrt((12 * sigma * sigma) / n + 1)
  let wl = Math.floor(wIdeal)
  if (wl % 2 === 0) wl--
  const wu = wl + 2
  const m = Math.round((12 * sigma * sigma - n * wl * wl - 4 * n * wl - 3 * n) / (-4 * wl - 4))
  return Array.from({ length: n }, (_, i) => (i < m ? wl : wu))
}

function boxPass(src: Uint8ClampedArray, dst: Uint8ClampedArray, w: number, h: number, r: number, horizontal: boolean) {
  const len = horizontal ? w : h
  const lines = horizontal ? h : w
  const step = horizontal ? 1 : w
  const div = 2 * r + 1
  for (let line = 0; line < lines; line++) {
    const base = horizontal ? line * w : line
    let sum = 0
    for (let k = -r; k <= r; k++) sum += src[base + clamp(k, 0, len - 1) * step]
    for (let i = 0; i < len; i++) {
      dst[base + i * step] = sum / div
      sum += src[base + clamp(i + r + 1, 0, len - 1) * step] - src[base + clamp(i - r, 0, len - 1) * step]
    }
  }
}

/** Gaussian-like blur (three box passes each way). Premultiplies alpha so see-through edges do not darken. In place. */
export function blurPixels(d: Uint8ClampedArray, w: number, h: number, radius: number): Uint8ClampedArray {
  if (!(radius > 0) || w < 1 || h < 1) return d
  const n = w * h
  let alpha = false
  for (let i = 3; i < d.length; i += 4)
    if (d[i] < 255) {
      alpha = true
      break
    }
  const boxes = boxesForGauss(radius).map((b) => (b - 1) / 2).filter((r) => r > 0)
  const a = new Uint8ClampedArray(n)
  const b = new Uint8ClampedArray(n)
  const alphaCh = alpha ? new Uint8ClampedArray(n) : null
  const channels = alpha ? [3, 0, 1, 2] : [0, 1, 2]
  for (const c of channels) {
    for (let i = 0; i < n; i++) a[i] = c === 3 || !alpha ? d[i * 4 + c] : (d[i * 4 + c] * d[i * 4 + 3]) / 255
    for (const r of boxes) {
      boxPass(a, b, w, h, r, true)
      boxPass(b, a, w, h, r, false)
    }
    if (c === 3) alphaCh!.set(a)
    else if (alpha) for (let i = 0; i < n; i++) d[i * 4 + c] = alphaCh![i] ? (a[i] * 255) / alphaCh![i] : 0
    else for (let i = 0; i < n; i++) d[i * 4 + c] = a[i]
  }
  if (alphaCh) for (let i = 0; i < n; i++) d[i * 4 + 3] = alphaCh[i]
  return d
}

/** Replaces each block x block square with its average colour. In place. */
export function pixelate(d: Uint8ClampedArray, w: number, h: number, block: number): Uint8ClampedArray {
  const s = Math.max(1, Math.round(block))
  for (let by = 0; by < h; by += s) {
    for (let bx = 0; bx < w; bx += s) {
      const ex = Math.min(bx + s, w)
      const ey = Math.min(by + s, h)
      let r = 0
      let g = 0
      let b = 0
      let a = 0
      let wsum = 0
      let count = 0
      for (let y = by; y < ey; y++)
        for (let x = bx; x < ex; x++) {
          const i = (y * w + x) * 4
          const al = d[i + 3]
          r += d[i] * al
          g += d[i + 1] * al
          b += d[i + 2] * al
          a += al
          wsum += al
          count++
        }
      const ar = wsum ? r / wsum : 0
      const ag = wsum ? g / wsum : 0
      const ab = wsum ? b / wsum : 0
      const aa = a / count
      for (let y = by; y < ey; y++)
        for (let x = bx; x < ex; x++) {
          const i = (y * w + x) * 4
          d[i] = ar
          d[i + 1] = ag
          d[i + 2] = ab
          d[i + 3] = aa
        }
    }
  }
  return d
}

/** Makes the corners transparent with an anti-aliased edge. r is clamped to half the shorter side, so a square at full radius becomes a circle. In place. */
export function roundCorners(d: Uint8ClampedArray, w: number, h: number, radius: number): Uint8ClampedArray {
  const r = clamp(radius, 0, Math.min(w, h) / 2)
  if (r <= 0) return d
  const span = Math.ceil(r)
  for (let y = 0; y < h; y++) {
    const inTop = y < span
    const inBottom = y >= h - span
    if (!inTop && !inBottom) continue
    for (let x = 0; x < w; x++) {
      const inLeft = x < span
      const inRight = x >= w - span
      if (!inLeft && !inRight) continue
      const px = x + 0.5
      const py = y + 0.5
      const cx = px < r ? r : px > w - r ? w - r : px
      const cy = py < r ? r : py > h - r ? h - r : py
      const dist = Math.hypot(px - cx, py - cy)
      const cover = clamp(r - dist + 0.5, 0, 1)
      if (cover < 1) d[(y * w + x) * 4 + 3] *= cover
    }
  }
  return d
}

export type WhiteOpts = { tolerance: number; softness: number; edgesOnly: boolean }

/**
 * Turns near-white pixels transparent. Distance from white is 255 minus the darkest channel; at or
 * under the tolerance a pixel goes fully clear, across the softness band it fades, and the white
 * that blended into a fading pixel is taken back out of its colour so no pale halo is left. With
 * edgesOnly, only white connected to the image border is touched, so white inside the subject stays.
 */
export function removeWhite(d: Uint8ClampedArray, w: number, h: number, o: WhiteOpts): Uint8ClampedArray {
  const t = (clamp(o.tolerance, 0, 100) / 100) * 255
  const s = (clamp(o.softness, 0, 100) / 100) * 255
  const n = w * h
  const keep = (i: number) => {
    const dist = 255 - Math.min(d[i * 4], d[i * 4 + 1], d[i * 4 + 2])
    return dist <= t ? 0 : s > 0 && dist < t + s ? (dist - t) / s : 1
  }
  let mask: Uint8Array | null = null
  if (o.edgesOnly) {
    mask = new Uint8Array(n)
    const queue = new Int32Array(n)
    let head = 0
    let tail = 0
    const push = (i: number) => {
      if (!mask![i] && keep(i) < 1) {
        mask![i] = 1
        queue[tail++] = i
      }
    }
    for (let x = 0; x < w; x++) {
      push(x)
      push((h - 1) * w + x)
    }
    for (let y = 0; y < h; y++) {
      push(y * w)
      push(y * w + w - 1)
    }
    while (head < tail) {
      const i = queue[head++]
      const x = i % w
      if (x > 0) push(i - 1)
      if (x < w - 1) push(i + 1)
      if (i >= w) push(i - w)
      if (i < n - w) push(i + w)
    }
  }
  for (let i = 0; i < n; i++) {
    if (mask && !mask[i]) continue
    const f = keep(i)
    if (f >= 1) continue
    const o4 = i * 4
    if (f > 0) for (let c = 0; c < 3; c++) d[o4 + c] = (d[o4 + c] - 255 * (1 - f)) / f
    d[o4 + 3] *= f
  }
  return d
}

export const colorDodge = (base: number, blend: number) => (blend >= 255 ? 255 : Math.min(255, (base * 255) / (255 - blend)))

/** Pencil sketch: grey, an inverted blurred copy, then colour dodge. `darkness` (0 to 100) deepens the lines. In place. */
export function sketchPixels(d: Uint8ClampedArray, w: number, h: number, radius: number, darkness: number): Uint8ClampedArray {
  const n = w * h
  const gray = new Uint8ClampedArray(n)
  for (let i = 0; i < n; i++) gray[i] = luma(d[i * 4], d[i * 4 + 1], d[i * 4 + 2])
  const inv = new Uint8ClampedArray(n * 4)
  for (let i = 0; i < n; i++) {
    inv[i * 4] = 255 - gray[i]
    inv[i * 4 + 3] = 255
  }
  blurPixels(inv, w, h, radius)
  const gamma = 1 + clamp(darkness, 0, 100) / 33
  for (let i = 0; i < n; i++) {
    const v = 255 * Math.pow(colorDodge(gray[i], inv[i * 4]) / 255, gamma)
    d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v
  }
  return d
}

export function hasTransparency(d: Uint8ClampedArray) {
  for (let i = 3; i < d.length; i += 4) if (d[i] < 255) return true
  return false
}

/** Average of the visible pixels, weighted by opacity; null when nothing is visible. */
export function averageColor(d: Uint8ClampedArray): Rgb | null {
  let r = 0
  let g = 0
  let b = 0
  let a = 0
  for (let i = 0; i < d.length; i += 4) {
    const al = d[i + 3]
    r += d[i] * al
    g += d[i + 1] * al
    b += d[i + 2] * al
    a += al
  }
  return a ? { r: Math.round(r / a), g: Math.round(g / a), b: Math.round(b / a) } : null
}

/** Median cut: split the colour box with the widest channel at its median until there are k boxes or none can split. Mostly-transparent pixels are ignored. Sorted most common first. */
export function medianCut(d: Uint8ClampedArray, k: number): (Rgb & { count: number })[] {
  const idx: number[] = []
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] >= 128) idx.push(i)
  if (!idx.length) return []
  type Box = { px: number[]; ch: number; range: number }
  const measure = (px: number[]): Box => {
    const lo = [255, 255, 255]
    const hi = [0, 0, 0]
    for (const i of px)
      for (let c = 0; c < 3; c++) {
        const v = d[i + c]
        if (v < lo[c]) lo[c] = v
        if (v > hi[c]) hi[c] = v
      }
    const ranges = hi.map((v, c) => v - lo[c])
    const ch = ranges.indexOf(Math.max(...ranges))
    return { px, ch, range: ranges[ch] }
  }
  const boxes = [measure(idx)]
  while (boxes.length < k) {
    let best = -1
    for (let i = 0; i < boxes.length; i++) if (boxes[i].range > 0 && (best < 0 || boxes[i].range * boxes[i].px.length > boxes[best].range * boxes[best].px.length)) best = i
    if (best < 0) break
    const box = boxes[best]
    const sorted = box.px.sort((a, b) => d[a + box.ch] - d[b + box.ch])
    let cut = sorted.length >> 1
    // never split a run of equal values, so each side is a distinct colour range
    const mid = d[sorted[cut] + box.ch]
    while (cut > 0 && d[sorted[cut - 1] + box.ch] === mid) cut--
    if (cut === 0) {
      cut = sorted.length >> 1
      while (cut < sorted.length && d[sorted[cut] + box.ch] === mid) cut++
    }
    boxes.splice(best, 1, measure(sorted.slice(0, cut)), measure(sorted.slice(cut)))
  }
  return boxes
    .map((b) => {
      let r = 0
      let g = 0
      let bl = 0
      for (const i of b.px) {
        r += d[i]
        g += d[i + 1]
        bl += d[i + 2]
      }
      const c = b.px.length
      return { r: Math.round(r / c), g: Math.round(g / c), b: Math.round(bl / c), count: c }
    })
    .sort((a, b) => b.count - a.count)
}

export const RAMPS: Record<string, string> = {
  standard: ' .:-=+*#%@',
  detailed: ' .\'`^",:;Il!i><~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$',
  blocks: ' ░▒▓█',
  simple: ' .oO@',
  binary: ' #',
}

/** Rows of text for a cols-wide picture. Characters are about twice as tall as wide, so rows are halved. */
export const asciiRows = (w: number, h: number, cols: number) => Math.max(1, Math.round((h / w) * cols * 0.5))

/** One character per pixel, light to dark along the ramp (for dark text on a light page). Transparent counts as white. */
export function asciiFromPixels(d: Uint8ClampedArray, cols: number, rows: number, ramp: string, invert: boolean): string {
  const chars = [...ramp]
  const n = chars.length
  const lines: string[] = []
  for (let y = 0; y < rows; y++) {
    let line = ''
    for (let x = 0; x < cols; x++) {
      const i = (y * cols + x) * 4
      const a = d[i + 3] / 255
      const v = a * luma(d[i], d[i + 1], d[i + 2]) + (1 - a) * 255
      let k = Math.round((1 - v / 255) * (n - 1))
      if (invert) k = n - 1 - k
      line += chars[k]
    }
    lines.push(line.trimEnd())
  }
  return lines.join('\n')
}

/** Adds -2, -3... to repeated file names. */
export function uniqueNames<T extends { name: string }>(items: T[]): T[] {
  const seen = new Map<string, number>()
  return items.map((it) => {
    const n = seen.get(it.name) ?? 0
    seen.set(it.name, n + 1)
    if (!n) return it
    const m = it.name.match(/^(.*?)(\.[^.]+)?$/)!
    return { ...it, name: `${m[1]}-${n + 1}${m[2] ?? ''}` }
  })
}

// ================================================================ canvas (browser only below)

type Cnv = HTMLCanvasElement | OffscreenCanvas
type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D

const MAX_SIDE = 16384
const MAX_AREA = 120_000_000
const ACCEPT = 'image/*,.heic,.heif'

function newCanvas(width: number, height: number, read = false): { canvas: Cnv; ctx: Ctx } {
  const w = Math.round(width)
  const h = Math.round(height)
  if (!(w >= 1 && h >= 1)) throw new KitError('The result would have no pixels. Check the size settings.')
  if (w > MAX_SIDE || h > MAX_SIDE || w * h > MAX_AREA) throw new KitError(`The result would be ${w.toLocaleString('en-US')} x ${h.toLocaleString('en-US')} pixels, which is more than a browser can draw. Use a smaller size.`)
  let canvas: Cnv
  let ctx: Ctx | null
  if (typeof OffscreenCanvas !== 'undefined') {
    canvas = new OffscreenCanvas(w, h)
    ctx = canvas.getContext('2d', { willReadFrequently: read })
  } else {
    canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    ctx = canvas.getContext('2d', { willReadFrequently: read })
  }
  if (!ctx) throw new KitError('This browser could not create a drawing surface that large. Try a smaller image.')
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  return { canvas, ctx }
}

const FORMAT_NAME: Record<OutFormat, string> = { png: 'PNG', jpg: 'JPG', webp: 'WebP' }

async function encodeCanvas(canvas: Cnv, fmt: OutFormat, quality: number): Promise<Blob> {
  const mime = OUT_MIME[fmt]
  const q = fmt === 'png' ? undefined : clamp(quality, 1, 100) / 100
  const blob = 'convertToBlob' in canvas ? await canvas.convertToBlob({ type: mime, quality: q }) : await new Promise<Blob | null>((res) => canvas.toBlob(res, mime, q))
  if (!blob) throw new KitError(`The browser could not save this as ${FORMAT_NAME[fmt]}. The image may be too large.`)
  if (blob.type !== mime) throw new KitError(`This browser cannot save ${FORMAT_NAME[fmt]} files. Choose PNG or JPG instead.`)
  return blob
}

type Save = { fmt: OutFormat; quality: number; bg: string }

/** JPG has no alpha: paint the chosen background under the picture first. */
async function save(canvas: Cnv, s: Save): Promise<Blob> {
  if (s.fmt === 'jpg') {
    const { canvas: flat, ctx } = newCanvas(canvas.width, canvas.height)
    ctx.fillStyle = s.bg || '#ffffff'
    ctx.fillRect(0, 0, flat.width, flat.height)
    ctx.drawImage(canvas, 0, 0)
    return encodeCanvas(flat, 'jpg', s.quality)
  }
  return encodeCanvas(canvas, s.fmt, s.quality)
}

/** "Same as original" keeps PNG, JPG and WebP; HEIC becomes JPG (a photo) and anything else PNG. */
function resolveFormat(choice: string, file: File): OutFormat {
  if (choice === 'png' || choice === 'jpg' || choice === 'webp') return choice
  return formatOf(file) ?? (isHeic(file) ? 'jpg' : 'png')
}

const saveOpts = (o: KitOpts, file: File): Save => ({ fmt: resolveFormat(str(o, 'format'), file), quality: num(o, 'quality') || 90, bg: str(o, 'bg') || '#ffffff' })
const fileName = (file: File, suffix: string, fmt: OutFormat) => `${stripExt(file.name) || 'image'}${suffix}.${fmt}`

/** Draws a region of `src` at a new size, halving in steps when shrinking a lot so fine detail does not alias. */
function drawScaled(ctx: Ctx, src: CanvasImageSource, s: Rect, d: Rect) {
  const tw = Math.max(1, Math.round(d.w))
  const th = Math.max(1, Math.round(d.h))
  let cur: CanvasImageSource = src
  let r = s
  for (const [w, h] of halvingSteps(Math.round(s.w), Math.round(s.h), tw, th).slice(0, -1)) {
    const step = newCanvas(w, h)
    step.ctx.drawImage(cur, r.x, r.y, r.w, r.h, 0, 0, w, h)
    cur = step.canvas
    r = { x: 0, y: 0, w, h }
  }
  ctx.drawImage(cur, r.x, r.y, r.w, r.h, d.x, d.y, d.w, d.h)
}

function toCanvas(img: Decoded, read = false) {
  const c = newCanvas(img.width, img.height, read)
  c.ctx.drawImage(img.source, 0, 0, img.width, img.height)
  return c
}

const MAX_PIXEL_WORK = 70_000_000

function readPixels(img: Decoded) {
  if (img.width * img.height > MAX_PIXEL_WORK) throw new KitError('This image has more pixels than this effect can handle in a browser tab. Shrink it with the Image Resizer first.')
  const { canvas, ctx } = toCanvas(img, true)
  return { canvas, ctx, image: ctx.getImageData(0, 0, img.width, img.height) }
}

/** Decodes each image in turn and collects what `work` returns. One bad file in a batch is skipped and named in a note. */
async function eachImage(files: File[], work: (file: File, img: Decoded) => Promise<Output[]>): Promise<KitOutput> {
  if (!files.length) throw new KitError('Add an image first.')
  const images = files.filter(isImageFile)
  if (!images.length) throw new KitError(files.length === 1 ? `${files[0].name} is not an image.` : 'None of these files is an image.')
  const out: Output[] = []
  const failed: string[] = []
  for (const file of images) {
    try {
      let img: Decoded
      try {
        img = await decodeAny(file)
      } catch (e) {
        throw new KitError(`${file.name} could not be opened. ${e instanceof Error ? e.message : ''}`.trim())
      }
      try {
        out.push(...(await work(file, img)))
      } finally {
        img.close()
      }
    } catch (e) {
      if (images.length === 1) throw e
      failed.push(file.name)
    }
    await new Promise((r) => setTimeout(r, 0))
  }
  if (!out.length) throw new KitError('None of the images could be processed.')
  const skipped = files.filter((f) => !isImageFile(f)).map((f) => f.name)
  const notes = [failed.length ? `Could not process: ${failed.join(', ')}.` : '', skipped.length ? `Skipped because they are not images: ${skipped.join(', ')}.` : ''].filter(Boolean)
  return { type: 'files', files: uniqueNames(out), preview: true, note: notes.join(' ') || undefined }
}

async function firstImage<T>(files: File[], work: (file: File, img: Decoded) => Promise<T>): Promise<T> {
  const file = files.find(isImageFile)
  if (!file) throw new KitError(files.length ? `${files[0].name} is not an image.` : 'Add an image first.')
  let img: Decoded
  try {
    img = await decodeAny(file)
  } catch (e) {
    throw new KitError(`${file.name} could not be opened. ${e instanceof Error ? e.message : ''}`.trim())
  }
  try {
    return await work(file, img)
  } finally {
    img.close()
  }
}

// ---------------------------------------------------------------- shared fields

const isLossy = (o: KitOpts) => o.format !== 'png'

function formatFields(extraBgShow?: (o: KitOpts) => boolean): KitField[] {
  return [
    {
      key: 'format',
      label: 'Save as',
      type: 'select',
      default: 'keep',
      options: [
        ['keep', 'Same format as the original'],
        ['png', 'PNG (lossless, keeps transparency)'],
        ['jpg', 'JPG (small, no transparency)'],
        ['webp', 'WebP (small, keeps transparency)'],
      ],
      help: 'HEIC photos saved in the same format come out as JPG; GIF, BMP and SVG come out as PNG.',
    },
    { key: 'quality', label: 'Quality', type: 'range', min: 40, max: 100, step: 1, default: 90, suffix: '%', show: isLossy, help: 'Used for JPG and WebP. 85 to 92 looks the same as the original to most eyes.' },
    {
      key: 'bg',
      label: 'Background colour',
      type: 'color',
      default: '#ffffff',
      show: (o) => o.format === 'jpg' || o.format === 'keep' || !!extraBgShow?.(o),
      help: 'JPG cannot store transparency, so see-through areas are filled with this colour.',
    },
  ]
}

const transparentFormat: KitField = {
  key: 'format',
  label: 'Save as',
  type: 'select',
  default: 'png',
  options: [
    ['png', 'PNG (lossless)'],
    ['webp', 'WebP (smaller)'],
  ],
  help: 'Both keep the transparent areas. JPG cannot, so it is not offered here.',
}
const transparentQuality: KitField = { key: 'quality', label: 'Quality', type: 'range', min: 40, max: 100, step: 1, default: 90, suffix: '%', show: (o) => o.format === 'webp' }

const FONTS: [string, string][] = [
  ['Arial, Helvetica, sans-serif', 'Arial / Helvetica'],
  ['Verdana, Geneva, sans-serif', 'Verdana'],
  ['"Trebuchet MS", Tahoma, sans-serif', 'Trebuchet MS'],
  ['Georgia, "Times New Roman", serif', 'Georgia'],
  ['"Times New Roman", Times, serif', 'Times New Roman'],
  ['"Courier New", Courier, monospace', 'Courier New'],
  ['Impact, "Arial Black", sans-serif', 'Impact'],
  ['system-ui, -apple-system, "Segoe UI", Roboto, sans-serif', 'System font'],
]

const PRESETS: [string, string][] = [
  ['none', 'None (adjustments only)'],
  ['grayscale', 'Grayscale'],
  ['sepia', 'Sepia'],
  ['vintage', 'Vintage'],
  ['warm', 'Warm'],
  ['cool', 'Cool'],
  ['contrast', 'High contrast'],
  ['invert', 'Invert (negative)'],
  ['threshold', 'Black and white (threshold)'],
  ['posterize', 'Posterize'],
  ['duotone', 'Duotone'],
]

const files = (multiple = true, label?: string) => ({ kind: 'files' as const, accept: ACCEPT, multiple, label: label ?? (multiple ? 'Drop images here (JPG, PNG, WebP, HEIC and more)' : 'Drop an image here') })

function fontString(o: KitOpts, px: number) {
  return `${bool(o, 'bold') ? 'bold ' : ''}${Math.max(1, Math.round(px))}px ${str(o, 'font') || FONTS[0][0]}`
}

// ================================================================ specs

export const SPECS: KitSpec[] = [
  {
    slug: 'image-resizer',
    input: files(),
    action: 'Resize images',
    fields: [
      {
        key: 'mode',
        label: 'Resize by',
        type: 'select',
        default: 'width',
        options: [
          ['width', 'Width (height follows)'],
          ['height', 'Height (width follows)'],
          ['both', 'Width and height'],
          ['percent', 'Percentage'],
        ],
      },
      { key: 'width', label: 'Width', type: 'number', default: 1080, min: 1, max: MAX_SIDE, step: 1, suffix: 'px', show: (o) => o.mode === 'width' || o.mode === 'both' },
      { key: 'height', label: 'Height', type: 'number', default: 1080, min: 1, max: MAX_SIDE, step: 1, suffix: 'px', show: (o) => o.mode === 'height' || o.mode === 'both' },
      {
        key: 'fit',
        label: 'When the shape differs',
        type: 'select',
        default: 'fit',
        options: [
          ['fit', 'Fit inside the box (keep proportions)'],
          ['fill', 'Fill the box, crop the overflow'],
          ['stretch', 'Stretch to the exact size'],
        ],
        show: (o) => o.mode === 'both',
      },
      { key: 'percent', label: 'Scale', type: 'number', default: 50, min: 1, max: 1000, step: 1, suffix: '%', show: (o) => o.mode === 'percent' },
      { key: 'noUpscale', label: 'Never make an image larger', type: 'checkbox', default: true, help: 'Enlarging adds pixels but no detail, so it is off unless you untick this.' },
      ...formatFields(),
    ],
    run: ({ files: list, opts }) => {
      const mode = (str(opts, 'mode') || 'width') as ResizeMode
      const ro: ResizeOpts = { mode, width: num(opts, 'width'), height: num(opts, 'height'), fit: (str(opts, 'fit') || 'fit') as ResizeOpts['fit'], percent: num(opts, 'percent'), noUpscale: bool(opts, 'noUpscale') }
      return eachImage(list, async (file, img) => {
        const plan = planResize(img.width, img.height, ro)
        if (!plan) throw new KitError('Enter a size above zero.')
        const { canvas, ctx } = newCanvas(plan.w, plan.h)
        drawScaled(ctx, img.source, plan.crop, { x: 0, y: 0, w: plan.w, h: plan.h })
        const s = saveOpts(opts, file)
        const suffix = mode === 'width' ? `-${plan.w}w` : mode === 'height' ? `-${plan.h}h` : mode === 'percent' && !plan.capped ? `-${Math.round(ro.percent)}pct` : `-${plan.w}x${plan.h}`
        return [{ name: fileName(file, suffix, s.fmt), blob: await save(canvas, s), note: `${img.width} x ${img.height} to ${plan.w} x ${plan.h} px${plan.capped ? ', kept from growing larger' : ''}` }]
      })
    },
  },
  {
    slug: 'crop-image',
    input: files(),
    action: 'Crop images',
    fields: [
      {
        key: 'ratio',
        label: 'Shape',
        type: 'select',
        default: '1:1',
        options: [
          ['1:1', '1:1 square'],
          ['4:3', '4:3'],
          ['3:2', '3:2'],
          ['16:9', '16:9 widescreen'],
          ['9:16', '9:16 story or reel'],
          ['4:5', '4:5 portrait post'],
          ['3:4', '3:4'],
          ['2:3', '2:3'],
          ['free', 'Free: set the box yourself'],
        ],
      },
      {
        key: 'anchor',
        label: 'Keep which part',
        type: 'select',
        default: 'center',
        options: [
          ['center', 'Centre'],
          ['top', 'Top'],
          ['bottom', 'Bottom'],
          ['left', 'Left'],
          ['right', 'Right'],
        ],
        show: (o) => o.ratio !== 'free',
        help: 'The largest box of that shape is cut from this part of the picture.',
      },
      {
        key: 'unit',
        label: 'Measure in',
        type: 'select',
        default: '%',
        options: [
          ['%', 'Percent of the image'],
          ['px', 'Pixels'],
        ],
        show: (o) => o.ratio === 'free',
      },
      { key: 'x', label: 'From the left', type: 'number', default: 10, min: 0, step: 1, show: (o) => o.ratio === 'free' },
      { key: 'y', label: 'From the top', type: 'number', default: 10, min: 0, step: 1, show: (o) => o.ratio === 'free' },
      { key: 'cw', label: 'Width', type: 'number', default: 80, min: 1, step: 1, show: (o) => o.ratio === 'free' },
      { key: 'ch', label: 'Height', type: 'number', default: 80, min: 1, step: 1, show: (o) => o.ratio === 'free' },
      ...formatFields(),
    ],
    run: ({ files: list, opts }) => {
      const co: CropOpts = { ratio: str(opts, 'ratio') || '1:1', anchor: (str(opts, 'anchor') || 'center') as Anchor, unit: str(opts, 'unit') === 'px' ? 'px' : '%', x: num(opts, 'x'), y: num(opts, 'y'), width: num(opts, 'cw'), height: num(opts, 'ch') }
      return eachImage(list, async (file, img) => {
        const r = cropRect(img.width, img.height, co)
        if (!r) throw new KitError('The crop box falls outside the image. Check the position and size.')
        const { canvas, ctx } = newCanvas(r.w, r.h)
        ctx.drawImage(img.source, r.x, r.y, r.w, r.h, 0, 0, r.w, r.h)
        const s = saveOpts(opts, file)
        const tag = co.ratio === 'free' ? `-${r.w}x${r.h}` : `-${co.ratio.replace(':', 'x')}`
        return [{ name: fileName(file, `-crop${tag}`, s.fmt), blob: await save(canvas, s), note: `${r.w} x ${r.h} px` }]
      })
    },
  },
  {
    slug: 'rotate-flip-image',
    input: files(),
    action: 'Rotate and flip',
    fields: [
      {
        key: 'rotate',
        label: 'Rotate',
        type: 'select',
        default: '90',
        options: [
          ['0', 'No rotation'],
          ['90', '90° clockwise'],
          ['180', '180°'],
          ['270', '90° anticlockwise'],
          ['custom', 'Any angle'],
        ],
      },
      { key: 'angle', label: 'Angle (clockwise)', type: 'number', default: 5, min: -360, max: 360, step: 0.1, suffix: '°', show: (o) => o.rotate === 'custom', help: 'Use a small angle such as 1.5 to straighten a crooked horizon.' },
      { key: 'clearCorners', label: 'Leave the new corners transparent', type: 'checkbox', default: true, show: (o) => o.rotate === 'custom', help: 'Untick to fill them with the background colour. JPG always fills them.' },
      { key: 'flipH', label: 'Flip horizontally (mirror)', type: 'checkbox', default: false },
      { key: 'flipV', label: 'Flip vertically (upside down)', type: 'checkbox', default: false },
      ...formatFields((o) => o.rotate === 'custom' && o.clearCorners === false),
    ],
    run: ({ files: list, opts }) => {
      const choice = str(opts, 'rotate')
      const deg = choice === 'custom' ? num(opts, 'angle') : Number(choice) || 0
      const fh = bool(opts, 'flipH')
      const fv = bool(opts, 'flipV')
      if (!deg && !fh && !fv) throw new KitError('Choose a rotation or a flip.')
      return eachImage(list, async (file, img) => {
        const b = rotatedBounds(img.width, img.height, deg)
        const { canvas, ctx } = newCanvas(b.w, b.h)
        if (choice === 'custom' && !bool(opts, 'clearCorners')) {
          ctx.fillStyle = str(opts, 'bg') || '#ffffff'
          ctx.fillRect(0, 0, b.w, b.h)
        }
        ctx.translate(b.w / 2, b.h / 2)
        ctx.rotate((deg * Math.PI) / 180)
        ctx.scale(fh ? -1 : 1, fv ? -1 : 1)
        ctx.drawImage(img.source, -img.width / 2, -img.height / 2, img.width, img.height)
        const s = saveOpts(opts, file)
        const tag = [deg ? `rotated-${String(deg).replace('.', '_').replace('-', 'minus')}` : '', fh || fv ? 'flipped' : ''].filter(Boolean).join('-')
        return [{ name: fileName(file, `-${tag}`, s.fmt), blob: await save(canvas, s) }]
      })
    },
  },
  {
    slug: 'add-text-to-image',
    input: files(),
    action: 'Add the text',
    fields: [
      { key: 'text', label: 'Text', type: 'textarea', default: 'Your caption here', rows: 3, help: 'Press Enter for a new line.' },
      { key: 'position', label: 'Position', type: 'select', default: 'bottom', options: POSITIONS },
      { key: 'size', label: 'Text size', type: 'range', min: 1, max: 30, step: 0.5, default: 6, suffix: '% of width' },
      { key: 'font', label: 'Font', type: 'select', default: FONTS[0][0], options: FONTS },
      { key: 'bold', label: 'Bold', type: 'checkbox', default: true },
      { key: 'color', label: 'Text colour', type: 'color', default: '#ffffff' },
      { key: 'opacity', label: 'Opacity', type: 'range', min: 5, max: 100, step: 1, default: 100, suffix: '%' },
      { key: 'outline', label: 'Outline the letters', type: 'checkbox', default: true, help: 'Keeps light text readable on a busy or pale photo.' },
      { key: 'outlineColor', label: 'Outline colour', type: 'color', default: '#000000', show: (o) => o.outline === true },
      { key: 'outlineWidth', label: 'Outline thickness', type: 'range', min: 1, max: 25, step: 1, default: 8, suffix: '% of text size', show: (o) => o.outline === true },
      { key: 'margin', label: 'Distance from the edge', type: 'range', min: 0, max: 20, step: 0.5, default: 4, suffix: '%' },
      ...formatFields(),
    ],
    run: ({ files: list, opts }) => {
      const text = str(opts, 'text').replace(/\r/g, '')
      if (!text.trim()) throw new KitError('Type the text to add.')
      const lines = text.split('\n')
      return eachImage(list, async (file, img) => {
        const { canvas, ctx } = toCanvas(img)
        const W = img.width
        const H = img.height
        const px = (W * num(opts, 'size')) / 100
        ctx.font = fontString(opts, px)
        const outline = bool(opts, 'outline')
        const ow = outline ? (px * num(opts, 'outlineWidth')) / 100 : 0
        const lh = px * 1.25
        const bw = Math.max(...lines.map((l) => ctx.measureText(l).width)) + ow
        const bh = lh * lines.length + ow
        const margin = (Math.min(W, H) * num(opts, 'margin')) / 100
        const p = placeBlock(str(opts, 'position') || 'bottom', W, H, bw, bh, margin)
        ctx.globalAlpha = clamp(num(opts, 'opacity'), 0, 100) / 100
        ctx.textAlign = p.align
        ctx.textBaseline = 'middle'
        ctx.lineJoin = 'round'
        const lx = p.align === 'left' ? p.x + ow / 2 : p.align === 'right' ? p.x + bw - ow / 2 : p.x + bw / 2
        lines.forEach((line, i) => {
          const ly = p.y + ow / 2 + lh * (i + 0.5)
          if (outline && ow > 0) {
            ctx.strokeStyle = str(opts, 'outlineColor') || '#000000'
            ctx.lineWidth = ow
            ctx.strokeText(line, lx, ly)
          }
          ctx.fillStyle = str(opts, 'color') || '#ffffff'
          ctx.fillText(line, lx, ly)
        })
        const s = saveOpts(opts, file)
        return [{ name: fileName(file, '-text', s.fmt), blob: await save(canvas, s) }]
      })
    },
  },
  {
    slug: 'image-watermark',
    input: files(),
    action: 'Add watermark',
    fields: [
      { key: 'text', label: 'Watermark text', type: 'text', default: '© Your Name', placeholder: 'e.g. © Studio Name or DRAFT' },
      {
        key: 'mode',
        label: 'Layout',
        type: 'select',
        default: 'tiled',
        options: [
          ['tiled', 'Tiled across the whole image'],
          ['single', 'Once'],
        ],
        help: 'Tiled is much harder to crop or paint out.',
      },
      { key: 'position', label: 'Position', type: 'select', default: 'bottom-right', options: POSITIONS, show: (o) => o.mode === 'single' },
      { key: 'size', label: 'Text size', type: 'range', min: 1, max: 30, step: 0.5, default: 5, suffix: '% of width' },
      { key: 'opacity', label: 'Opacity', type: 'range', min: 5, max: 100, step: 1, default: 30, suffix: '%' },
      { key: 'angle', label: 'Angle', type: 'range', min: -90, max: 90, step: 1, default: -30, suffix: '°' },
      { key: 'spacing', label: 'Space between repeats', type: 'range', min: 20, max: 400, step: 10, default: 120, suffix: '% of text size', show: (o) => o.mode !== 'single' },
      { key: 'color', label: 'Colour', type: 'color', default: '#808080', help: 'Mid grey shows on both light and dark photos.' },
      { key: 'font', label: 'Font', type: 'select', default: FONTS[0][0], options: FONTS },
      { key: 'bold', label: 'Bold', type: 'checkbox', default: true },
      ...formatFields(),
    ],
    run: ({ files: list, opts }) => {
      const text = str(opts, 'text').replace(/\s+/g, ' ').trim()
      if (!text) throw new KitError('Type the watermark text.')
      return eachImage(list, async (file, img) => {
        const { canvas, ctx } = toCanvas(img)
        const W = img.width
        const H = img.height
        const px = (W * num(opts, 'size')) / 100
        const deg = num(opts, 'angle')
        ctx.font = fontString(opts, px)
        ctx.fillStyle = str(opts, 'color') || '#808080'
        ctx.globalAlpha = clamp(num(opts, 'opacity'), 0, 100) / 100
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        const tw = ctx.measureText(text).width
        if (str(opts, 'mode') === 'single') {
          const rb = rotatedBounds(tw, px * 1.2, deg)
          const p = placeBlock(str(opts, 'position') || 'bottom-right', W, H, rb.w, rb.h, Math.min(W, H) * 0.03)
          ctx.translate(p.x + rb.w / 2, p.y + rb.h / 2)
          ctx.rotate((deg * Math.PI) / 180)
          ctx.fillText(text, 0, 0)
        } else {
          const gap = (px * num(opts, 'spacing')) / 100
          ctx.translate(W / 2, H / 2)
          ctx.rotate((deg * Math.PI) / 180)
          for (const [dx, dy] of tileOffsets(W, H, tw + gap, px * 1.2 + gap)) ctx.fillText(text, dx, dy)
        }
        const s = saveOpts(opts, file)
        return [{ name: fileName(file, '-watermarked', s.fmt), blob: await save(canvas, s) }]
      })
    },
  },
  {
    slug: 'image-filters',
    input: files(),
    action: 'Apply filters',
    fields: [
      { key: 'preset', label: 'Filter', type: 'select', default: 'grayscale', options: PRESETS },
      { key: 'threshold', label: 'Threshold', type: 'range', min: 1, max: 254, step: 1, default: 128, show: (o) => o.preset === 'threshold', help: 'Pixels lighter than this become white, the rest black.' },
      { key: 'levels', label: 'Levels per channel', type: 'range', min: 2, max: 16, step: 1, default: 4, show: (o) => o.preset === 'posterize' },
      { key: 'dark', label: 'Shadow colour', type: 'color', default: '#1d2b64', show: (o) => o.preset === 'duotone' },
      { key: 'light', label: 'Highlight colour', type: 'color', default: '#f8cdda', show: (o) => o.preset === 'duotone' },
      { key: 'brightness', label: 'Brightness', type: 'range', min: -100, max: 100, step: 1, default: 0 },
      { key: 'contrast', label: 'Contrast', type: 'range', min: -100, max: 100, step: 1, default: 0 },
      { key: 'saturation', label: 'Saturation', type: 'range', min: -100, max: 100, step: 1, default: 0 },
      { key: 'blur', label: 'Blur', type: 'range', min: 0, max: 20, step: 0.5, default: 0, suffix: ' px' },
      { key: 'sharpen', label: 'Sharpen', type: 'range', min: 0, max: 100, step: 1, default: 0, suffix: '%' },
      ...formatFields(),
    ],
    run: ({ files: list, opts }) => {
      const preset = (str(opts, 'preset') || 'none') as Preset
      const fo: FilterOpts = {
        preset,
        threshold: num(opts, 'threshold'),
        levels: num(opts, 'levels'),
        dark: hexToRgb(str(opts, 'dark')),
        light: hexToRgb(str(opts, 'light'), { r: 255, g: 255, b: 255 }),
        brightness: num(opts, 'brightness'),
        contrast: num(opts, 'contrast'),
        saturation: num(opts, 'saturation'),
      }
      const blur = num(opts, 'blur')
      const sharp = num(opts, 'sharpen')
      if (preset === 'none' && !fo.brightness && !fo.contrast && !fo.saturation && !blur && !sharp) throw new KitError('Choose a filter or move one of the sliders.')
      return eachImage(list, async (file, img) => {
        const { canvas, ctx, image } = readPixels(img)
        let data = applyFilter(image.data, fo)
        if (blur > 0) blurPixels(data, img.width, img.height, blur)
        if (sharp > 0) data = convolve3x3(data, img.width, img.height, sharpenKernel(sharp))
        image.data.set(data)
        ctx.putImageData(image, 0, 0)
        const s = saveOpts(opts, file)
        return [{ name: fileName(file, `-${preset === 'none' ? 'edited' : preset}`, s.fmt), blob: await save(canvas, s) }]
      })
    },
  },
  {
    slug: 'pixelate-image',
    input: files(),
    action: 'Pixelate',
    fields: [{ key: 'block', label: 'Block size', type: 'range', min: 2, max: 100, step: 1, default: 16, suffix: ' px', help: 'Bigger blocks hide more detail.' }, ...formatFields()],
    run: ({ files: list, opts }) =>
      eachImage(list, async (file, img) => {
        const { canvas, ctx, image } = readPixels(img)
        pixelate(image.data, img.width, img.height, num(opts, 'block') || 16)
        ctx.putImageData(image, 0, 0)
        const s = saveOpts(opts, file)
        return [{ name: fileName(file, '-pixelated', s.fmt), blob: await save(canvas, s) }]
      }),
  },
  {
    slug: 'blur-image',
    input: files(),
    action: 'Blur',
    fields: [{ key: 'radius', label: 'Blur strength', type: 'range', min: 1, max: 60, step: 0.5, default: 8, suffix: ' px' }, ...formatFields()],
    run: ({ files: list, opts }) =>
      eachImage(list, async (file, img) => {
        const { canvas, ctx, image } = readPixels(img)
        blurPixels(image.data, img.width, img.height, num(opts, 'radius') || 8)
        ctx.putImageData(image, 0, 0)
        const s = saveOpts(opts, file)
        return [{ name: fileName(file, '-blurred', s.fmt), blob: await save(canvas, s) }]
      }),
  },
  {
    slug: 'round-corners',
    input: files(),
    action: 'Round the corners',
    fields: [
      {
        key: 'unit',
        label: 'Radius in',
        type: 'select',
        default: '%',
        options: [
          ['%', 'Percent of the shorter side'],
          ['px', 'Pixels'],
        ],
      },
      { key: 'radius', label: 'Corner radius', type: 'number', default: 8, min: 0, step: 1, help: '50% turns a square into a circle and a rectangle into a pill.' },
      transparentFormat,
      transparentQuality,
    ],
    run: ({ files: list, opts }) =>
      eachImage(list, async (file, img) => {
        const r = str(opts, 'unit') === 'px' ? num(opts, 'radius') : (Math.min(img.width, img.height) * num(opts, 'radius')) / 100
        if (!(r > 0)) throw new KitError('Enter a corner radius above zero.')
        const { canvas, ctx, image } = readPixels(img)
        roundCorners(image.data, img.width, img.height, r)
        ctx.putImageData(image, 0, 0)
        const fmt = str(opts, 'format') === 'webp' ? 'webp' : 'png'
        return [{ name: fileName(file, '-rounded', fmt), blob: await save(canvas, { fmt, quality: num(opts, 'quality') || 90, bg: '' }) }]
      }),
  },
  {
    slug: 'circle-crop-image',
    input: files(),
    action: 'Crop to a circle',
    fields: [
      {
        key: 'anchor',
        label: 'Keep which part',
        type: 'select',
        default: 'center',
        options: [
          ['center', 'Centre'],
          ['top', 'Top (good for portraits)'],
          ['bottom', 'Bottom'],
          ['left', 'Left'],
          ['right', 'Right'],
        ],
      },
      { key: 'size', label: 'Output size', type: 'number', default: 0, min: 0, max: 8192, step: 1, suffix: 'px', help: 'Width of the circle. 0 keeps the full resolution.' },
      { key: 'ring', label: 'Ring around the edge', type: 'number', default: 0, min: 0, max: 200, step: 1, suffix: 'px' },
      { key: 'ringColor', label: 'Ring colour', type: 'color', default: '#ffffff', show: (o) => Number(o.ring) > 0 },
      transparentFormat,
      transparentQuality,
    ],
    run: ({ files: list, opts }) =>
      eachImage(list, async (file, img) => {
        const sq = cropRect(img.width, img.height, { ratio: '1:1', anchor: (str(opts, 'anchor') || 'center') as Anchor, unit: 'px', x: 0, y: 0, width: 0, height: 0 })!
        const want = num(opts, 'size')
        const side = want > 0 ? Math.min(Math.round(want), 8192) : sq.w
        const { canvas, ctx } = newCanvas(side, side, true)
        drawScaled(ctx, img.source, sq, { x: 0, y: 0, w: side, h: side })
        const ring = Math.min(num(opts, 'ring'), side / 2)
        if (ring > 0) {
          ctx.strokeStyle = str(opts, 'ringColor') || '#ffffff'
          ctx.lineWidth = ring
          ctx.beginPath()
          ctx.arc(side / 2, side / 2, side / 2 - ring / 2, 0, Math.PI * 2)
          ctx.stroke()
        }
        const image = ctx.getImageData(0, 0, side, side)
        roundCorners(image.data, side, side, side / 2)
        ctx.putImageData(image, 0, 0)
        const fmt = str(opts, 'format') === 'webp' ? 'webp' : 'png'
        return [{ name: fileName(file, '-circle', fmt), blob: await save(canvas, { fmt, quality: num(opts, 'quality') || 90, bg: '' }) }]
      }),
  },
  {
    slug: 'add-border-to-image',
    input: files(),
    action: 'Add border',
    fields: [
      {
        key: 'unit',
        label: 'Measure in',
        type: 'select',
        default: 'px',
        options: [
          ['px', 'Pixels'],
          ['%', 'Percent of the shorter side'],
        ],
        help: 'Percent gives every photo in a batch the same look whatever its size.',
      },
      { key: 'width', label: 'Border width', type: 'number', default: 20, min: 0, step: 1 },
      { key: 'color', label: 'Border colour', type: 'color', default: '#ffffff' },
      { key: 'padding', label: 'Padding inside the border', type: 'number', default: 0, min: 0, step: 1, help: 'A second band between the picture and the border, in the same unit.' },
      { key: 'padColor', label: 'Padding colour', type: 'color', default: '#000000', show: (o) => Number(o.padding) > 0 },
      ...formatFields(),
    ],
    run: ({ files: list, opts }) => {
      const bw = num(opts, 'width')
      const pad = num(opts, 'padding')
      if (bw <= 0 && pad <= 0) throw new KitError('Set a border width above zero.')
      return eachImage(list, async (file, img) => {
        const u = (v: number) => Math.round(str(opts, 'unit') === '%' ? (Math.min(img.width, img.height) * v) / 100 : v)
        const b = Math.max(0, u(bw))
        const p = Math.max(0, u(pad))
        const W = img.width + 2 * (b + p)
        const H = img.height + 2 * (b + p)
        const { canvas, ctx } = newCanvas(W, H)
        ctx.fillStyle = str(opts, 'color') || '#ffffff'
        ctx.fillRect(0, 0, W, H)
        if (p > 0) {
          ctx.fillStyle = str(opts, 'padColor') || '#000000'
          ctx.fillRect(b, b, W - 2 * b, H - 2 * b)
        }
        ctx.clearRect(b + p, b + p, img.width, img.height)
        ctx.drawImage(img.source, b + p, b + p, img.width, img.height)
        const s = saveOpts(opts, file)
        return [{ name: fileName(file, '-border', s.fmt), blob: await save(canvas, s) }]
      })
    },
  },
  {
    slug: 'image-to-base64',
    input: files(false),
    live: true,
    fields: [
      {
        key: 'as',
        label: 'Output',
        type: 'select',
        default: 'dataurl',
        options: [
          ['dataurl', 'Data URL'],
          ['base64', 'Base64 only'],
          ['img', 'HTML <img> tag'],
          ['css', 'CSS background-image'],
          ['md', 'Markdown image'],
        ],
      },
    ],
    run: async ({ files: list, opts }) => {
      const file = list[0]
      if (!file) throw new KitError('Add an image first.')
      if (file.size > 15 * 1024 * 1024) throw new KitError(`This file is ${formatBytes(file.size)}. Base64 makes it a third larger again, which is too much to paste anywhere useful. Use an image under 15 MB.`)
      const sniff = sniffImageType(new Uint8Array(await file.slice(0, 512).arrayBuffer()))
      if (!sniff && !file.type.startsWith('image/')) throw new KitError(`${file.name} does not look like an image.`)
      const mime = sniff?.mime || file.type
      const raw = await readAsDataURL(file)
      const b64 = raw.slice(raw.indexOf(',') + 1)
      const url = `data:${mime};base64,${b64}`
      const alt = stripExt(file.name).replace(/[-_]+/g, ' ').replace(/["<>&]/g, '')
      const text = { dataurl: url, base64: b64, img: `<img src="${url}" alt="${alt}">`, css: `background-image: url("${url}");`, md: `![${alt}](${url})` }[str(opts, 'as')] ?? url
      return { type: 'text', text, filename: `${stripExt(file.name) || 'image'}-base64.txt` }
    },
  },
  {
    slug: 'base64-to-image',
    input: {
      kind: 'text',
      label: 'Data URL or base64',
      placeholder: 'data:image/png;base64,iVBORw0KGgo... or just the base64 part',
      rows: 8,
      sample: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAN0lEQVR42mNgoAV44RH6HxumSDNRhhDSjNcQYjVjNYRUzRiGjBpABQMojkaqJCSqJGWqZCZSAQA9R4iARERD8gAAAABJRU5ErkJggg==',
    },
    action: 'Decode image',
    fields: [{ key: 'name', label: 'File name', type: 'text', default: 'image', placeholder: 'image' }],
    run: ({ text, opts }) => {
      const { bytes, type } = parseBase64Image(text)
      const base = (str(opts, 'name').trim() || 'image').replace(/[\\/:*?"<>|]+/g, '-').replace(/\.[a-z0-9]{2,4}$/i, '')
      const blob = new Blob([bytes as BlobPart], { type: type.mime })
      return { type: 'files', files: [{ name: `${base}.${type.ext}`, blob }], preview: true, note: `${type.label} image, ${formatBytes(bytes.length)}.` }
    },
  },
  {
    slug: 'favicon-generator',
    input: files(false, 'Drop a square logo or icon (PNG or SVG works best)'),
    action: 'Make the favicons',
    fields: [
      {
        key: 'fit',
        label: 'If the image is not square',
        type: 'select',
        default: 'pad',
        options: [
          ['pad', 'Fit inside with transparent space'],
          ['crop', 'Crop the middle square'],
        ],
      },
      { key: 'padding', label: 'Inner padding', type: 'range', min: 0, max: 25, step: 1, default: 0, suffix: '%', help: 'Breathing room around the logo, useful for round app icons.' },
      { key: 'appleBg', label: 'Apple touch icon background', type: 'color', default: '#ffffff', help: 'iPhones show transparency as black, so this icon gets a solid colour.' },
      { key: 'name', label: 'Site name', type: 'text', default: 'My Website' },
      { key: 'shortName', label: 'Short name', type: 'text', default: '', placeholder: 'Shown under the home screen icon' },
      { key: 'theme', label: 'Theme colour', type: 'color', default: '#ffffff' },
    ],
    run: ({ files: list, opts }) =>
      firstImage(list, async (_file, img) => {
        const sq = str(opts, 'fit') === 'crop' ? cropRect(img.width, img.height, { ratio: '1:1', anchor: 'center', unit: 'px', x: 0, y: 0, width: 0, height: 0 })! : { x: 0, y: 0, w: img.width, h: img.height }
        const padPct = clamp(num(opts, 'padding'), 0, 40) / 100
        const render = async (size: number, bg?: string) => {
          const { canvas, ctx } = newCanvas(size, size)
          if (bg) {
            ctx.fillStyle = bg
            ctx.fillRect(0, 0, size, size)
          }
          const inner = size * (1 - 2 * padPct)
          const s = Math.min(inner / sq.w, inner / sq.h)
          const w = sq.w * s
          const h = sq.h * s
          drawScaled(ctx, img.source, sq, { x: (size - w) / 2, y: (size - h) / 2, w, h })
          return encodeCanvas(canvas, 'png', 100)
        }
        const ico = await Promise.all([16, 32, 48].map(async (size) => ({ size, png: new Uint8Array(await (await render(size)).arrayBuffer()) })))
        const theme = str(opts, 'theme') || '#ffffff'
        const name = str(opts, 'name').trim() || 'My Website'
        const out: Output[] = [
          { name: 'favicon.ico', blob: new Blob([buildIco(ico) as BlobPart], { type: 'image/x-icon' }), note: '16, 32 and 48 px inside one file' },
          { name: 'apple-touch-icon.png', blob: await render(180, str(opts, 'appleBg') || '#ffffff'), note: '180 x 180' },
          { name: 'android-chrome-192x192.png', blob: await render(192) },
          { name: 'android-chrome-512x512.png', blob: await render(512) },
          { name: 'site.webmanifest', blob: new Blob([webManifest({ name, shortName: str(opts, 'shortName').trim(), theme, background: theme })], { type: 'application/manifest+json' }) },
          { name: 'favicon-html-snippet.txt', blob: new Blob([faviconHtml(theme) + '\n'], { type: 'text/plain' }), note: 'Paste into the <head> of every page' },
        ]
        const small = Math.min(sq.w, sq.h) < 512
        return { type: 'files', files: out, preview: true, note: `Upload these files to the root of your site and paste the snippet into your page head.${small ? ' Your image is smaller than 512 px, so the largest icon is enlarged and may look soft.' : ''}` } as KitOutput
      }),
  },
  {
    slug: 'color-palette-extractor',
    input: files(false),
    live: true,
    fields: [{ key: 'count', label: 'Number of colours', type: 'range', min: 5, max: 12, step: 1, default: 6 }],
    run: ({ files: list, opts }) =>
      firstImage(list, async (_file, img) => {
        const scale = Math.min(1, 200 / Math.max(img.width, img.height))
        const w = Math.max(1, Math.round(img.width * scale))
        const h = Math.max(1, Math.round(img.height * scale))
        const { ctx } = newCanvas(w, h, true)
        drawScaled(ctx, img.source, { x: 0, y: 0, w: img.width, h: img.height }, { x: 0, y: 0, w, h })
        const colors = medianCut(ctx.getImageData(0, 0, w, h).data, clamp(Math.round(num(opts, 'count')) || 6, 2, 16))
        if (!colors.length) throw new KitError('This image is fully transparent, so it has no colours to pick.')
        const total = colors.reduce((s, c) => s + c.count, 0)
        const swatches = colors.map((c) => ({ hex: toHex(c.r, c.g, c.b), label: `${Math.max(1, Math.round((c.count / total) * 100))}%` }))
        const css = `:root {\n${swatches.map((s, i) => `  --palette-${i + 1}: ${s.hex};`).join('\n')}\n}`
        return { type: 'color', swatches, text: css } as KitOutput
      }),
  },
  {
    slug: 'image-to-ascii',
    input: files(false),
    live: true,
    fields: [
      { key: 'cols', label: 'Width', type: 'range', min: 20, max: 300, step: 5, default: 100, suffix: ' characters' },
      {
        key: 'ramp',
        label: 'Characters',
        type: 'select',
        default: 'standard',
        options: [
          ['standard', 'Standard  .:-=+*#%@'],
          ['detailed', 'Detailed (70 characters)'],
          ['blocks', 'Blocks ░▒▓█'],
          ['simple', 'Simple  .oO@'],
          ['binary', 'Two tone  #'],
        ],
      },
      { key: 'invert', label: 'Invert (for light text on a dark background)', type: 'checkbox', default: false },
    ],
    run: ({ files: list, opts }) =>
      firstImage(list, async (file, img) => {
        const cols = clamp(Math.round(num(opts, 'cols')) || 100, 5, 1000)
        const rows = asciiRows(img.width, img.height, cols)
        const { ctx } = newCanvas(cols, rows, true)
        drawScaled(ctx, img.source, { x: 0, y: 0, w: img.width, h: img.height }, { x: 0, y: 0, w: cols, h: rows })
        const text = asciiFromPixels(ctx.getImageData(0, 0, cols, rows).data, cols, rows, RAMPS[str(opts, 'ramp')] ?? RAMPS.standard, bool(opts, 'invert'))
        return { type: 'text', text, mono: true, filename: `${stripExt(file.name) || 'image'}-ascii.txt` } as KitOutput
      }),
  },
  {
    slug: 'image-collage',
    input: files(true, 'Drop two or more images, in the order you want them'),
    action: 'Make the collage',
    fields: [
      {
        key: 'layout',
        label: 'Layout',
        type: 'select',
        default: 'grid',
        options: [
          ['grid', 'Grid'],
          ['horizontal', 'One row, side by side'],
          ['vertical', 'One column, stacked'],
        ],
      },
      { key: 'columns', label: 'Columns', type: 'number', default: 2, min: 1, max: 20, step: 1, show: (o) => o.layout === 'grid' },
      { key: 'uniform', label: 'Make the pictures match', type: 'checkbox', default: true, help: 'Same height in a row, same width in a column, and every grid cell filled (cropping a little if needed).' },
      { key: 'gap', label: 'Gap and margin', type: 'number', default: 12, min: 0, max: 500, step: 1, suffix: 'px' },
      { key: 'background', label: 'Background colour', type: 'color', default: '#ffffff' },
      { key: 'maxSide', label: 'Longest side at most', type: 'number', default: 4000, min: 200, max: MAX_SIDE, step: 100, suffix: 'px' },
      {
        key: 'format',
        label: 'Save as',
        type: 'select',
        default: 'jpg',
        options: [
          ['jpg', 'JPG'],
          ['png', 'PNG'],
          ['webp', 'WebP'],
        ],
      },
      { key: 'quality', label: 'Quality', type: 'range', min: 40, max: 100, step: 1, default: 90, suffix: '%', show: isLossy },
    ],
    run: async ({ files: list, opts }) => {
      const images = list.filter(isImageFile)
      if (images.length < 2) throw new KitError('Add at least two images to make a collage.')
      const decoded: Decoded[] = []
      try {
        for (const f of images) {
          try {
            decoded.push(await decodeAny(f))
          } catch {
            throw new KitError(`${f.name} could not be opened.`)
          }
        }
        let layout = collageLayout(
          decoded.map((d) => ({ w: d.width, h: d.height })),
          { layout: (str(opts, 'layout') || 'grid') as CollageOpts['layout'], columns: num(opts, 'columns') || 2, gap: num(opts, 'gap'), uniform: bool(opts, 'uniform') },
        )
        const max = clamp(num(opts, 'maxSide') || 4000, 100, MAX_SIDE)
        const s = Math.min(1, max / Math.max(layout.width, layout.height), Math.sqrt(MAX_AREA / 2 / (layout.width * layout.height)))
        layout = scaleLayout(layout, s)
        const { canvas, ctx } = newCanvas(layout.width, layout.height)
        const bg = str(opts, 'background') || '#ffffff'
        ctx.fillStyle = bg
        ctx.fillRect(0, 0, layout.width, layout.height)
        decoded.forEach((d, i) => {
          const { src, dst } = fitInto(d.width, d.height, layout.cells[i], layout.fit)
          drawScaled(ctx, d.source, src, dst)
        })
        const fmt = (['png', 'jpg', 'webp'].includes(str(opts, 'format')) ? str(opts, 'format') : 'jpg') as OutFormat
        const blob = await save(canvas, { fmt, quality: num(opts, 'quality') || 90, bg })
        return { type: 'files', files: [{ name: `collage.${fmt}`, blob, note: `${layout.width} x ${layout.height} px, ${decoded.length} images` }], preview: true }
      } finally {
        decoded.forEach((d) => d.close())
      }
    },
  },
  {
    slug: 'split-image',
    input: files(),
    action: 'Split into tiles',
    fields: [
      { key: 'rows', label: 'Rows', type: 'number', default: 1, min: 1, max: 20, step: 1 },
      { key: 'cols', label: 'Columns', type: 'number', default: 3, min: 1, max: 20, step: 1, help: '1 row by 3 columns makes a three-slide carousel from a wide panorama.' },
      ...formatFields(),
    ],
    run: ({ files: list, opts }) => {
      const rows = clamp(Math.round(num(opts, 'rows')), 1, 20)
      const cols = clamp(Math.round(num(opts, 'cols')), 1, 20)
      if (rows * cols < 2) throw new KitError('Choose at least two tiles, for example 1 row and 2 columns.')
      return eachImage(list, async (file, img) => {
        if (img.width < cols || img.height < rows) throw new KitError(`${file.name} is too small to split into that many tiles.`)
        const s = saveOpts(opts, file)
        const out: Output[] = []
        const rects = splitRects(img.width, img.height, rows, cols)
        for (let i = 0; i < rects.length; i++) {
          const r = rects[i]
          const { canvas, ctx } = newCanvas(r.w, r.h)
          ctx.drawImage(img.source, r.x, r.y, r.w, r.h, 0, 0, r.w, r.h)
          const tag = rows === 1 || cols === 1 ? `-${i + 1}` : `-r${Math.floor(i / cols) + 1}c${(i % cols) + 1}`
          out.push({ name: fileName(file, tag, s.fmt), blob: await save(canvas, s) })
        }
        return out
      })
    },
  },
  {
    slug: 'remove-white-background',
    input: files(),
    action: 'Remove the white',
    fields: [
      { key: 'tolerance', label: 'Tolerance', type: 'range', min: 0, max: 60, step: 1, default: 8, suffix: '%', help: 'How far from pure white still counts as background. Raise it for off-white paper or a JPG with noise.' },
      { key: 'softness', label: 'Edge softness', type: 'range', min: 0, max: 40, step: 1, default: 10, suffix: '%', help: 'A band of partly transparent pixels that keeps edges smooth instead of jagged.' },
      { key: 'edgesOnly', label: 'Only remove white touching the edges', type: 'checkbox', default: true, help: 'Keeps white inside the subject, such as eyes, teeth or a white shirt. Untick to clear every near-white pixel.' },
      transparentFormat,
      transparentQuality,
    ],
    run: ({ files: list, opts }) =>
      eachImage(list, async (file, img) => {
        const { canvas, ctx, image } = readPixels(img)
        removeWhite(image.data, img.width, img.height, { tolerance: num(opts, 'tolerance'), softness: num(opts, 'softness'), edgesOnly: bool(opts, 'edgesOnly') })
        ctx.putImageData(image, 0, 0)
        const fmt = str(opts, 'format') === 'webp' ? 'webp' : 'png'
        return [{ name: fileName(file, '-transparent', fmt), blob: await save(canvas, { fmt, quality: num(opts, 'quality') || 90, bg: '' }) }]
      }),
  },
  {
    slug: 'image-info',
    input: files(true, 'Drop one or more images'),
    live: true,
    run: async ({ files: list }) => {
      const images = list.filter(isImageFile)
      if (!images.length) throw new KitError(list.length ? 'None of these files is an image.' : 'Add an image first.')
      const infos: { name: string; rows: [string, string][] }[] = []
      for (const file of images) {
        const sniff = sniffImageType(new Uint8Array(await file.slice(0, 512).arrayBuffer()))
        const rows: [string, string][] = []
        try {
          await firstImage([file], async (_f, img) => {
            const W = img.width
            const H = img.height
            rows.push(['Dimensions', `${W.toLocaleString('en-US')} x ${H.toLocaleString('en-US')} px`])
            rows.push(['Megapixels', `${((W * H) / 1e6).toFixed(W * H < 1e6 ? 2 : 1)} MP`])
            rows.push(['Aspect ratio', aspectLabel(W, H)])
            rows.push(['Orientation', W === H ? 'Square' : W > H ? 'Landscape' : 'Portrait'])
            const scale = Math.min(1, 512 / Math.max(W, H))
            const sw = Math.max(1, Math.round(W * scale))
            const sh = Math.max(1, Math.round(H * scale))
            const { ctx } = newCanvas(sw, sh, true)
            ctx.drawImage(img.source, 0, 0, sw, sh)
            const data = ctx.getImageData(0, 0, sw, sh).data
            const avg = averageColor(data)
            rows.push(['Transparency', hasTransparency(data) ? 'Yes, some pixels are see-through' : 'No, fully opaque'])
            rows.push(['Average colour', avg ? toHex(avg.r, avg.g, avg.b) : 'None (fully transparent)'])
          })
        } catch {
          rows.push(['Dimensions', 'This browser could not decode the pixels'])
        }
        rows.push(['File type', sniff ? `${sniff.label} (${sniff.mime})` : file.type || 'Unknown'])
        rows.push(['File size', `${formatBytes(file.size)} (${file.size.toLocaleString('en-US')} bytes)`])
        infos.push({ name: file.name, rows })
      }
      const note = 'Dimensions are after the camera rotation flag is applied, so they match how the photo looks.'
      if (infos.length === 1) return { type: 'rows', headline: infos[0].name, rows: infos[0].rows, note }
      const head = ['File', ...infos[0].rows.map(([k]) => k)]
      const body = infos.map((i) => [i.name, ...head.slice(1).map((k) => i.rows.find(([l]) => l === k)?.[1] ?? '')])
      return { type: 'table', head, body, filename: 'image-info.csv' }
    },
  },
  {
    slug: 'photo-to-sketch',
    input: files(),
    action: 'Make the sketch',
    fields: [
      { key: 'radius', label: 'Line softness', type: 'range', min: 1, max: 40, step: 0.5, default: 8, suffix: ' px', help: 'Small values give fine pencil lines, large values broad charcoal shading.' },
      { key: 'darkness', label: 'Darkness', type: 'range', min: 0, max: 100, step: 1, default: 30, suffix: '%' },
      ...formatFields(),
    ],
    run: ({ files: list, opts }) =>
      eachImage(list, async (file, img) => {
        const { canvas, ctx, image } = readPixels(img)
        sketchPixels(image.data, img.width, img.height, num(opts, 'radius') || 8, num(opts, 'darkness'))
        ctx.putImageData(image, 0, 0)
        const s = saveOpts(opts, file)
        return [{ name: fileName(file, '-sketch', s.fmt), blob: await save(canvas, s) }]
      }),
  },
]
