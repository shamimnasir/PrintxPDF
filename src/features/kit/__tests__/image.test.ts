import { describe, expect, it } from 'vitest'
import {
  SPECS,
  applyFilter,
  asciiFromPixels,
  asciiRows,
  aspectLabel,
  averageColor,
  blurPixels,
  boxesForGauss,
  buildIco,
  collageLayout,
  colorDodge,
  convolve3x3,
  cropRect,
  faviconHtml,
  fitInto,
  halvingSteps,
  hasTransparency,
  hexToRgb,
  medianCut,
  parseBase64Image,
  pixelate,
  placeBlock,
  planResize,
  removeWhite,
  rotatedBounds,
  roundCorners,
  sharpenKernel,
  sketchPixels,
  sniffImageType,
  splitRects,
  tileOffsets,
  toHex,
  uniqueNames,
  webManifest,
} from '../specs/image'
import catalog from '../catalog/image'
import { KitError } from '../types'

/** w x h pixels, all the same RGBA. */
const solid = (w: number, h: number, rgba: number[]) => {
  const d = new Uint8ClampedArray(w * h * 4)
  for (let i = 0; i < w * h; i++) d.set(rgba, i * 4)
  return d
}
const px = (...pixels: number[][]) => new Uint8ClampedArray(pixels.flat())
const at = (d: Uint8ClampedArray, i: number) => [...d.slice(i * 4, i * 4 + 4)]

describe('image catalog and specs', () => {
  it('has a spec for every listed tool and a listing for every spec', () => {
    expect(SPECS.map((s) => s.slug).sort()).toEqual(catalog.map((t) => t.slug).sort())
  })

  it('lists every tool in the image category with a short summary', () => {
    for (const t of catalog) {
      expect(t.category).toBe('image')
      expect(t.custom).toBe('kit')
      expect(t.short.length, t.slug).toBeLessThanOrEqual(32)
    }
  })
})

describe('colour helpers', () => {
  it('parses and prints hex', () => {
    expect(hexToRgb('#fff')).toEqual({ r: 255, g: 255, b: 255 })
    expect(hexToRgb('1d2b64')).toEqual({ r: 29, g: 43, b: 100 })
    expect(hexToRgb('nope', { r: 1, g: 2, b: 3 })).toEqual({ r: 1, g: 2, b: 3 })
    expect(toHex(255, 0, 128.4)).toBe('#ff0080')
    expect(toHex(300, -5, 0)).toBe('#ff0000')
  })
})

