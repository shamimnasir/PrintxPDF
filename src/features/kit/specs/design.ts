import { KitError, bool, num, str, type KitField, type KitOpts, type KitOutput, type KitSpec } from '../types'

// ---------------------------------------------------------------- colour model (unit-tested)

/** r, g, b in 0..255 (may be fractional), a in 0..1 */
export type RGBA = { r: number; g: number; b: number; a: number }

const NAMED_SRC =
  'aliceblue f0f8ff antiquewhite faebd7 aqua 00ffff aquamarine 7fffd4 azure f0ffff beige f5f5dc bisque ffe4c4 black 000000 blanchedalmond ffebcd blue 0000ff blueviolet 8a2be2 brown a52a2a burlywood deb887 cadetblue 5f9ea0 chartreuse 7fff00 chocolate d2691e coral ff7f50 cornflowerblue 6495ed cornsilk fff8dc crimson dc143c cyan 00ffff darkblue 00008b darkcyan 008b8b darkgoldenrod b8860b darkgray a9a9a9 darkgreen 006400 darkgrey a9a9a9 darkkhaki bdb76b darkmagenta 8b008b darkolivegreen 556b2f darkorange ff8c00 darkorchid 9932cc darkred 8b0000 darksalmon e9967a darkseagreen 8fbc8f darkslateblue 483d8b darkslategray 2f4f4f darkslategrey 2f4f4f darkturquoise 00ced1 darkviolet 9400d3 deeppink ff1493 deepskyblue 00bfff dimgray 696969 dimgrey 696969 dodgerblue 1e90ff firebrick b22222 floralwhite fffaf0 forestgreen 228b22 fuchsia ff00ff gainsboro dcdcdc ghostwhite f8f8ff gold ffd700 goldenrod daa520 gray 808080 green 008000 greenyellow adff2f grey 808080 honeydew f0fff0 hotpink ff69b4 indianred cd5c5c indigo 4b0082 ivory fffff0 khaki f0e68c lavender e6e6fa lavenderblush fff0f5 lawngreen 7cfc00 lemonchiffon fffacd lightblue add8e6 lightcoral f08080 lightcyan e0ffff lightgoldenrodyellow fafad2 lightgray d3d3d3 lightgreen 90ee90 lightgrey d3d3d3 lightpink ffb6c1 lightsalmon ffa07a lightseagreen 20b2aa lightskyblue 87cefa lightslategray 778899 lightslategrey 778899 lightsteelblue b0c4de lightyellow ffffe0 lime 00ff00 limegreen 32cd32 linen faf0e6 magenta ff00ff maroon 800000 mediumaquamarine 66cdaa mediumblue 0000cd mediumorchid ba55d3 mediumpurple 9370db mediumseagreen 3cb371 mediumslateblue 7b68ee mediumspringgreen 00fa9a mediumturquoise 48d1cc mediumvioletred c71585 midnightblue 191970 mintcream f5fffa mistyrose ffe4e1 moccasin ffe4b5 navajowhite ffdead navy 000080 oldlace fdf5e6 olive 808000 olivedrab 6b8e23 orange ffa500 orangered ff4500 orchid da70d6 palegoldenrod eee8aa palegreen 98fb98 paleturquoise afeeee palevioletred db7093 papayawhip ffefd5 peachpuff ffdab9 peru cd853f pink ffc0cb plum dda0dd powderblue b0e0e6 purple 800080 rebeccapurple 663399 red ff0000 rosybrown bc8f8f royalblue 4169e1 saddlebrown 8b4513 salmon fa8072 sandybrown f4a460 seagreen 2e8b57 seashell fff5ee sienna a0522d silver c0c0c0 skyblue 87ceeb slateblue 6a5acd slategray 708090 slategrey 708090 snow fffafa springgreen 00ff7f steelblue 4682b4 tan d2b48c teal 008080 thistle d8bfd8 tomato ff6347 turquoise 40e0d0 violet ee82ee wheat f5deb3 white ffffff whitesmoke f5f5f5 yellow ffff00 yellowgreen 9acd32'

/** The 148 CSS named colours, name to six-digit hex without the hash. */
export const NAMED_COLORS: Record<string, string> = (() => {
  const parts = NAMED_SRC.split(' ')
  const out: Record<string, string> = {}
  for (let i = 0; i < parts.length; i += 2) out[parts[i]] = parts[i + 1]
  return out
})()

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
const round = (v: number, d = 0) => {
  const f = 10 ** d
  return Math.round(v * f) / f
}
/** Trims trailing zeros: 12.50 becomes 12.5, 3.00 becomes 3. */
const trimNum = (v: number, d = 2) => String(round(v, d))

function hexToRgba(hex: string): RGBA | null {
  let h = hex.replace(/^#/, '').toLowerCase()
  if (!/^([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.test(h)) return null
  if (h.length <= 4) h = [...h].map((c) => c + c).join('')
  const n = (i: number) => parseInt(h.slice(i, i + 2), 16)
  return { r: n(0), g: n(2), b: n(4), a: h.length === 8 ? round(n(6) / 255, 3) : 1 }
}

/** Reads a hue token (deg by default, or rad, grad, turn) as degrees in 0..360. */
function parseHue(t: string): number | null {
  const m = /^(-?[\d.]+(?:e-?\d+)?)(deg|rad|grad|turn)?$/.exec(t)
  if (!m) return null
  let v = Number(m[1])
  if (!Number.isFinite(v)) return null
  if (m[2] === 'rad') v = (v * 180) / Math.PI
  else if (m[2] === 'grad') v = v * 0.9
  else if (m[2] === 'turn') v = v * 360
  return ((v % 360) + 360) % 360
}

/** A number or a percentage; `pctScale` is what 100% means for this channel. */
function parseNumPct(t: string, pctScale: number): number | null {
  const m = /^(-?[\d.]+(?:e-?\d+)?)(%)?$/.exec(t)
  if (!m) return null
  const v = Number(m[1])
  if (!Number.isFinite(v)) return null
  return m[2] ? (v / 100) * pctScale : v
}

function parseAlpha(t: string | undefined): number | null {
  if (t === undefined) return 1
  const v = parseNumPct(t, 1)
  return v === null ? null : clamp(v, 0, 1)
}

export function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  // s and l in 0..1
  const k = (n: number) => (n + h / 30) % 12
  const a = s * Math.min(l, 1 - l)
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1))
  return [f(0) * 255, f(8) * 255, f(4) * 255]
}

function hwbToRgb(h: number, w: number, bl: number): [number, number, number] {
  if (w + bl >= 1) {
    const g = (w / (w + bl)) * 255
    return [g, g, g]
  }
  const [r, g, b] = hslToRgb(h, 1, 0.5)
  const f = (c: number) => (c / 255) * (1 - w - bl) * 255 + w * 255
  return [f(r), f(g), f(b)]
}

