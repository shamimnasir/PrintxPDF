import { describe, expect, it } from 'vitest'
import {
  NAMED_COLORS,
  SPECS,
  clampExpression,
  contrastRatio,
  formatOklch,
  gradientCss,
  harmony,
  linearGradientLine,
  luminance,
  nearestName,
  parseColor,
  parseRatio,
  parseValueList,
  ratioText,
  rgbToCmyk,
  rgbToHsl,
  rgbToHsv,
  rgbToOklch,
  shadeScale,
  shorthand,
  simplifyRatio,
  simulateCvd,
  toHex,
  typeScale,
} from '../specs/design'
import catalog from '../catalog/design'
import { KitError, type KitOpts } from '../types'

const rgb = (s: string) => parseColor(s)!
const spec = (slug: string) => SPECS.find((s) => s.slug === slug)!
const run = async (slug: string, opts: KitOpts = {}, text = '') => {
  const s = spec(slug)
  const defaults = Object.fromEntries((s.fields || []).map((f) => [f.key, f.default]))
  return s.run({ text, text2: '', files: [], opts: { ...defaults, ...opts } })
}

describe('design catalog', () => {
  it('has a spec for every listed tool and a listing for every spec', () => {
    expect(SPECS.map((s) => s.slug).sort()).toEqual(catalog.map((t) => t.slug).sort())
  })
  it('keeps listings short and in the design category', () => {
    for (const t of catalog) {
      expect(t.short.length, t.slug).toBeLessThanOrEqual(32)
      expect(t.category).toBe('design')
      expect(t.custom).toBe('kit')
    }
  })
})

describe('colour parsing', () => {
  it('knows all 148 CSS names', () => {
    expect(Object.keys(NAMED_COLORS)).toHaveLength(148)
    expect(rgb('Tomato')).toEqual({ r: 255, g: 99, b: 71, a: 1 })
    expect(rgb('transparent').a).toBe(0)
  })
  it('reads hex of every length', () => {
    expect(rgb('#f00')).toEqual({ r: 255, g: 0, b: 0, a: 1 })
    expect(rgb('f008').a).toBeCloseTo(0.533, 3)
    expect(rgb('#3366FF')).toEqual({ r: 51, g: 102, b: 255, a: 1 })
    expect(rgb('#3366ff80').a).toBeCloseTo(0.502, 3)
  })
  it('reads rgb in old and new syntax', () => {
    expect(rgb('rgb(255, 99, 71)')).toEqual({ r: 255, g: 99, b: 71, a: 1 })
    expect(rgb('rgba(255, 99, 71, 0.5)').a).toBe(0.5)
    expect(rgb('rgb(255 99 71 / 50%)')).toEqual({ r: 255, g: 99, b: 71, a: 0.5 })
    expect(rgb('rgb(100%, 0%, 50%)')).toEqual({ r: 255, g: 0, b: 127.5, a: 1 })
  })
  it('reads hsl, hwb and oklch', () => {
    expect(toHex(rgb('hsl(9, 100%, 64%)'))).toBe('#ff6347')
    expect(toHex(rgb('hsl(120deg 100% 25%)'))).toBe('#008000')
    expect(toHex(rgb('hsl(0.5turn, 100%, 50%)'))).toBe('#00ffff')
    expect(toHex(rgb('hwb(0 0% 0%)'))).toBe('#ff0000')
    expect(toHex(rgb('hwb(0 60% 60%)'))).toBe('#808080')
    // oklch round trip
    const [L, C, h] = rgbToOklch(rgb('#2f6fed'))
    expect(toHex(rgb(`oklch(${L} ${C} ${h})`))).toBe('#2f6fed')
    expect(toHex(rgb('oklch(62.8% 0.2577 29.23)'))).toBe('#ff0000')
  })
  it('rejects junk', () => {
    for (const bad of ['', 'not a colour', '#12', '#12345', 'rgb(1,2)', 'hsl(x, 1%, 1%)', 'rgb(1 2 3 4 5)']) expect(parseColor(bad), bad).toBeNull()
  })
})