describe('geometry', () => {
  const base = { width: 0, height: 0, fit: 'fit' as const, percent: 100, noUpscale: true }

  it('plans a resize by width, height and percent', () => {
    expect(planResize(4000, 3000, { ...base, mode: 'width', width: 1080 })).toMatchObject({ w: 1080, h: 810, capped: false })
    expect(planResize(4000, 3000, { ...base, mode: 'height', height: 300 })).toMatchObject({ w: 400, h: 300 })
    expect(planResize(4000, 3000, { ...base, mode: 'percent', percent: 25 })).toMatchObject({ w: 1000, h: 750 })
    expect(planResize(4000, 3000, { ...base, mode: 'width', width: 0 })).toBeNull()
  })

  it('never upscales unless asked', () => {
    expect(planResize(800, 600, { ...base, mode: 'width', width: 1600 })).toMatchObject({ w: 800, h: 600, capped: true })
    expect(planResize(800, 600, { ...base, mode: 'width', width: 1600, noUpscale: false })).toMatchObject({ w: 1600, h: 1200, capped: false })
  })

  it('fits, fills and stretches into a box', () => {
    expect(planResize(4000, 2000, { ...base, mode: 'both', width: 1000, height: 1000, fit: 'fit' })).toMatchObject({ w: 1000, h: 500 })
    const fill = planResize(4000, 2000, { ...base, mode: 'both', width: 1000, height: 1000, fit: 'fill' })!
    expect(fill).toMatchObject({ w: 1000, h: 1000 })
    expect(fill.crop).toEqual({ x: 1000, y: 0, w: 2000, h: 2000 })
    expect(planResize(4000, 2000, { ...base, mode: 'both', width: 300, height: 900, fit: 'stretch' })).toMatchObject({ w: 300, h: 900 })
    // a fill box larger than the source shrinks but keeps its shape
    expect(planResize(500, 500, { ...base, mode: 'both', width: 1000, height: 500, fit: 'fill' })).toMatchObject({ w: 500, h: 250, capped: true })
  })

  it('halves in steps for big downscales', () => {
    expect(halvingSteps(4000, 3000, 500, 375)).toEqual([[2000, 1500], [1000, 750], [500, 375]])
    expect(halvingSteps(4000, 4000, 700, 700)).toEqual([[2000, 2000], [1000, 1000], [700, 700]])
    expect(halvingSteps(1000, 1000, 800, 800)).toEqual([[800, 800]])
    expect(halvingSteps(100, 100, 300, 300)).toEqual([[300, 300]])
  })

  it('cuts the largest box of a ratio from the anchored side', () => {
    const o = { anchor: 'center' as const, unit: 'px' as const, x: 0, y: 0, width: 0, height: 0 }
    expect(cropRect(400, 300, { ...o, ratio: '1:1' })).toEqual({ x: 50, y: 0, w: 300, h: 300 })
    expect(cropRect(400, 300, { ...o, ratio: '1:1', anchor: 'left' })).toEqual({ x: 0, y: 0, w: 300, h: 300 })
    expect(cropRect(1000, 1000, { ...o, ratio: '16:9', anchor: 'top' })).toEqual({ x: 0, y: 0, w: 1000, h: 563 })
    expect(cropRect(1000, 1000, { ...o, ratio: '16:9', anchor: 'bottom' })).toEqual({ x: 0, y: 437, w: 1000, h: 563 })
  })

  it('crops a free box in pixels or percent and clamps it to the image', () => {
    const o = { ratio: 'free', anchor: 'center' as const }
    expect(cropRect(200, 100, { ...o, unit: '%', x: 10, y: 10, width: 80, height: 80 })).toEqual({ x: 20, y: 10, w: 160, h: 80 })
    expect(cropRect(200, 100, { ...o, unit: 'px', x: 150, y: 0, width: 500, height: 50 })).toEqual({ x: 150, y: 0, w: 50, h: 50 })
    expect(cropRect(200, 100, { ...o, unit: 'px', x: 200, y: 0, width: 10, height: 10 })).toBeNull()
  })

  it('measures rotated bounds', () => {
    expect(rotatedBounds(400, 300, 90)).toEqual({ w: 300, h: 400 })
    expect(rotatedBounds(400, 300, -90)).toEqual({ w: 300, h: 400 })
    expect(rotatedBounds(400, 300, 180)).toEqual({ w: 400, h: 300 })
    expect(rotatedBounds(100, 100, 45)).toEqual({ w: 142, h: 142 })
  })

  it('places a block on the nine-point grid', () => {
    expect(placeBlock('top-left', 1000, 500, 100, 50, 10)).toEqual({ x: 10, y: 10, align: 'left' })
    expect(placeBlock('center', 1000, 500, 100, 50, 10)).toEqual({ x: 450, y: 225, align: 'center' })
    expect(placeBlock('bottom-right', 1000, 500, 100, 50, 10)).toEqual({ x: 890, y: 440, align: 'right' })
    expect(placeBlock('bottom', 1000, 500, 100, 50, 10)).toMatchObject({ x: 450, y: 440 })
  })

  it('tiles a watermark over the whole rotated area', () => {
    const t = tileOffsets(100, 100, 100, 100)
    expect(t).toHaveLength(25)
    expect(t).toContainEqual([0, 0])
    expect(t).toContainEqual([50, 100])
  })

  it('splits into tiles that cover every pixel exactly once', () => {
    const r = splitRects(10, 5, 1, 3)
    expect(r.map((x) => x.w)).toEqual([3, 4, 3])
    expect(r.reduce((s, x) => s + x.w * x.h, 0)).toBe(50)
    expect(splitRects(100, 100, 2, 2)[3]).toEqual({ x: 50, y: 50, w: 50, h: 50 })
  })

  it('lays out a collage', () => {
    const sizes = [
      { w: 400, h: 200 },
      { w: 300, h: 300 },
    ]
    const row = collageLayout(sizes, { layout: 'horizontal', columns: 2, gap: 10, uniform: true })
    expect(row.cells).toEqual([
      { x: 10, y: 10, w: 400, h: 200 },
      { x: 420, y: 10, w: 200, h: 200 },
    ])
    expect([row.width, row.height]).toEqual([630, 220])
    const col = collageLayout(sizes, { layout: 'vertical', columns: 1, gap: 0, uniform: true })
    expect(col.cells[0]).toEqual({ x: 0, y: 0, w: 300, h: 150 })
    expect(col.height).toBe(450)
    const grid = collageLayout([...sizes, ...sizes], { layout: 'grid', columns: 2, gap: 0, uniform: true })
    expect(grid.fit).toBe('cover')
    expect(grid.cells[3]).toEqual({ x: 350, y: 263, w: 350, h: 263 })
  })

  it('fits a picture into a cell by cropping or letterboxing', () => {
    const cell = { x: 0, y: 0, w: 100, h: 100 }
    expect(fitInto(200, 100, cell, 'cover').src).toEqual({ x: 50, y: 0, w: 100, h: 100 })
    expect(fitInto(200, 100, cell, 'contain').dst).toEqual({ x: 0, y: 25, w: 100, h: 50 })
  })

  it('names aspect ratios', () => {
    expect(aspectLabel(1920, 1080)).toBe('16:9')
    expect(aspectLabel(4032, 3024)).toBe('4:3')
    expect(aspectLabel(1000, 563)).toBe('≈ 16:9')
    expect(aspectLabel(1370, 1000)).toBe('1.37:1')
  })
})