/** Parses any CSS colour a person is likely to paste: hex, rgb(), hsl(), hwb(), oklch() or a name. */
export function parseColor(input: string): RGBA | null {
  const s = input.trim().toLowerCase().replace(/;$/, '')
  if (!s) return null
  if (s === 'transparent') return { r: 0, g: 0, b: 0, a: 0 }
  if (NAMED_COLORS[s]) return hexToRgba(NAMED_COLORS[s])
  if (/^#?[0-9a-f]+$/.test(s)) return hexToRgba(s)
  const fm = /^(rgba?|hsla?|hwb|oklch)\(\s*(.*?)\s*\)$/.exec(s)
  if (!fm) return null
  const fn = fm[1]
  const [main, alphaPart] = fm[2].split('/').map((x) => x.trim())
  const parts = main.split(/[\s,]+/).filter(Boolean)
  let alphaTok: string | undefined = alphaPart
  if (alphaTok === undefined && parts.length === 4) alphaTok = parts.pop()
  if (parts.length !== 3) return null
  const a = parseAlpha(alphaTok)
  if (a === null) return null
  if (fn.startsWith('rgb')) {
    const v = parts.map((p) => parseNumPct(p, 255))
    if (v.some((x) => x === null)) return null
    const [r, g, b] = v.map((x) => clamp(x as number, 0, 255))
    return { r, g, b, a }
  }
  if (fn === 'oklch') {
    // lightness is 0..1 or a percentage, chroma 0..0.4 or a percentage of 0.4
    const L = parseNumPct(parts[0], 1)
    const C = parseNumPct(parts[1], 0.4)
    const H = parseHue(parts[2])
    if (L === null || C === null || H === null) return null
    const [r, g, b] = oklchToRgb(clamp(L, 0, 1), Math.max(0, C), H).map((x) => clamp(x, 0, 255))
    return { r, g, b, a }
  }
  const h = parseHue(parts[0])
  if (h === null) return null
  const x = parseNumPct(parts[1], 100)
  const y = parseNumPct(parts[2], 100)
  if (x === null || y === null) return null
  const p = clamp(x, 0, 100) / 100
  const q = clamp(y, 0, 100) / 100
  const [r, g, b] = fn === 'hwb' ? hwbToRgb(h, p, q) : hslToRgb(h, p, q)
  return { r, g, b, a }
}

export function toHex(c: RGBA, withAlpha = c.a < 1): string {
  const hh = (v: number) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')
  return `#${hh(c.r)}${hh(c.g)}${hh(c.b)}${withAlpha ? hh(c.a * 255) : ''}`
}

export function rgbToHsl({ r, g, b }: RGBA): [number, number, number] {
  const R = r / 255
  const G = g / 255
  const B = b / 255
  const max = Math.max(R, G, B)
  const min = Math.min(R, G, B)
  const l = (max + min) / 2
  const d = max - min
  if (d === 0) return [0, 0, l * 100]
  const s = d / (1 - Math.abs(2 * l - 1))
  let h = max === R ? ((G - B) / d) % 6 : max === G ? (B - R) / d + 2 : (R - G) / d + 4
  h = (h * 60 + 360) % 360
  return [h, s * 100, l * 100]
}

export function rgbToHsv({ r, g, b }: RGBA): [number, number, number] {
  const R = r / 255
  const G = g / 255
  const B = b / 255
  const max = Math.max(R, G, B)
  const d = max - Math.min(R, G, B)
  const [h] = rgbToHsl({ r, g, b, a: 1 })
  return [d === 0 ? 0 : h, max === 0 ? 0 : (d / max) * 100, max * 100]
}

/** Naive device-independent CMYK (no ink profile), as percentages. */
export function rgbToCmyk({ r, g, b }: RGBA): [number, number, number, number] {
  const R = r / 255
  const G = g / 255
  const B = b / 255
  const k = 1 - Math.max(R, G, B)
  if (k >= 1) return [0, 0, 0, 100]
  return [((1 - R - k) / (1 - k)) * 100, ((1 - G - k) / (1 - k)) * 100, ((1 - B - k) / (1 - k)) * 100, k * 100]
}

const toLinear = (c: number) => {
  const v = c / 255
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
}
const fromLinear = (v: number) => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055)

/** sRGB to OKLab (Bjorn Ottosson's matrices). */
export function rgbToOklab({ r, g, b }: RGBA): [number, number, number] {
  const R = toLinear(r)
  const G = toLinear(g)
  const B = toLinear(b)
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B)
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B)
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B)
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]
}

export function rgbToOklch(c: RGBA): [number, number, number] {
  const [L, a, b] = rgbToOklab(c)
  const C = Math.hypot(a, b)
  const h = C < 1e-4 ? 0 : ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360
  return [L, C, h]
}

/** OKLCH to sRGB 0..255, not clamped: values outside 0..255 mean the colour is out of gamut. */
export function oklchToRgb(L: number, C: number, h: number): [number, number, number] {
  const a = C * Math.cos((h * Math.PI) / 180)
  const b = C * Math.sin((h * Math.PI) / 180)
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    fromLinear(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    fromLinear(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    fromLinear(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ]
}

/** Lowers chroma until the colour fits in sRGB, which keeps hue and lightness honest. */
export function oklchToRgbInGamut(L: number, C: number, h: number): RGBA {
  const fits = (c: number) => oklchToRgb(L, c, h).every((v) => v >= -0.5 && v <= 255.5)
  let lo = 0
  let hi = C
  if (!fits(C)) {
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2
      if (fits(mid)) lo = mid
      else hi = mid
    }
  } else lo = C
  const [r, g, b] = oklchToRgb(L, lo, h).map((v) => clamp(v, 0, 255))
  return { r, g, b, a: 1 }
}

/** The closest CSS colour name, measured in OKLab where distances match what eyes see. */
export function nearestName(c: RGBA): { name: string; exact: boolean } {
  const [L, A, B] = rgbToOklab(c)
  let best = ''
  let bestD = Infinity
  for (const [name, hex] of Object.entries(NAMED_COLORS)) {
    const [l2, a2, b2] = rgbToOklab(hexToRgba(hex)!)
    const d = (L - l2) ** 2 + (A - a2) ** 2 + (B - b2) ** 2
    if (d < bestD) {
      bestD = d
      best = name
    }
  }
  return { name: best, exact: NAMED_COLORS[best] === toHex(c, false).slice(1) }
}

export function formatRgb(c: RGBA) {
  const v = [c.r, c.g, c.b].map((x) => Math.round(x)).join(', ')
  return c.a < 1 ? `rgba(${v}, ${trimNum(c.a, 3)})` : `rgb(${v})`
}
export function formatHsl(c: RGBA) {
  const [h, s, l] = rgbToHsl(c)
  const v = `${trimNum(h, 1)}, ${trimNum(s, 1)}%, ${trimNum(l, 1)}%`
  return c.a < 1 ? `hsla(${v}, ${trimNum(c.a, 3)})` : `hsl(${v})`
}
export function formatOklch(c: RGBA) {
  const [L, C, h] = rgbToOklch(c)
  return `oklch(${trimNum(L * 100, 2)}% ${trimNum(C, 4)} ${trimNum(h, 2)}${c.a < 1 ? ` / ${trimNum(c.a, 3)}` : ''})`
}

/** Reads a colour option or throws a message that names the field. */
function colorOpt(o: KitOpts, key: string, label: string): RGBA {
  const v = str(o, key)
  const c = parseColor(v)
  if (!c) throw new KitError(`${label}: "${v}" is not a colour I can read. Use a hex code such as #3366ff, rgb(51, 102, 255), hsl(225, 100%, 60%) or a CSS name such as teal.`)
  return c
}

const hexOf = (c: RGBA) => toHex(c, false)
const rgbaCss = (c: RGBA, alpha: number) => `rgba(${Math.round(c.r)}, ${Math.round(c.g)}, ${Math.round(c.b)}, ${trimNum(alpha, 2)})`

// ---------------------------------------------------------------- palettes and scales

export const HARMONIES: Record<string, { label: string; offsets: number[]; names: string[] }> = {
  complementary: { label: 'Complementary', offsets: [0, 180], names: ['Base', 'Complement'] },
  analogous: { label: 'Analogous', offsets: [-30, 0, 30], names: ['Left', 'Base', 'Right'] },
  triadic: { label: 'Triadic', offsets: [0, 120, 240], names: ['Base', 'Second', 'Third'] },
  tetradic: { label: 'Tetradic (rectangle)', offsets: [0, 60, 180, 240], names: ['Base', 'Second', 'Complement', 'Fourth'] },
  square: { label: 'Square', offsets: [0, 90, 180, 270], names: ['Base', 'Second', 'Complement', 'Fourth'] },
  'split-complementary': { label: 'Split complementary', offsets: [0, 150, 210], names: ['Base', 'Split one', 'Split two'] },
}

/** A harmony is the base hue turned around the HSL colour wheel, saturation and lightness kept. */
export function harmony(base: RGBA, kind: string): { hex: string; label: string }[] {
  const [h, s, l] = rgbToHsl(base)
  if (kind === 'monochrome') {
    const steps = [-30, -15, 0, 15, 30]
    return steps.map((d, i) => {
      const [r, g, b] = hslToRgb(h, s / 100, clamp(l + d, 4, 96) / 100)
      return { hex: hexOf({ r, g, b, a: 1 }), label: ['Darkest', 'Darker', 'Base', 'Lighter', 'Lightest'][i] }
    })
  }
  const hm = HARMONIES[kind] || HARMONIES.complementary
  return hm.offsets.map((o, i) => {
    if (o === 0) return { hex: hexOf(base), label: hm.names[i] }
    const [r, g, b] = hslToRgb((h + o + 360) % 360, s / 100, l / 100)
    return { hex: hexOf({ r, g, b, a: 1 }), label: hm.names[i] }
  })
}

export const SHADE_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]

