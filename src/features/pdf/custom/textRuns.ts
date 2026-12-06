import type { RunStyle } from './textStyle'

/**
 * Turns the glyph positions pdf.js reports into editable lines.
 *
 * pdf.js gives one entry per text string, which is often a word or a fragment. The editor wants
 * a line the person can change as a whole, so consecutive fragments on the same baseline are
 * joined. Everything here is plain arithmetic on numbers, so the grouping can be tested without
 * a browser or a PDF.
 */

/** A glyph string already moved into the displayed page frame, in points, top-left origin. */
export type PlacedText = {
  str: string
  /** left edge, points */
  x: number
  /** baseline, points, measured down from the top of the displayed page */
  baseline: number
  /** advance width, points */
  width: number
  /** font size, points */
  size: number
  /** pdf.js's id for the font this fragment is drawn in, used to match the style of a changed line */
  font?: string
}

/** An editable line. Coordinates are fractions of the displayed page, top-left origin. */
export type TextRun = {
  /** stable key for this line on this page, e.g. "p2-l5" */
  key: string
  /** index of the page in the source document (0-based) */
  page: number
  x: number
  y: number
  w: number
  h: number
  size: number
  text: string
  /** the font that draws most of the line's characters */
  font?: string
  /** filled in by the editor once it has looked at the font and the rendered page */
  style?: RunStyle
}

/** The font that covers the most characters of a line, so one bold word does not restyle the whole line. */
function mainFont(items: PlacedText[]): string | undefined {
  const count = new Map<string, number>()
  for (const i of items) if (i.font) count.set(i.font, (count.get(i.font) ?? 0) + i.str.trim().length)
  let best: string | undefined
  let most = -1
  for (const [f, n] of count) if (n > most) [best, most] = [f, n]
  return best
}

const ASCENT = 0.8
const DESCENT = 0.2

/** Largest gap between two fragments that is still the same word or line, in font sizes. */
const MAX_GAP = 1.2
/** Gap above which a space is inserted between two fragments, in font sizes. */
const SPACE_GAP = 0.15

export function groupRuns(items: PlacedText[], page: number, vw: number, vh: number): TextRun[] {
  const clean = items.filter((i) => i.str.trim().length > 0 && i.size > 0 && i.width >= 0)
  clean.sort((a, b) => (Math.abs(a.baseline - b.baseline) > 0.3 * a.size ? a.baseline - b.baseline : a.x - b.x))

  const lines: { items: PlacedText[] }[] = []
  for (const item of clean) {
    const last = lines[lines.length - 1]
    const prev = last?.items[last.items.length - 1]
    if (
      last &&
      prev &&
      Math.abs(item.baseline - prev.baseline) <= 0.3 * prev.size &&
      Math.abs(item.size - prev.size) <= 0.2 * prev.size &&
      item.x - (prev.x + prev.width) >= -0.2 * prev.size &&
      item.x - (prev.x + prev.width) <= MAX_GAP * prev.size
    ) {
      last.items.push(item)
    } else {
      lines.push({ items: [item] })
    }
  }

  return lines.map((line, n) => {
    let text = ''
    let prevEnd: number | null = null
    for (const item of line.items) {
      if (prevEnd !== null && item.x - prevEnd > SPACE_GAP * item.size && !text.endsWith(' ')) text += ' '
      text += item.str
      prevEnd = item.x + item.width
    }
    const first = line.items[0]
    const left = Math.min(...line.items.map((i) => i.x))
    const right = Math.max(...line.items.map((i) => i.x + i.width))
    const top = first.baseline - ASCENT * first.size
    return {
      key: `p${page + 1}-l${n + 1}`,
      page,
      x: left / vw,
      y: top / vh,
      w: (right - left) / vw,
      h: ((ASCENT + DESCENT) * first.size) / vh,
      size: first.size,
      text: text.replace(/\s+$/, ''),
      font: mainFont(line.items),
    }
  })
}