describe('colour conversion', () => {
  const tomato = rgb('#ff6347')
  it('converts tomato to HSL, HSV and CMYK', () => {
    const [h, s, l] = rgbToHsl(tomato)
    expect(h).toBeCloseTo(9.13, 2)
    expect(s).toBeCloseTo(100, 5)
    expect(l).toBeCloseTo(63.92, 2)
    const [hv, sv, vv] = rgbToHsv(tomato)
    expect(hv).toBeCloseTo(9.13, 2)
    expect(sv).toBeCloseTo(72.16, 2)
    expect(vv).toBe(100)
    expect(rgbToCmyk(tomato).map(Math.round)).toEqual([0, 61, 72, 0])
    expect(rgbToCmyk(rgb('black'))).toEqual([0, 0, 0, 100])
  })
  it('formats hex and OKLCH', () => {
    expect(toHex({ r: 255, g: 99, b: 71, a: 1 })).toBe('#ff6347')
    expect(toHex({ r: 255, g: 99, b: 71, a: 0.5 })).toBe('#ff634780')
    expect(toHex({ r: 255, g: 99, b: 71, a: 0.5 }, false)).toBe('#ff6347')
    expect(formatOklch(rgb('#ff0000'))).toBe('oklch(62.8% 0.2577 29.23)')
  })
  it('finds the nearest CSS name', () => {
    expect(nearestName(rgb('#ff6347'))).toEqual({ name: 'tomato', exact: true })
    expect(nearestName(rgb('#fe6448'))).toEqual({ name: 'tomato', exact: false })
    expect(nearestName(rgb('#010101')).name).toBe('black')
  })
})

describe('contrast', () => {
  it('matches the WCAG formula', () => {
    expect(contrastRatio(rgb('#000'), rgb('#fff'))).toBeCloseTo(21, 10)
    expect(contrastRatio(rgb('#fff'), rgb('#fff'))).toBe(1)
    const grey = contrastRatio(rgb('#777777'), rgb('#ffffff'))
    expect(grey).toBeCloseTo(4.48, 2)
    expect(grey).toBeLessThan(4.5)
  })
  it('truncates rather than rounds the shown ratio', () => {
    expect(ratioText(4.499)).toBe('4.49:1')
    expect(ratioText(21)).toBe('21.00:1')
  })
  it('reports pass and fail end to end', async () => {
    const out = await run('contrast-checker', { fg: '#777777', bg: '#ffffff' })
    if (out.type !== 'rows') throw new Error('rows expected')
    expect(out.headline).toBe('4.47:1 contrast')
    expect(out.rows[0]).toEqual(['AA normal text', 'Fail (needs 4.5:1)'])
    expect(out.rows[1]).toEqual(['AA large text', 'Pass (needs 3:1)'])
    await expect(run('contrast-checker', { fg: 'nope' })).rejects.toThrow(KitError)
  })
})

describe('palettes and shades', () => {
  it('rotates hue for harmonies', () => {
    expect(harmony(rgb('#ff0000'), 'complementary').map((s) => s.hex)).toEqual(['#ff0000', '#00ffff'])
    expect(harmony(rgb('#ff0000'), 'triadic').map((s) => s.hex)).toEqual(['#ff0000', '#00ff00', '#0000ff'])
    expect(harmony(rgb('#ff0000'), 'monochrome')).toHaveLength(5)
    expect(harmony(rgb('#ff0000'), 'monochrome')[2].hex).toBe('#ff0000')
  })
  it('keeps the base at its step and darkens steadily', () => {
    for (const anchor of [200, 500, 800]) {
      const s = shadeScale(rgb('#2f6fed'), anchor)
      expect(s).toHaveLength(11)
      expect(s.find((x) => x.step === anchor)!.hex).toBe('#2f6fed')
      const lum = s.map((x) => luminance(rgb(x.hex)))
      for (let i = 1; i < lum.length; i++) expect(lum[i], `${anchor} step ${s[i].step}`).toBeLessThan(lum[i - 1])
    }
  })
  it('writes CSS variables for the scale', async () => {
    const out = await run('color-shades-generator', { base: '#2f6fed', name: 'Brand Blue' })
    if (out.type !== 'color') throw new Error('color expected')
    expect(out.text).toContain('--brand-blue-500: #2f6fed;')
    expect(out.swatches).toHaveLength(11)
  })
})