/**
 * A Tailwind-style 50 to 950 scale. The base colour sits on `anchor` unchanged; lighter steps move
 * toward near-white and darker ones toward near-black in OKLCH, so each step looks evenly spaced.
 */
export function shadeScale(base: RGBA, anchor = 500): { step: number; hex: string }[] {
  const a = Math.max(0, SHADE_STEPS.indexOf(anchor))
  const [L, C, h] = rgbToOklch(base)
  const last = SHADE_STEPS.length - 1
  return SHADE_STEPS.map((step, i) => {
    if (i === a) return { step, hex: hexOf(base) }
    let l: number
    let c: number
    if (i < a) {
      const t = ((a - i) / Math.max(1, a)) * 0.94
      l = L + (0.985 - L) * t
      c = C * (1 - t) ** 0.8
    } else {
      const t = ((i - a) / Math.max(1, last - a)) * 0.9
      l = L - (L - 0.16) * t
      c = C * (1 - 0.45 * t)
    }
    return { step, hex: hexOf(oklchToRgbInGamut(clamp(l, 0, 1), c, h)) }
  })
}

/** Lowercase kebab name for CSS variables: "Brand Blue" becomes brand-blue. */
export const cssName = (s: string, fallback = 'color') => s.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || fallback

// ---------------------------------------------------------------- contrast

export function luminance(c: RGBA) {
  return 0.2126 * toLinear(c.r) + 0.7152 * toLinear(c.g) + 0.0722 * toLinear(c.b)
}

/** WCAG 2.x contrast ratio, 1 to 21. */
export function contrastRatio(a: RGBA, b: RGBA) {
  const la = luminance(a)
  const lb = luminance(b)
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

/** Shown to two decimals, truncated so a ratio of 4.499 never reads as a passing 4.50. */
export const ratioText = (r: number) => `${(Math.floor(r * 100) / 100).toFixed(2)}:1`

// ---------------------------------------------------------------- units and type

/** Pulls every number out of a list such as "12px, 16 24px\n1.5rem", keeping any unit typed. */
export function parseValueList(text: string): { value: number; unit: string }[] {
  const out: { value: number; unit: string }[] = []
  for (const tok of text.split(/[\s,;]+/).filter(Boolean)) {
    const m = /^(-?\d*\.?\d+)(px|rem|em|pt)?$/i.exec(tok)
    if (!m) throw new KitError(`"${tok}" is not a number. Type values such as 16, 24px or 1.5rem, separated by spaces, commas or new lines.`)
    out.push({ value: Number(m[1]), unit: (m[2] || '').toLowerCase() })
  }
  return out
}

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)

/** 1920 x 1080 becomes [16, 9]. Decimals are scaled up first so 2.35 x 1 becomes 47:20. */
export function simplifyRatio(w: number, h: number): [number, number] {
  const scale = 10 ** Math.min(6, Math.max(decimals(w), decimals(h)))
  const W = Math.round(w * scale)
  const H = Math.round(h * scale)
  const g = gcd(W, H) || 1
  return [W / g, H / g]
}
function decimals(n: number) {
  const s = String(n)
  return s.includes('.') ? s.split('.')[1].length : 0
}

export const COMMON_RATIOS: [string, number, number][] = [
  ['1:1 (square)', 1, 1],
  ['4:3 (classic screen, iPad)', 4, 3],
  ['3:2 (35 mm photo)', 3, 2],
  ['16:10 (laptop)', 16, 10],
  ['16:9 (HD video, YouTube)', 16, 9],
  ['21:9 (ultrawide)', 21, 9],
  ['2:1 (univisium)', 2, 1],
  ['4:5 (Instagram portrait)', 4, 5],
  ['9:16 (Stories, Reels, TikTok)', 9, 16],
  ['2:3 (portrait photo)', 2, 3],
  ['1.85:1 (cinema flat)', 1.85, 1],
  ['2.39:1 (cinema scope)', 2.39, 1],
]

/** Reads "16:9", "16/9", "16 x 9" or "1.85" into width and height parts. */
export function parseRatio(s: string): [number, number] | null {
  const t = s.trim()
  const m = /^(\d*\.?\d+)\s*(?::|\/|x|×|by)\s*(\d*\.?\d+)$/i.exec(t)
  if (m) {
    const a = Number(m[1])
    const b = Number(m[2])
    return a > 0 && b > 0 ? [a, b] : null
  }
  const one = Number(t)
  return t && Number.isFinite(one) && one > 0 ? [one, 1] : null
}

export type ClampResult = { css: string; slopeVw: number; interceptRem: number; minRem: number; maxRem: number }

/** Fluid type: a size that grows in a straight line from minSize at minVw to maxSize at maxVw. */
export function clampExpression(minSize: number, maxSize: number, minVw: number, maxVw: number, root = 16): ClampResult {
  const slope = (maxSize - minSize) / (maxVw - minVw)
  const intercept = minSize - slope * minVw
  const slopeVw = round(slope * 100, 4)
  const interceptRem = round(intercept / root, 4)
  const minRem = round(Math.min(minSize, maxSize) / root, 4)
  const maxRem = round(Math.max(minSize, maxSize) / root, 4)
  let pref: string
  if (slopeVw === 0) pref = `${interceptRem}rem`
  else if (interceptRem === 0) pref = `${slopeVw}vw`
  else if (interceptRem > 0) pref = `${interceptRem}rem ${slopeVw < 0 ? '-' : '+'} ${Math.abs(slopeVw)}vw`
  else pref = `${slopeVw}vw - ${Math.abs(interceptRem)}rem`
  return { css: `clamp(${minRem}rem, ${pref}, ${maxRem}rem)`, slopeVw, interceptRem, minRem, maxRem }
}