describe('pixel operations', () => {
  it('grayscales with Rec. 709 weights: pure red becomes 54', () => {
    expect(at(applyFilter(px([255, 0, 0, 255]), { preset: 'grayscale' }), 0)).toEqual([54, 54, 54, 255])
    expect(at(applyFilter(px([0, 255, 0, 200]), { preset: 'grayscale' }), 0)).toEqual([182, 182, 182, 200])
  })

  it('inverts, thresholds, posterizes and applies sepia', () => {
    expect(at(applyFilter(px([10, 20, 30, 255]), { preset: 'invert' }), 0)).toEqual([245, 235, 225, 255])
    expect(at(applyFilter(px([255, 0, 0, 255]), { preset: 'threshold', threshold: 128 }), 0)).toEqual([0, 0, 0, 255])
    expect(at(applyFilter(px([200, 200, 200, 255]), { preset: 'threshold', threshold: 128 }), 0)).toEqual([255, 255, 255, 255])
    expect(at(applyFilter(px([200, 60, 128, 255]), { preset: 'posterize', levels: 2 }), 0)).toEqual([255, 0, 255, 255])
    expect(at(applyFilter(px([100, 100, 100, 255]), { preset: 'sepia' }), 0)).toEqual([135, 120, 94, 255])
  })

  it('maps duotone between the two colours by brightness', () => {
    const o = { preset: 'duotone' as const, dark: { r: 0, g: 0, b: 100 }, light: { r: 200, g: 255, b: 100 } }
    expect(at(applyFilter(px([0, 0, 0, 255]), o), 0)).toEqual([0, 0, 100, 255])
    expect(at(applyFilter(px([255, 255, 255, 255]), o), 0)).toEqual([200, 255, 100, 255])
  })

  it('adjusts brightness, contrast and saturation', () => {
    expect(at(applyFilter(px([100, 100, 100, 255]), { preset: 'none', brightness: 20 }), 0)).toEqual([151, 151, 151, 255])
    expect(at(applyFilter(px([128, 128, 128, 255]), { preset: 'none', contrast: 80 }), 0)).toEqual([128, 128, 128, 255])
    expect(at(applyFilter(px([255, 0, 0, 255]), { preset: 'none', saturation: -100 }), 0)).toEqual([54, 54, 54, 255])
    expect(at(applyFilter(px([1, 2, 3, 4]), { preset: 'none' }), 0)).toEqual([1, 2, 3, 4])
  })

  it('convolves: identity and sharpen leave a flat image alone and boost an edge', () => {
    const flat = solid(3, 3, [90, 90, 90, 255])
    expect(convolve3x3(flat, 3, 3, [0, 0, 0, 0, 1, 0, 0, 0, 0])).toEqual(flat)
    expect(convolve3x3(flat, 3, 3, sharpenKernel(100))).toEqual(flat)
    const spot = solid(3, 3, [100, 100, 100, 255])
    spot.set([150, 150, 150, 255], 4 * 4)
    expect(at(convolve3x3(spot, 3, 3, sharpenKernel(100)), 4)[0]).toBe(255)
  })

  it('blurs: boxes approximate a Gaussian, a flat image stays flat, a dot spreads', () => {
    expect(boxesForGauss(2)).toEqual([3, 3, 5])
    const flat = solid(5, 5, [40, 80, 120, 255])
    expect(blurPixels(flat.slice(), 5, 5, 3)).toEqual(flat)
    const dot = solid(9, 1, [0, 0, 0, 255])
    dot.set([255, 255, 255, 255], 4 * 4)
    blurPixels(dot, 9, 1, 1.5)
    expect(at(dot, 4)[0]).toBeLessThan(255)
    expect(at(dot, 3)[0]).toBeGreaterThan(0)
    expect(at(dot, 3)[0]).toBe(at(dot, 5)[0])
  })

  it('blurs transparent edges without darkening them', () => {
    const d = px([255, 0, 0, 255], [0, 0, 0, 0], [0, 0, 0, 0])
    blurPixels(d, 3, 1, 1)
    expect(at(d, 1)[0]).toBe(255)
    expect(at(d, 1)[3]).toBeGreaterThan(0)
  })

  it('pixelates into averaged blocks', () => {
    const d = px([0, 0, 0, 255], [255, 255, 255, 255], [100, 100, 100, 255], [100, 100, 100, 255])
    pixelate(d, 2, 2, 2)
    expect(at(d, 0)).toEqual([114, 114, 114, 255])
    expect(at(d, 3)).toEqual([114, 114, 114, 255])
  })

  it('rounds corners with transparent tips and an untouched middle', () => {
    const d = solid(10, 10, [9, 9, 9, 255])
    roundCorners(d, 10, 10, 5)
    expect(at(d, 0)[3]).toBe(0)
    expect(at(d, 9)[3]).toBe(0)
    expect(at(d, 99)[3]).toBe(0)
    expect(at(d, 55)[3]).toBe(255)
    expect(at(d, 5)[3]).toBeGreaterThan(240)
  })

  it('removes white touching the edges, keeps enclosed white unless asked', () => {
    const ring = solid(3, 3, [0, 0, 0, 255])
    ring.set([255, 255, 255, 255], 4 * 4)
    expect(at(removeWhite(ring.slice(), 3, 3, { tolerance: 5, softness: 0, edgesOnly: true }), 4)[3]).toBe(255)
    expect(at(removeWhite(ring.slice(), 3, 3, { tolerance: 5, softness: 0, edgesOnly: false }), 4)[3]).toBe(0)
    const row = px([255, 255, 255, 255], [250, 0, 0, 255], [255, 255, 255, 255])
    removeWhite(row, 3, 1, { tolerance: 5, softness: 0, edgesOnly: true })
    expect([at(row, 0)[3], at(row, 1)[3], at(row, 2)[3]]).toEqual([0, 255, 0])
  })

  it('fades the soft band and takes the white back out of its colour', () => {
    // 50% red on white is (255,128,128); halfway through the band it should come back as red at half opacity
    const d = px([255, 128, 128, 255])
    removeWhite(d, 1, 1, { tolerance: 0, softness: (127 * 2 * 100) / 255, edgesOnly: false })
    const [r, g, b, a] = at(d, 0)
    expect(a).toBe(128)
    expect(r).toBe(255)
    expect(g).toBeLessThanOrEqual(1)
    expect(b).toBeLessThanOrEqual(1)
  })

  it('sketches: a flat image is blank paper, an edge leaves a line', () => {
    expect(colorDodge(100, 255)).toBe(255)
    expect(colorDodge(100, 155)).toBe(255)
    expect(colorDodge(50, 155)).toBeCloseTo(127.5)
    const flat = solid(5, 5, [90, 120, 60, 255])
    sketchPixels(flat, 5, 5, 2, 0)
    expect(at(flat, 12)).toEqual([255, 255, 255, 255])
    const edge = new Uint8ClampedArray(10 * 4)
    for (let i = 0; i < 10; i++) edge.set(i < 5 ? [255, 255, 255, 255] : [0, 0, 0, 255], i * 4)
    sketchPixels(edge, 10, 1, 2, 0)
    expect(at(edge, 0)[0]).toBe(255)
    expect(at(edge, 5)[0]).toBeLessThan(255)
  })

  it('detects transparency and averages visible colour', () => {
    expect(hasTransparency(solid(2, 2, [1, 2, 3, 255]))).toBe(false)
    expect(hasTransparency(px([1, 2, 3, 255], [0, 0, 0, 254]))).toBe(true)
    expect(averageColor(px([255, 0, 0, 255], [0, 0, 255, 255], [0, 255, 0, 0]))).toEqual({ r: 128, g: 0, b: 128 })
    expect(averageColor(px([9, 9, 9, 0]))).toBeNull()
  })
})