describe('units and type', () => {
  it('writes clamp() expressions', () => {
    expect(clampExpression(16, 24, 360, 1280, 16).css).toBe('clamp(1rem, 0.8043rem + 0.8696vw, 1.5rem)')
    // a zero intercept leaves vw alone; a steeper slope pushes it below zero
    expect(clampExpression(16, 64, 320, 1280, 16).css).toBe('clamp(1rem, 5vw, 4rem)')
    expect(clampExpression(16, 48, 600, 1200, 16).css).toBe('clamp(1rem, 5.3333vw - 1rem, 3rem)')
    // shrinking type keeps min below max
    expect(clampExpression(24, 16, 360, 1280, 16).css).toBe('clamp(1rem, 1.6957rem - 0.8696vw, 1.5rem)')
  })
  it('builds a modular scale', () => {
    const s = typeScale(16, 1.25)
    expect(s.map((r) => r.step)).toEqual([-2, -1, 0, 1, 2, 3, 4, 5, 6])
    expect(s[0].px).toBeCloseTo(10.24, 10)
    expect(s[2].px).toBe(16)
    expect(s[3].px).toBe(20)
    expect(s[8].px).toBeCloseTo(61.035, 3)
  })
  it('simplifies and reads ratios', () => {
    expect(simplifyRatio(1920, 1080)).toEqual([16, 9])
    expect(simplifyRatio(2.35, 1)).toEqual([47, 20])
    expect(simplifyRatio(1366, 768)).toEqual([683, 384])
    expect(parseRatio('16:9')).toEqual([16, 9])
    expect(parseRatio('4/3')).toEqual([4, 3])
    expect(parseRatio('21 x 9')).toEqual([21, 9])
    expect(parseRatio('2.39')).toEqual([2.39, 1])
    expect(parseRatio('0:9')).toBeNull()
    expect(parseRatio('wide')).toBeNull()
  })
  it('reads value lists', () => {
    expect(parseValueList('12, 16px\n1.5rem 9pt')).toEqual([
      { value: 12, unit: '' },
      { value: 16, unit: 'px' },
      { value: 1.5, unit: 'rem' },
      { value: 9, unit: 'pt' },
    ])
    expect(() => parseValueList('12 big')).toThrow(KitError)
  })
  it('converts px and rem end to end', async () => {
    const out = await run('px-to-rem', { base: 16, dir: 'px-rem' }, '24 1.5rem 12pt')
    if (out.type !== 'table') throw new Error('table expected')
    expect(out.body).toEqual([
      ['24px', '1.5rem', '18pt'],
      ['24px', '1.5rem', '18pt'],
      ['16px', '1rem', '12pt'],
    ])
    const back = await run('px-to-rem', { base: 10, dir: 'rem-px' }, '2')
    if (back.type !== 'table') throw new Error('table expected')
    expect(back.body[0][0]).toBe('20px')
    await expect(run('px-to-rem', { base: '' }, '16')).rejects.toThrow('Enter Root font size.')
  })
  it('runs the aspect ratio calculator both ways', async () => {
    const a = await run('aspect-ratio-calculator', { mode: 'simplify', w: 1920, h: 1080 })
    if (a.type !== 'rows') throw new Error('rows expected')
    expect(a.headline).toBe('16:9')
    expect(a.rows).toContainEqual(['Closest common ratio', '16:9 (HD video, YouTube) (exact)'])
    const b = await run('aspect-ratio-calculator', { mode: 'resize', ratio: '16:9', known: 'width', size: 1280 })
    if (b.type !== 'rows') throw new Error('rows expected')
    expect(b.rows[1]).toEqual(['Height', '720'])
    await expect(run('aspect-ratio-calculator', { mode: 'resize', ratio: 'wide' })).rejects.toThrow(KitError)
    await expect(run('aspect-ratio-calculator', { mode: 'simplify', w: 0 })).rejects.toThrow(KitError)
  })
})