export const TYPE_RATIOS: [string, string][] = [
  ['1.067', 'Minor second (1.067)'],
  ['1.125', 'Major second (1.125)'],
  ['1.2', 'Minor third (1.2)'],
  ['1.25', 'Major third (1.25)'],
  ['1.333', 'Perfect fourth (1.333)'],
  ['1.414', 'Augmented fourth (1.414)'],
  ['1.5', 'Perfect fifth (1.5)'],
  ['1.618', 'Golden ratio (1.618)'],
]

export function typeScale(base: number, ratio: number, from = -2, to = 6) {
  const rows: { step: number; px: number }[] = []
  for (let s = from; s <= to; s++) rows.push({ step: s, px: base * ratio ** s })
  return rows
}

// ---------------------------------------------------------------- colour vision

/** Machado, Oliveira and Fernandes (2009) matrices at full severity, applied to linear RGB. */
export const CVD_MATRICES: Record<string, number[]> = {
  protanopia: [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998],
  deuteranopia: [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.01182, 0.04294, 0.968881],
  tritanopia: [1.255528, -0.076749, -0.178779, -0.078411, 0.930809, 0.147602, 0.004733, 0.691367, 0.3039],
}

const LIN = Array.from({ length: 256 }, (_, i) => toLinear(i))

/** Simulates one type of colour blindness on RGBA pixel data, in place. */
export function simulateCvd(data: Uint8ClampedArray | number[], kind: string) {
  const m = CVD_MATRICES[kind]
  for (let i = 0; i < data.length; i += 4) {
    const r = LIN[data[i]]
    const g = LIN[data[i + 1]]
    const b = LIN[data[i + 2]]
    if (!m) {
      const y = Math.round(clamp(fromLinear(0.2126 * r + 0.7152 * g + 0.0722 * b), 0, 255))
      data[i] = data[i + 1] = data[i + 2] = y
      continue
    }
    data[i] = Math.round(clamp(fromLinear(clamp(m[0] * r + m[1] * g + m[2] * b, 0, 1)), 0, 255))
    data[i + 1] = Math.round(clamp(fromLinear(clamp(m[3] * r + m[4] * g + m[5] * b, 0, 1)), 0, 255))
    data[i + 2] = Math.round(clamp(fromLinear(clamp(m[6] * r + m[7] * g + m[8] * b, 0, 1)), 0, 255))
  }
  return data
}

// ---------------------------------------------------------------- gradients

export type Stop = { color: string; pos: number }

export function gradientCss(type: string, angle: number, shape: string, stops: Stop[]) {
  // CSS reads stops in the order written and clamps any that step backwards, so sort them by position first.
  const list = [...stops].sort((a, b) => a.pos - b.pos).map((s) => `${s.color} ${trimNum(s.pos, 1)}%`).join(', ')
  if (type === 'radial') return `radial-gradient(${shape === 'circle' ? 'circle' : 'ellipse'} at center, ${list})`
  if (type === 'conic') return `conic-gradient(from ${trimNum(angle, 1)}deg at center, ${list})`
  return `linear-gradient(${trimNum(angle, 1)}deg, ${list})`
}

/** Start and end points of a CSS linear-gradient line for a w by h box (the CSS spec geometry). */
export function linearGradientLine(angleDeg: number, w: number, h: number) {
  const a = (angleDeg * Math.PI) / 180
  const len = Math.abs(w * Math.sin(a)) + Math.abs(h * Math.cos(a))
  const dx = (Math.sin(a) * len) / 2
  const dy = (-Math.cos(a) * len) / 2
  return { x0: w / 2 - dx, y0: h / 2 - dy, x1: w / 2 + dx, y1: h / 2 + dy }
}

// ---------------------------------------------------------------- helpers for the specs

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

/** A live preview plus the code; Copy takes the code only. */
function cssPreview(previewHtml: string, css: string, filename: string): KitOutput {
  return {
    type: 'html',
    html: `${previewHtml}<pre style="margin:1rem 0 0;white-space:pre-wrap;font-size:0.85rem"><code>${esc(css)}</code></pre>`,
    text: css,
    filename,
  }
}

/** Reads a number field; throws if it is blank or out of range. */
function need(o: KitOpts, key: string, label: string, min = -Infinity, max = Infinity): number {
  const raw = o[key]
  if (raw === '' || raw === undefined) throw new KitError(`Enter ${label}.`)
  const v = Number(raw)
  if (!Number.isFinite(v)) throw new KitError(`${label} must be a number.`)
  if (v < min) throw new KitError(`${label} must be at least ${min}.`)
  if (v > max) throw new KitError(`${label} must be at most ${max}.`)
  return v
}

function canvas(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')
  if (!ctx) throw new KitError('This browser could not draw the image. Try a current version of Chrome, Firefox, Safari or Edge.')
  return { c, ctx }
}

function toBlob(c: HTMLCanvasElement, type: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) => c.toBlob((b) => (b ? resolve(b) : reject(new KitError('The image could not be saved. Try a smaller size.'))), type, quality))
}

const STOP_FIELDS: KitField[] = [1, 2, 3, 4].flatMap((i): KitField[] => [
  { key: `c${i}`, label: `Colour ${i}`, type: 'color', default: ['#ff5f6d', '#ffc371', '#47c6ff', '#7b2ff7'][i - 1], show: (o) => Number(o.count) >= i },
  { key: `p${i}`, label: `Colour ${i} position`, type: 'number', default: [0, 100, 100, 100][i - 1], min: 0, max: 100, suffix: '%', show: (o) => Number(o.count) >= i },
])

// ---------------------------------------------------------------- specs