describe('palette', () => {
  it('finds exactly the two colours of a two-colour image, most common first', () => {
    const d = px([255, 0, 0, 255], [0, 0, 255, 255], [0, 0, 255, 255], [255, 0, 0, 255], [0, 0, 255, 255])
    const p = medianCut(d, 5)
    expect(p.map((c) => toHex(c.r, c.g, c.b))).toEqual(['#0000ff', '#ff0000'])
    expect(p.map((c) => c.count)).toEqual([3, 2])
  })

  it('ignores transparent pixels and splits up to k colours', () => {
    expect(medianCut(px([1, 2, 3, 0]), 5)).toEqual([])
    const grey = new Uint8ClampedArray(256 * 4)
    for (let i = 0; i < 256; i++) grey.set([i, i, i, 255], i * 4)
    const p = medianCut(grey, 8)
    expect(p).toHaveLength(8)
    expect(new Set(p.map((c) => c.r)).size).toBe(8)
  })
})

describe('ascii art', () => {
  it('maps white to space and black to the densest character, or the reverse when inverted', () => {
    const d = px([255, 255, 255, 255], [0, 0, 0, 255], [128, 128, 128, 255], [0, 0, 0, 0])
    expect(asciiFromPixels(d, 4, 1, ' .:-=+*#%@', false)).toBe(' @=')
    expect(asciiFromPixels(d, 4, 1, ' .:-=+*#%@', true)).toBe('@ +@')
    expect(asciiFromPixels(px([0, 0, 0, 255], [255, 255, 255, 255]), 1, 2, ' #', false)).toBe('#\n')
  })

  it('halves the rows for character height', () => {
    expect(asciiRows(200, 100, 100)).toBe(25)
    expect(asciiRows(100, 1, 10)).toBe(1)
  })
})

