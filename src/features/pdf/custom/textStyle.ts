/**
 * The look of a line of text, so a changed line can be retyped to match the original.
 *
 * A PDF usually embeds its own fonts, and only a subset of each. The editor cannot reuse those for
 * new words, so it keeps what it can: the size (in the run), the colour, the weight, the slant, and
 * the family as one of the three kinds of standard PDF font (sans-serif, serif or monospace).
 * Everything here is plain logic on names and pixels, so it can be tested without a browser.
 */

export type FontFamily = 'sans' | 'serif' | 'mono'

export type RunStyle = {
  family: FontFamily
  bold: boolean
  italic: boolean
  /** #rrggbb */
  color: string
}

export const DEFAULT_STYLE: RunStyle = { family: 'sans', bold: false, italic: false, color: '#111111' }

/** What pdf.js knows about a font: its PostScript name, its flags, and the generic family of its text layer. */
export type FontHints = { name?: string; bold?: boolean; black?: boolean; italic?: boolean; generic?: string }

const SERIF = /times|serif|georgia|garamond|roman|minion|cambria|palatino|baskerville|bookman|caslon|didot|bodoni|century|charter|merriweather|playfair|lora|tinos|liberationserif|dejavuserif|notoserif|sourceserif|ptserif/
const MONO = /courier|mono|consol|menlo|inconsolata|lucidaconsole|sourcecode|firacode|jetbrains|cousine/
const BOLD = /bold|black|heavy|semibold|demibold|extrabold|ultrabold|demi(?!-?light)/
const ITALIC = /italic|oblique|slanted/

/** Reads weight, slant and family from a font's name and flags, falling back to pdf.js's generic family. */
export function styleFromFont(h: FontHints): Omit<RunStyle, 'color'> {
  // "ABCDEF+Arial-BoldMT" -> "arial-boldmt"; the six-letter prefix marks a subset, not part of the name
  const name = (h.name ?? '').replace(/^[A-Z]{6}\+/, '').toLowerCase().replace(/[\s_]/g, '')
  const sans = /sans/.test(name)
  let family: FontFamily
  if (MONO.test(name)) family = 'mono'
  else if (!sans && SERIF.test(name)) family = 'serif'
  else if (name) family = 'sans'
  else family = h.generic === 'serif' ? 'serif' : h.generic === 'monospace' ? 'mono' : 'sans'
  return {
    family,
    bold: !!h.bold || !!h.black || BOLD.test(name),
    italic: !!h.italic || ITALIC.test(name),
  }
}

/** The standard PDF font that best matches a style. These names are pdf-lib's StandardFonts values. */
export function standardFontName(s: Pick<RunStyle, 'family' | 'bold' | 'italic'>): string {
  if (s.family === 'serif') return s.bold ? (s.italic ? 'Times-BoldItalic' : 'Times-Bold') : s.italic ? 'Times-Italic' : 'Times-Roman'
  if (s.family === 'mono') return s.bold ? (s.italic ? 'Courier-BoldOblique' : 'Courier-Bold') : s.italic ? 'Courier-Oblique' : 'Courier'
  return s.bold ? (s.italic ? 'Helvetica-BoldOblique' : 'Helvetica-Bold') : s.italic ? 'Helvetica-Oblique' : 'Helvetica'
}

/** A CSS font stack that looks like the standard font the line will be saved in. */
export function cssFontFamily(family: FontFamily): string {
  if (family === 'serif') return '"Times New Roman", Times, serif'
  if (family === 'mono') return '"Courier New", Courier, monospace'
  return 'Helvetica, Arial, sans-serif'
}

const hex = (n: number) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, '0')

/**
 * The colour of the text in a block of RGBA pixels taken from where the line is drawn.
 * The lightest pixels are the paper; the darkest third of the rest is the ink, which skips the
 * blended edges of each letter. Returns null if the block holds no clear ink.
 */
export function inkColor(pixels: Uint8ClampedArray | number[]): string | null {
  const lum: number[] = []
  for (let i = 0; i + 3 < pixels.length; i += 4) lum.push(0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2])
  if (!lum.length) return null
  const paper = Math.max(...lum)
  const ink: number[] = []
  lum.forEach((l, i) => {
    if (paper - l > 60) ink.push(i)
  })
  if (!ink.length) return null
  ink.sort((a, b) => lum[a] - lum[b])
  const core = ink.slice(0, Math.max(1, Math.ceil(ink.length / 3)))
  let r = 0
  let g = 0
  let b = 0
  for (const i of core) {
    r += pixels[i * 4]
    g += pixels[i * 4 + 1]
    b += pixels[i * 4 + 2]
  }
  return `#${hex(r / core.length)}${hex(g / core.length)}${hex(b / core.length)}`
}