export const SPECS: KitSpec[] = [
  {
    slug: 'color-converter',
    input: { kind: 'text', label: 'Your colour', placeholder: '#3366ff, rgb(51 102 255), hsl(225 100% 60%) or a name such as teal', sample: 'rgb(255, 99, 71)', rows: 2 },
    live: true,
    run: ({ text }) => {
      const c = parseColor(text)
      if (!c) throw new KitError('That is not a colour I can read. Try a hex code such as #3366ff, rgb(51, 102, 255), hsl(225, 100%, 60%), hwb(225 20% 0%), oklch(60% 0.2 260) or a CSS name such as teal.')
      const [hv, sv, vv] = rgbToHsv(c)
      const cmyk = rgbToCmyk(c).map((x) => `${Math.round(x)}%`)
      const [h] = rgbToHsl(c)
      const w = (Math.min(c.r, c.g, c.b) / 255) * 100
      const bl = (1 - Math.max(c.r, c.g, c.b) / 255) * 100
      const near = nearestName(c)
      return {
        type: 'rows',
        headline: toHex(c),
        rows: [
          ['HEX', toHex(c)],
          ['RGB', formatRgb(c)],
          ['HSL', formatHsl(c)],
          ['HSV / HSB', `hsv(${trimNum(hv, 1)}, ${trimNum(sv, 1)}%, ${trimNum(vv, 1)}%)`],
          ['HWB', `hwb(${trimNum(h, 1)} ${trimNum(w, 1)}% ${trimNum(bl, 1)}%)`],
          ['CMYK', `cmyk(${cmyk.join(', ')})`],
          ['OKLCH', formatOklch(c)],
          [near.exact ? 'CSS name' : 'Nearest CSS name', near.exact ? near.name : `${near.name} (#${NAMED_COLORS[near.name]})`],
        ],
        note: 'CMYK here is a plain formula with no printer profile, so treat it as a starting point and check proofs with your printer.',
      }
    },
  },
  {
    slug: 'color-palette-generator',
    input: { kind: 'none' },
    live: true,
    fields: [
      { key: 'base', label: 'Base colour', type: 'color', default: '#2f6fed' },
      {
        key: 'harmony',
        label: 'Harmony',
        type: 'select',
        default: 'complementary',
        options: [...Object.entries(HARMONIES).map(([k, v]): [string, string] => [k, v.label]), ['monochrome', 'Monochrome']],
      },
      { key: 'prefix', label: 'CSS variable prefix', type: 'text', default: 'color', placeholder: 'color' },
    ],
    run: ({ opts }) => {
      const base = colorOpt(opts, 'base', 'Base colour')
      const sw = harmony(base, str(opts, 'harmony'))
      const p = cssName(str(opts, 'prefix'))
      const css = `:root {\n${sw.map((s, i) => `  --${p}-${i + 1}: ${s.hex}; /* ${s.label} */`).join('\n')}\n}`
      return { type: 'color', swatches: sw, text: css }
    },
  },
  {
    slug: 'color-shades-generator',
    input: { kind: 'none' },
    live: true,
    fields: [
      { key: 'base', label: 'Base colour', type: 'color', default: '#2f6fed' },
      { key: 'anchor', label: 'Keep my colour at step', type: 'select', default: '500', options: SHADE_STEPS.filter((s) => s >= 100 && s <= 900).map((s): [string, string] => [String(s), String(s)]), help: 'Pick a lower step for a light colour and a higher one for a dark colour, so the scale has room on both sides.' },
      { key: 'name', label: 'Colour name', type: 'text', default: 'brand', placeholder: 'brand' },
    ],
    run: ({ opts }) => {
      const base = colorOpt(opts, 'base', 'Base colour')
      const scale = shadeScale(base, Number(str(opts, 'anchor')) || 500)
      const n = cssName(str(opts, 'name'), 'brand')
      const css = `:root {\n${scale.map((s) => `  --${n}-${s.step}: ${s.hex};`).join('\n')}\n}`
      return { type: 'color', swatches: scale.map((s) => ({ hex: s.hex, label: String(s.step) })), text: css }
    },
  },
  {
    slug: 'gradient-generator',
    input: { kind: 'none' },
    live: true,
    fields: [
      { key: 'type', label: 'Type', type: 'select', default: 'linear', options: [['linear', 'Linear'], ['radial', 'Radial'], ['conic', 'Conic']] },
      { key: 'angle', label: 'Angle', type: 'range', default: 90, min: 0, max: 360, step: 1, suffix: 'deg', show: (o) => o.type !== 'radial' },
      { key: 'shape', label: 'Shape', type: 'select', default: 'ellipse', options: [['ellipse', 'Ellipse'], ['circle', 'Circle']], show: (o) => o.type === 'radial' },
      { key: 'count', label: 'Number of colours', type: 'select', default: '2', options: [['2', '2'], ['3', '3'], ['4', '4']] },
      ...STOP_FIELDS,
      { key: 'out', label: 'Output', type: 'select', default: 'css', options: [['css', 'CSS code'], ['png', 'PNG image']] },
      { key: 'w', label: 'Image width', type: 'number', default: 1920, min: 1, max: 6000, suffix: 'px', show: (o) => o.out === 'png' },
      { key: 'h', label: 'Image height', type: 'number', default: 1080, min: 1, max: 6000, suffix: 'px', show: (o) => o.out === 'png' },
    ],
    run: async ({ opts }) => {
      const count = Number(str(opts, 'count')) || 2
      const stops: Stop[] = []
      for (let i = 1; i <= count; i++) {
        const c = colorOpt(opts, `c${i}`, `Colour ${i}`)
        stops.push({ color: toHex(c), pos: need(opts, `p${i}`, `Colour ${i} position`, 0, 100) })
      }
      const type = str(opts, 'type')
      const angle = num(opts, 'angle')
      const css = gradientCss(type, angle, str(opts, 'shape'), stops)
      if (str(opts, 'out') !== 'png') {
        const code = `background: ${css};`
        return cssPreview(`<div style="height:180px;border-radius:12px;background:${esc(css)}"></div>`, code, 'gradient.html')
      }
      const W = Math.round(need(opts, 'w', 'Image width', 1, 6000))
      const H = Math.round(need(opts, 'h', 'Image height', 1, 6000))
      const { c, ctx } = canvas(W, H)
      const sorted = [...stops].sort((a, b) => a.pos - b.pos)
      const add = (g: CanvasGradient) => sorted.forEach((s) => g.addColorStop(s.pos / 100, s.color))
      if (type === 'linear') {
        const l = linearGradientLine(angle, W, H)
        const g = ctx.createLinearGradient(l.x0, l.y0, l.x1, l.y1)
        add(g)
        ctx.fillStyle = g
        ctx.fillRect(0, 0, W, H)
      } else if (type === 'conic') {
        if (typeof ctx.createConicGradient !== 'function') throw new KitError('This browser cannot draw conic gradients yet. Copy the CSS instead, or update your browser.')
        const g = ctx.createConicGradient(((angle - 90) * Math.PI) / 180, W / 2, H / 2)
        add(g)
        ctx.fillStyle = g
        ctx.fillRect(0, 0, W, H)
      } else {
        // CSS default size is farthest-corner; an ellipse keeps the box's proportions
        const circle = str(opts, 'shape') === 'circle'
        const rx = circle ? Math.hypot(W / 2, H / 2) : (Math.SQRT2 * W) / 2
        const ry = circle ? rx : (Math.SQRT2 * H) / 2
        ctx.translate(W / 2, H / 2)
        ctx.scale(1, ry / rx)
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx)
        add(g)
        ctx.fillStyle = g
        ctx.fillRect(-W / 2, (-H / 2) * (rx / ry), W, H * (rx / ry))
      }
      return { type: 'files', files: [{ name: `gradient-${W}x${H}.png`, blob: await toBlob(c, 'image/png') }], preview: true, note: `CSS for the same gradient: background: ${css};` }
    },
  },
  {
    slug: 'box-shadow-generator',
    input: { kind: 'none' },
    live: true,
    fields: [
      { key: 'x', label: 'Horizontal offset', type: 'range', default: 0, min: -100, max: 100, step: 1, suffix: 'px' },
      { key: 'y', label: 'Vertical offset', type: 'range', default: 12, min: -100, max: 100, step: 1, suffix: 'px' },
      { key: 'blur', label: 'Blur', type: 'range', default: 32, min: 0, max: 200, step: 1, suffix: 'px' },
      { key: 'spread', label: 'Spread', type: 'range', default: -8, min: -100, max: 100, step: 1, suffix: 'px' },
      { key: 'color', label: 'Shadow colour', type: 'color', default: '#0f172a' },
      { key: 'opacity', label: 'Opacity', type: 'range', default: 25, min: 0, max: 100, step: 1, suffix: '%' },
      { key: 'inset', label: 'Inset (shadow inside the box)', type: 'checkbox', default: false },
      { key: 'box', label: 'Preview box colour', type: 'color', default: '#ffffff' },
    ],
    run: ({ opts }) => {
      const c = colorOpt(opts, 'color', 'Shadow colour')
      const box = colorOpt(opts, 'box', 'Preview box colour')
      const value = `${bool(opts, 'inset') ? 'inset ' : ''}${num(opts, 'x')}px ${num(opts, 'y')}px ${num(opts, 'blur')}px ${num(opts, 'spread')}px ${rgbaCss(c, num(opts, 'opacity') / 100)}`
      const css = `box-shadow: ${value};`
      return cssPreview(`<div style="padding:48px;background:#eef1f5;border-radius:12px"><div style="height:120px;max-width:260px;margin:0 auto;border-radius:12px;background:${hexOf(box)};box-shadow:${esc(value)}"></div></div>`, css, 'box-shadow.html')
    },
  },
  {
    slug: 'border-radius-generator',
    input: { kind: 'none' },
    live: true,
    fields: [
      { key: 'unit', label: 'Unit', type: 'select', default: 'px', options: [['px', 'Pixels (px)'], ['%', 'Percent (%)'], ['rem', 'rem']] },
      { key: 'tl', label: 'Top left', type: 'number', default: 24, min: 0 },
      { key: 'tr', label: 'Top right', type: 'number', default: 24, min: 0 },
      { key: 'br', label: 'Bottom right', type: 'number', default: 24, min: 0 },
      { key: 'bl', label: 'Bottom left', type: 'number', default: 24, min: 0 },
    ],
    run: ({ opts }) => {
      const u = str(opts, 'unit') || 'px'
      const v = (['tl', 'tr', 'br', 'bl'] as const).map((k) => need(opts, k, { tl: 'Top left', tr: 'Top right', br: 'Bottom right', bl: 'Bottom left' }[k], 0))
      const css = `border-radius: ${shorthand(v.map((x) => (x === 0 ? '0' : `${trimNum(x, 3)}${u}`)))};`
      return cssPreview(`<div style="padding:24px;background:#eef1f5;border-radius:12px"><div style="height:160px;max-width:260px;margin:0 auto;background:linear-gradient(135deg,#2f6fed,#7b2ff7);${esc(css)}"></div></div>`, css, 'border-radius.html')
    },
  },
  {
    slug: 'text-shadow-generator',
    input: { kind: 'none' },
    live: true,
    fields: [
      { key: 'x', label: 'Horizontal offset', type: 'range', default: 2, min: -50, max: 50, step: 1, suffix: 'px' },
      { key: 'y', label: 'Vertical offset', type: 'range', default: 2, min: -50, max: 50, step: 1, suffix: 'px' },
      { key: 'blur', label: 'Blur', type: 'range', default: 4, min: 0, max: 100, step: 1, suffix: 'px' },
      { key: 'color', label: 'Shadow colour', type: 'color', default: '#000000' },
      { key: 'opacity', label: 'Opacity', type: 'range', default: 40, min: 0, max: 100, step: 1, suffix: '%' },
      { key: 'textColor', label: 'Preview text colour', type: 'color', default: '#1e293b' },
      { key: 'bg', label: 'Preview background', type: 'color', default: '#f8fafc' },
      { key: 'sample', label: 'Preview text', type: 'text', default: 'Shadow text' },
    ],
    run: ({ opts }) => {
      const c = colorOpt(opts, 'color', 'Shadow colour')
      const tc = colorOpt(opts, 'textColor', 'Preview text colour')
      const bg = colorOpt(opts, 'bg', 'Preview background')
      const value = `${num(opts, 'x')}px ${num(opts, 'y')}px ${num(opts, 'blur')}px ${rgbaCss(c, num(opts, 'opacity') / 100)}`
      const css = `text-shadow: ${value};`
      const sample = esc(str(opts, 'sample').slice(0, 80) || 'Shadow text')
      return cssPreview(`<div style="padding:40px 16px;background:${hexOf(bg)};border-radius:12px;text-align:center;font-size:48px;font-weight:800;line-height:1.1;color:${hexOf(tc)};text-shadow:${esc(value)}">${sample}</div>`, css, 'text-shadow.html')
    },
  },
  {
    slug: 'contrast-checker',
    input: { kind: 'none' },
    live: true,
    fields: [
      { key: 'fg', label: 'Text colour', type: 'color', default: '#5b6472' },
      { key: 'bg', label: 'Background colour', type: 'color', default: '#ffffff' },
    ],
    run: ({ opts }) => {
      const fg = colorOpt(opts, 'fg', 'Text colour')
      const bg = colorOpt(opts, 'bg', 'Background colour')
      const r = contrastRatio(fg, bg)
      const pf = (min: number) => (r >= min ? `Pass (needs ${min}:1)` : `Fail (needs ${min}:1)`)
      return {
        type: 'rows',
        headline: `${ratioText(r)} contrast`,
        rows: [
          ['AA normal text', pf(4.5)],
          ['AA large text', pf(3)],
          ['AAA normal text', pf(7)],
          ['AAA large text', pf(4.5)],
          ['UI components and graphics (AA)', pf(3)],
          ['Text colour', toHex(fg, false)],
          ['Background colour', toHex(bg, false)],
        ],
        note: `Large text means at least 24px regular or 18.66px bold. Transparency is ignored: colours are compared as solid.${fg.a < 1 || bg.a < 1 ? ' One of your colours has transparency, so blend it onto its real background first.' : ''}`,
      }
    },
  },
  {
    slug: 'px-to-rem',
    input: { kind: 'text', label: 'Values to convert', placeholder: '16 24 32px\nor 1.5rem, 2rem', sample: '12 14 16 18 24 32 48', rows: 4 },
    live: true,
    fields: [
      { key: 'dir', label: 'Direction', type: 'select', default: 'px-rem', options: [['px-rem', 'px to rem'], ['rem-px', 'rem to px']], help: 'A value typed with its unit (24px or 1.5rem) is always read in that unit.' },
      { key: 'base', label: 'Root font size', type: 'number', default: 16, min: 1, suffix: 'px', help: 'Browsers default to 16px.' },
    ],
    run: ({ text, opts }) => {
      const base = need(opts, 'base', 'Root font size', 0.0001)
      const vals = parseValueList(text)
      if (!vals.length) throw new KitError('Type at least one number.')
      const toRem = str(opts, 'dir') !== 'rem-px'
      const body = vals.map(({ value, unit }) => {
        const isRem = unit === 'rem' || unit === 'em' || (!unit && !toRem)
        const px = unit === 'pt' ? (value * 4) / 3 : isRem ? value * base : value
        return [`${trimNum(px, 4)}px`, `${trimNum(px / base, 4)}rem`, `${trimNum(px * 0.75, 4)}pt`]
      })
      return { type: 'table', head: ['Pixels', `rem (root ${trimNum(base, 3)}px)`, 'Points'], body, filename: 'px-to-rem.csv' }
    },
  },
  {
    slug: 'aspect-ratio-calculator',
    input: { kind: 'none' },
    live: true,
    fields: [
      { key: 'mode', label: 'I want to', type: 'select', default: 'simplify', options: [['simplify', 'Find the ratio of a size'], ['resize', 'Find the missing side']] },
      { key: 'w', label: 'Width', type: 'number', default: 1920, min: 0, show: (o) => o.mode !== 'resize' },
      { key: 'h', label: 'Height', type: 'number', default: 1080, min: 0, show: (o) => o.mode !== 'resize' },
      { key: 'ratio', label: 'Ratio', type: 'text', default: '16:9', placeholder: '16:9', show: (o) => o.mode === 'resize' },
      { key: 'known', label: 'I know the', type: 'select', default: 'width', options: [['width', 'Width'], ['height', 'Height']], show: (o) => o.mode === 'resize' },
      { key: 'size', label: 'Its size', type: 'number', default: 1280, min: 0, show: (o) => o.mode === 'resize' },
    ],
    run: ({ opts }) => {
      const common = COMMON_RATIOS.map(([l]) => l).join(', ')
      if (str(opts, 'mode') === 'resize') {
        const r = parseRatio(str(opts, 'ratio'))
        if (!r) throw new KitError('Type the ratio as two numbers, such as 16:9, 4/3 or 2.39:1.')
        const size = need(opts, 'size', 'the size', 0.0001)
        const byWidth = str(opts, 'known') !== 'height'
        const w = byWidth ? size : (size * r[0]) / r[1]
        const h = byWidth ? (size * r[1]) / r[0] : size
        return {
          type: 'rows',
          headline: `${trimNum(w, 2)} × ${trimNum(h, 2)}`,
          rows: [
            ['Width', trimNum(w, 4)],
            ['Height', trimNum(h, 4)],
            ['Rounded to whole pixels', `${Math.round(w)} × ${Math.round(h)}`],
            ['Ratio', `${trimNum(r[0], 4)}:${trimNum(r[1], 4)}`],
          ],
          note: `Common ratios: ${common}.`,
        }
      }
      const w = need(opts, 'w', 'the width', 0.0001)
      const h = need(opts, 'h', 'the height', 0.0001)
      const [a, b] = simplifyRatio(w, h)
      const dec = w / h
      const near = COMMON_RATIOS.reduce((best, cur) => (Math.abs(cur[1] / cur[2] - dec) < Math.abs(best[1] / best[2] - dec) ? cur : best))
      const off = Math.abs(near[1] / near[2] - dec) / dec
      return {
        type: 'rows',
        headline: `${a}:${b}`,
        rows: [
          ['Simplified ratio', `${a}:${b}`],
          ['As a decimal', `${trimNum(dec, 4)}:1`],
          ['Orientation', dec > 1 ? 'Landscape' : dec < 1 ? 'Portrait' : 'Square'],
          ['Closest common ratio', off < 0.0001 ? `${near[0]} (exact)` : `${near[0]}, ${trimNum(off * 100, 2)}% off`],
          ['CSS', `aspect-ratio: ${a} / ${b};`],
        ],
        note: `Common ratios: ${common}.`,
      }
    },
  },
  {
    slug: 'css-clamp-generator',
    input: { kind: 'none' },
    live: true,
    fields: [
      { key: 'minSize', label: 'Smallest size', type: 'number', default: 16, min: 0, suffix: 'px' },
      { key: 'maxSize', label: 'Largest size', type: 'number', default: 24, min: 0, suffix: 'px' },
      { key: 'minVw', label: 'At viewport width (smallest)', type: 'number', default: 360, min: 0, suffix: 'px' },
      { key: 'maxVw', label: 'At viewport width (largest)', type: 'number', default: 1280, min: 0, suffix: 'px' },
      { key: 'root', label: 'Root font size', type: 'number', default: 16, min: 1, suffix: 'px' },
      { key: 'prop', label: 'CSS property', type: 'text', default: 'font-size' },
    ],
    run: ({ opts }) => {
      const minSize = need(opts, 'minSize', 'Smallest size', 0)
      const maxSize = need(opts, 'maxSize', 'Largest size', 0)
      const minVw = need(opts, 'minVw', 'The smallest viewport width', 0)
      const maxVw = need(opts, 'maxVw', 'The largest viewport width', 0)
      const root = need(opts, 'root', 'Root font size', 0.0001)
      if (maxVw <= minVw) throw new KitError('The largest viewport width must be bigger than the smallest one.')
      const r = clampExpression(minSize, maxSize, minVw, maxVw, root)
      const prop = str(opts, 'prop').trim() || 'font-size'
      const mid = (minVw + maxVw) / 2
      return {
        type: 'rows',
        headline: r.css,
        rows: [
          ['CSS', `${prop}: ${r.css};`],
          ['Below ' + trimNum(minVw) + 'px wide', `${trimNum(minSize, 3)}px (${trimNum(minSize / root, 4)}rem)`],
          [`At ${trimNum(mid)}px wide`, `${trimNum(minSize + ((maxSize - minSize) * (mid - minVw)) / (maxVw - minVw), 2)}px`],
          ['Above ' + trimNum(maxVw) + 'px wide', `${trimNum(maxSize, 3)}px (${trimNum(maxSize / root, 4)}rem)`],
          ['Growth', `${r.slopeVw}vw: the size changes by ${trimNum(r.slopeVw, 3)}px for every 100px of viewport width`],
        ],
        note: 'The rem part keeps the size responsive to the reader’s browser text setting, which a px or vw value alone would ignore.',
      }
    },
  },
  {
    slug: 'type-scale-generator',
    input: { kind: 'none' },
    live: true,
    fields: [
      { key: 'base', label: 'Base size', type: 'number', default: 16, min: 1, suffix: 'px' },
      { key: 'ratio', label: 'Scale', type: 'select', default: '1.25', options: TYPE_RATIOS },
      { key: 'root', label: 'Root font size', type: 'number', default: 16, min: 1, suffix: 'px' },
      { key: 'format', label: 'Show as', type: 'select', default: 'table', options: [['table', 'Table'], ['css', 'CSS variables']] },
    ],
    run: ({ opts }) => {
      const base = need(opts, 'base', 'Base size', 0.0001)
      const root = need(opts, 'root', 'Root font size', 0.0001)
      const ratio = Number(str(opts, 'ratio')) || 1.25
      const rows = typeScale(base, ratio).reverse()
      const name = (s: number) => (s < 0 ? `--step-n${-s}` : `--step-${s}`)
      if (str(opts, 'format') === 'css') {
        return { type: 'text', text: `:root {\n${rows.map((r) => `  ${name(r.step)}: ${trimNum(r.px / root, 4)}rem; /* ${trimNum(r.px, 2)}px */`).join('\n')}\n}`, filename: 'type-scale.css' }
      }
      return { type: 'table', head: ['Step', 'Variable', 'Pixels', 'rem'], body: rows.map((r) => [String(r.step), name(r.step), `${trimNum(r.px, 2)}px`, `${trimNum(r.px / root, 4)}rem`]), filename: 'type-scale.csv' }
    },
  },
  {
    slug: 'glassmorphism-generator',
    input: { kind: 'none' },
    live: true,
    fields: [
      { key: 'color', label: 'Glass colour', type: 'color', default: '#ffffff' },
      { key: 'alpha', label: 'Transparency', type: 'range', default: 20, min: 0, max: 100, step: 1, suffix: '% opaque' },
      { key: 'blur', label: 'Blur', type: 'range', default: 12, min: 0, max: 40, step: 1, suffix: 'px' },
      { key: 'border', label: 'Border opacity', type: 'range', default: 30, min: 0, max: 100, step: 1, suffix: '%' },
      { key: 'radius', label: 'Corner radius', type: 'range', default: 16, min: 0, max: 48, step: 1, suffix: 'px' },
      { key: 'shadow', label: 'Soft shadow', type: 'checkbox', default: true },
    ],
    run: ({ opts }) => {
      const c = colorOpt(opts, 'color', 'Glass colour')
      const lines = [
        `background: ${rgbaCss(c, num(opts, 'alpha') / 100)};`,
        `backdrop-filter: blur(${num(opts, 'blur')}px);`,
        `-webkit-backdrop-filter: blur(${num(opts, 'blur')}px);`,
        `border: 1px solid ${rgbaCss(c, num(opts, 'border') / 100)};`,
        `border-radius: ${num(opts, 'radius')}px;`,
        ...(bool(opts, 'shadow') ? ['box-shadow: 0 8px 32px rgba(0, 0, 0, 0.18);'] : []),
      ]
      const css = lines.join('\n')
      const inline = lines.join('')
      const scene = 'padding:40px 24px;border-radius:12px;background:radial-gradient(circle at 20% 30%,#ff6b6b 0 18%,transparent 19%),radial-gradient(circle at 80% 70%,#4dabf7 0 22%,transparent 23%),linear-gradient(135deg,#7b2ff7,#f107a3)'
      return cssPreview(`<div style="${scene}"><div style="max-width:280px;margin:0 auto;padding:28px;color:#fff;font-weight:700;${esc(inline)}">Frosted glass card</div></div>`, css, 'glassmorphism.html')
    },
  },
  {
    slug: 'placeholder-image-generator',
    input: { kind: 'none' },
    action: 'Make the image',
    fields: [
      { key: 'w', label: 'Width', type: 'number', default: 1200, min: 1, max: 8000, suffix: 'px' },
      { key: 'h', label: 'Height', type: 'number', default: 630, min: 1, max: 8000, suffix: 'px' },
      { key: 'bg', label: 'Background', type: 'color', default: '#cbd5e1' },
      { key: 'fg', label: 'Text colour', type: 'color', default: '#334155' },
      { key: 'text', label: 'Text', type: 'text', default: '', placeholder: 'Leave blank for width × height' },
      { key: 'format', label: 'Format', type: 'select', default: 'png', options: [['png', 'PNG'], ['jpg', 'JPG'], ['svg', 'SVG']] },
    ],
    run: async ({ opts }) => {
      const W = Math.round(need(opts, 'w', 'Width', 1, 8000))
      const H = Math.round(need(opts, 'h', 'Height', 1, 8000))
      const bg = hexOf(colorOpt(opts, 'bg', 'Background'))
      const fg = hexOf(colorOpt(opts, 'fg', 'Text colour'))
      const label = str(opts, 'text').trim().slice(0, 120) || `${W} × ${H}`
      const format = str(opts, 'format')
      const size = placeholderFontSize(label, W, H)
      if (format === 'svg') {
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="100%" height="100%" fill="${bg}"/><text x="50%" y="50%" fill="${fg}" font-family="system-ui, -apple-system, Segoe UI, Roboto, sans-serif" font-size="${size}" font-weight="600" text-anchor="middle" dominant-baseline="central">${esc(label)}</text></svg>`
        return { type: 'files', files: [{ name: `placeholder-${W}x${H}.svg`, blob: new Blob([svg], { type: 'image/svg+xml' }) }], preview: true }
      }
      const { c, ctx } = canvas(W, H)
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, W, H)
      ctx.fillStyle = fg
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      let fs = size
      ctx.font = `600 ${fs}px system-ui, -apple-system, Segoe UI, Roboto, sans-serif`
      const room = W * 0.9
      const measured = ctx.measureText(label).width
      if (measured > room) {
        fs = Math.max(1, Math.floor((fs * room) / measured))
        ctx.font = `600 ${fs}px system-ui, -apple-system, Segoe UI, Roboto, sans-serif`
      }
      ctx.fillText(label, W / 2, H / 2)
      const jpg = format === 'jpg'
      const blob = await toBlob(c, jpg ? 'image/jpeg' : 'image/png', jpg ? 0.92 : undefined)
      return { type: 'files', files: [{ name: `placeholder-${W}x${H}.${jpg ? 'jpg' : 'png'}`, blob }], preview: true }
    },
  },
  {
    slug: 'color-blindness-simulator',
    input: { kind: 'files', accept: 'image/*', label: 'Drop an image here' },
    action: 'Simulate',
    fields: [
      { key: 'max', label: 'Largest side', type: 'select', default: '2000', options: [['1000', '1000 px'], ['2000', '2000 px'], ['4000', '4000 px'], ['0', 'Full size']], help: 'Big photos are scaled down first so the four versions are made quickly.' },
    ],
    run: async ({ files, opts }) => {
      const file = files[0]
      if (!file) throw new KitError('Add an image first.')
      let bmp: ImageBitmap
      try {
        bmp = await createImageBitmap(file)
      } catch {
        throw new KitError('This image could not be opened. Use a JPG, PNG, WebP or GIF file.')
      }
      const limit = Number(str(opts, 'max')) || 0
      const scale = limit && Math.max(bmp.width, bmp.height) > limit ? limit / Math.max(bmp.width, bmp.height) : 1
      const W = Math.max(1, Math.round(bmp.width * scale))
      const H = Math.max(1, Math.round(bmp.height * scale))
      if (W * H > 40_000_000) throw new KitError('This image is too large to process in the browser. Pick a smaller "Largest side".')
      const { c, ctx } = canvas(W, H)
      ctx.drawImage(bmp, 0, 0, W, H)
      bmp.close()
      const original = ctx.getImageData(0, 0, W, H)
      const stem = file.name.replace(/\.[^.]+$/, '') || 'image'
      const kinds: [string, string][] = [
        ['protanopia', 'Protanopia (no red cones)'],
        ['deuteranopia', 'Deuteranopia (no green cones)'],
        ['tritanopia', 'Tritanopia (no blue cones)'],
        ['achromatopsia', 'Achromatopsia (no colour)'],
      ]
      const out = []
      for (const [k, note] of kinds) {
        const img = new ImageData(new Uint8ClampedArray(original.data), W, H)
        simulateCvd(img.data, k)
        ctx.putImageData(img, 0, 0)
        out.push({ name: `${stem}-${k}.png`, blob: await toBlob(c, 'image/png'), note })
      }
      return { type: 'files', files: out, preview: true, note: 'A simulation of the strongest form of each type. Many people have a milder form, so treat these as the worst case.' }
    },
  },
]

/** A font size that fills about a fifth of the shorter side and fits the width. */
export function placeholderFontSize(label: string, w: number, h: number) {
  const byHeight = Math.min(w, h) / 5
  const byWidth = (w * 0.9) / Math.max(1, label.length * 0.6)
  return Math.max(6, Math.floor(Math.min(byHeight, byWidth)))
}

/** The shortest CSS form of four corner values: 8px, 8px 4px, 8px 4px 2px or all four. */
export function shorthand([a, b, c, d]: string[]) {
  if (a === b && b === c && c === d) return a
  if (a === c && b === d) return `${a} ${b}`
  if (b === d) return `${a} ${b} ${c}`
  return `${a} ${b} ${c} ${d}`
}