describe('file formats', () => {
  it('sniffs real image types from the first bytes', () => {
    expect(sniffImageType(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10]))?.ext).toBe('png')
    expect(sniffImageType(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))?.mime).toBe('image/jpeg')
    expect(sniffImageType(new TextEncoder().encode('RIFF\0\0\0\0WEBPVP8 '))?.label).toBe('WebP')
    expect(sniffImageType(new TextEncoder().encode('\0\0\0\x18ftypheic'))?.label).toBe('HEIC')
    expect(sniffImageType(new TextEncoder().encode('\0\0\0\x1cftypavif'))?.label).toBe('AVIF')
    expect(sniffImageType(new TextEncoder().encode('<?xml version="1.0"?>\n<svg xmlns="http://www.w3.org/2000/svg"/>'))?.ext).toBe('svg')
    expect(sniffImageType(new TextEncoder().encode('hello world'))).toBeNull()
  })

  it('parses data URLs, bare base64 and wrapped forms', () => {
    const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='
    expect(parseBase64Image(`data:image/png;base64,${png}`).type.ext).toBe('png')
    expect(parseBase64Image(png).bytes[1]).toBe(0x50)
    expect(parseBase64Image(`<img src="data:image/png;base64,${png}" alt="">`).type.mime).toBe('image/png')
    expect(parseBase64Image(`background: url('data:image/png;base64,${png.slice(0, 40)}\n${png.slice(40)}');`).type.ext).toBe('png')
    // a declared type that disagrees with the bytes is ignored
    expect(parseBase64Image(`data:image/jpeg;base64,${png}`).type.ext).toBe('png')
    expect(parseBase64Image('data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%2F%3E').type.ext).toBe('svg')
  })

  it('rejects input that is not a base64 image', () => {
    expect(() => parseBase64Image('   ')).toThrow(KitError)
    expect(() => parseBase64Image('not base64 at all!')).toThrow(/not valid base64/)
    expect(() => parseBase64Image(btoa('just some text'))).toThrow(/not an image format/)
  })

  it('writes an ICO header and directory for PNG entries', () => {
    const a = new Uint8Array([1, 2, 3])
    const b = new Uint8Array([4, 5])
    const c = new Uint8Array([6])
    const ico = buildIco([
      { size: 16, png: a },
      { size: 32, png: b },
      { size: 256, png: c },
    ])
    expect([...ico.slice(0, 6)]).toEqual([0, 0, 1, 0, 3, 0])
    // first entry: 16x16, 0 colours, reserved, 1 plane, 32 bpp, 3 bytes, offset 54
    expect([...ico.slice(6, 22)]).toEqual([16, 16, 0, 0, 1, 0, 32, 0, 3, 0, 0, 0, 54, 0, 0, 0])
    const v = new DataView(ico.buffer)
    expect(v.getUint32(6 + 16 + 12, true)).toBe(57)
    expect(ico[6 + 32]).toBe(0) // 256 is written as 0
    expect(v.getUint32(6 + 32 + 12, true)).toBe(59)
    expect([...ico.slice(54)]).toEqual([1, 2, 3, 4, 5, 6])
    expect(ico.length).toBe(60)
  })

  it('writes the manifest and HTML snippet', () => {
    const m = JSON.parse(webManifest({ name: 'Acme', shortName: '', theme: '#112233', background: '#ffffff' }))
    expect(m.short_name).toBe('Acme')
    expect(m.icons.map((i: { sizes: string }) => i.sizes)).toEqual(['192x192', '512x512'])
    expect(faviconHtml('#112233')).toContain('<link rel="apple-touch-icon" href="/apple-touch-icon.png">')
    expect(faviconHtml('#112233')).toContain('content="#112233"')
  })

  it('numbers repeated output names', () => {
    expect(uniqueNames([{ name: 'a.png' }, { name: 'a.png' }, { name: 'b' }, { name: 'b' }]).map((x) => x.name)).toEqual(['a.png', 'a-2.png', 'b', 'b-2'])
  })
})

describe('specs end to end (no canvas needed)', () => {
  const run = (slug: string, ctx: Partial<Parameters<(typeof SPECS)[number]['run']>[0]>) =>
    SPECS.find((s) => s.slug === slug)!.run({ text: '', text2: '', files: [], opts: {}, ...ctx })

  it('decodes the base64 sample into a PNG file', async () => {
    const spec = SPECS.find((s) => s.slug === 'base64-to-image')!
    const out = await run('base64-to-image', { text: spec.input.kind === 'text' ? (spec.input.sample ?? '') : '', opts: { name: 'logo.png' } })
    expect(out.type).toBe('files')
    if (out.type === 'files') {
      expect(out.files[0].name).toBe('logo.png')
      expect(out.files[0].blob.type).toBe('image/png')
    }
  })

  it('asks for an image when none was added', async () => {
    await expect(run('image-resizer', { opts: { mode: 'width', width: 100 } })).rejects.toThrow(KitError)
    await expect(run('image-to-base64', {})).rejects.toThrow(/Add an image/)
    await expect(run('image-collage', { files: [new File(['x'], 'a.png', { type: 'image/png' })] })).rejects.toThrow(/at least two/)
  })
})