describe('css generators', () => {
  it('places the linear gradient line like CSS does', () => {
    const side = linearGradientLine(90, 200, 100)
    expect(side.x0).toBeCloseTo(0)
    expect(side.y0).toBeCloseTo(50)
    expect(side.x1).toBeCloseTo(200)
    expect(side.y1).toBeCloseTo(50)
    const up = linearGradientLine(0, 200, 100)
    expect(up.x0).toBeCloseTo(100)
    expect(up.y0).toBeCloseTo(100)
    expect(up.y1).toBeCloseTo(0)
  })
  it('writes gradient CSS', () => {
    const stops = [
      { color: '#ff0000', pos: 0 },
      { color: '#0000ff', pos: 100 },
    ]
    expect(gradientCss('linear', 90, 'ellipse', stops)).toBe('linear-gradient(90deg, #ff0000 0%, #0000ff 100%)')
    expect(gradientCss('radial', 0, 'circle', stops)).toBe('radial-gradient(circle at center, #ff0000 0%, #0000ff 100%)')
    expect(gradientCss('linear', 90, 'ellipse', [{ color: '#0000ff', pos: 100 }, { color: '#ff0000', pos: 0 }, { color: '#00ff00', pos: 50 }])).toBe('linear-gradient(90deg, #ff0000 0%, #00ff00 50%, #0000ff 100%)')
    expect(gradientCss('conic', 45, '', stops)).toBe('conic-gradient(from 45deg at center, #ff0000 0%, #0000ff 100%)')
  })
  it('shortens corner values', () => {
    expect(shorthand(['8px', '8px', '8px', '8px'])).toBe('8px')
    expect(shorthand(['8px', '4px', '8px', '4px'])).toBe('8px 4px')
    expect(shorthand(['8px', '4px', '2px', '4px'])).toBe('8px 4px 2px')
    expect(shorthand(['1px', '2px', '3px', '4px'])).toBe('1px 2px 3px 4px')
  })
  it('makes box-shadow CSS', async () => {
    const out = await run('box-shadow-generator', { x: 0, y: 12, blur: 32, spread: -8, color: '#000000', opacity: 25, inset: true })
    if (out.type !== 'html') throw new Error('html expected')
    expect(out.text).toBe('box-shadow: inset 0px 12px 32px -8px rgba(0, 0, 0, 0.25);')
    await expect(run('box-shadow-generator', { color: 'blurple' })).rejects.toThrow('Shadow colour')
  })
})

describe('colour converter', () => {
  it('lists every format', async () => {
    const out = await run('color-converter', {}, 'rgb(255, 99, 71)')
    if (out.type !== 'rows') throw new Error('rows expected')
    expect(out.headline).toBe('#ff6347')
    const rows = Object.fromEntries(out.rows)
    expect(rows.RGB).toBe('rgb(255, 99, 71)')
    expect(rows.HSL).toBe('hsl(9.1, 100%, 63.9%)')
    expect(rows.CMYK).toBe('cmyk(0%, 61%, 72%, 0%)')
    expect(rows['CSS name']).toBe('tomato')
    await expect(run('color-converter', {}, 'reddish')).rejects.toThrow(KitError)
  })
})

describe('colour vision', () => {
  it('leaves greys grey and removes colour for achromatopsia', () => {
    for (const k of ['protanopia', 'deuteranopia', 'tritanopia', 'achromatopsia']) {
      const px = simulateCvd([128, 128, 128, 255], k)
      for (const v of px.slice(0, 3)) expect(Math.abs(v - 128), k).toBeLessThanOrEqual(1)
      expect(px[3]).toBe(255)
    }
    const red = simulateCvd([255, 0, 0, 255], 'achromatopsia')
    expect(red[0]).toBe(red[1])
    expect(red[1]).toBe(red[2])
    expect(red[0]).toBe(127) // luminance 0.2126 in sRGB
  })
  it('makes red and green look alike for deuteranopia', () => {
    const r = simulateCvd([200, 60, 60, 255], 'deuteranopia')
    const g = simulateCvd([90, 140, 60, 255], 'deuteranopia')
    expect(Math.abs(r[0] - g[0]) + Math.abs(r[1] - g[1])).toBeLessThan(60)
  })
})
