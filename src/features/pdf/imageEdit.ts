// Per-picture rotate and crop for JPG to PDF. The geometry is pure so it can be tested without a
// browser; the two functions at the bottom draw, and the preview and the PDF both use them, so
// what a card shows is what lands on the page.

/** Quarter turns, clockwise. */
export type Turn = 0 | 90 | 180 | 270
/** A box as fractions of a picture, measured from its top-left corner. */
export type Box = { x: number; y: number; w: number; h: number }
/** `crop` is measured on the upright picture before `rotate`, so turning never moves it. */
export type ImageEdit = { rotate: Turn; crop?: Box }

export const NO_EDIT: ImageEdit = { rotate: 0 }
export const FULL_BOX: Box = { x: 0, y: 0, w: 1, h: 1 }
const MIN_SIDE = 0.02

export const addTurn = (a: Turn, b: Turn): Turn => ((a + b) % 360) as Turn

/** The turn an EXIF orientation tag asks for, or null for the mirrored values a turn cannot express. */
export function exifTurn(orientation: number): Turn | null {
  if (orientation === 3) return 180
  if (orientation === 6) return 90
  if (orientation === 8) return 270
  if (orientation === 2 || orientation === 4 || orientation === 5 || orientation === 7) return null
  return 0
}

export const turnedSize = (w: number, h: number, turn: Turn): [number, number] => (turn % 180 ? [h, w] : [w, h])

/** Where a box lands once its picture has been turned. */
export function turnBox(b: Box, turn: Turn): Box {
  if (turn === 90) return { x: 1 - (b.y + b.h), y: b.x, w: b.h, h: b.w }
  if (turn === 180) return { x: 1 - (b.x + b.w), y: 1 - (b.y + b.h), w: b.w, h: b.h }
  if (turn === 270) return { x: b.y, y: 1 - (b.x + b.w), w: b.h, h: b.w }
  return b
}

export const unturnBox = (b: Box, turn: Turn): Box => turnBox(b, ((360 - turn) % 360) as Turn)

export const isFullBox = (b: Box) => b.x < 0.001 && b.y < 0.001 && b.w > 0.999 && b.h > 0.999

export function boxToPixels(b: Box, width: number, height: number) {
  const sx = Math.min(width - 1, Math.max(0, Math.round(b.x * width)))
  const sy = Math.min(height - 1, Math.max(0, Math.round(b.y * height)))
  const sw = Math.max(1, Math.min(width, Math.round((b.x + b.w) * width)) - sx)
  const sh = Math.max(1, Math.min(height, Math.round((b.y + b.h) * height)) - sy)
  return { sx, sy, sw, sh }
}

/** The largest centred box of a width-to-height ratio that fits a picture of this size. */
export function presetBox(ratio: number, width: number, height: number): Box {
  const k = (ratio * height) / width // the ratio expressed in fractions
  const w = Math.min(1, k)
  const h = Math.min(1, 1 / k)
  return { x: (1 - w) / 2, y: (1 - h) / 2, w, h }
}

export type Handle = 'move' | 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw'

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

/**
 * The box after one of its handles is dragged by (dx, dy), kept inside the picture. `lock` is a
 * fixed w/h in fractions: the side opposite the handle stays put and the shape is kept.
 */
export function dragBox(start: Box, handle: Handle, dx: number, dy: number, lock?: number): Box {
  if (handle === 'move') return { ...start, x: clamp(start.x + dx, 0, 1 - start.w), y: clamp(start.y + dy, 0, 1 - start.h) }
  const west = handle.includes('w')
  const east = handle.includes('e')
  const north = handle.includes('n')
  const south = handle.includes('s')
  let l = start.x
  let t = start.y
  let r = start.x + start.w
  let b = start.y + start.h
  if (!lock) {
    if (west) l = clamp(l + dx, 0, r - MIN_SIDE)
    if (east) r = clamp(r + dx, l + MIN_SIDE, 1)
    if (north) t = clamp(t + dy, 0, b - MIN_SIDE)
    if (south) b = clamp(b + dy, t + MIN_SIDE, 1)
    return { x: l, y: t, w: r - l, h: b - t }
  }
  const byWidth = (west || east) && (!(north || south) || Math.abs(dx) >= Math.abs(dy * lock))
  const wanted = byWidth ? start.w + (east ? dx : -dx) : (start.h + (south ? dy : -dy)) * lock
  const ax = east ? l : west ? r : l + start.w / 2
  const ay = south ? t : north ? b : t + start.h / 2
  const roomW = east ? 1 - ax : west ? ax : 2 * Math.min(ax, 1 - ax)
  const roomH = south ? 1 - ay : north ? ay : 2 * Math.min(ay, 1 - ay)
  const max = Math.min(roomW, roomH * lock)
  const w = clamp(wanted, Math.min(max, MIN_SIDE * Math.max(1, lock)), max)
  const h = w / lock
  l = east ? ax : west ? ax - w : ax - w / 2
  t = south ? ay : north ? ay - h : ay - h / 2
  return { x: l, y: t, w, h }
}

// ---------- drawing (browser only) ----------

/** Decodes a picture, upright as the browser shows it (EXIF applied), and hands it to `read`. */
export async function withImage<T>(file: Blob, name: string, read: (img: HTMLImageElement) => T): Promise<T> {
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode().catch(() => {
      throw new Error(`Could not decode ${name}`)
    })
    return read(img)
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** The cropped, then turned, picture on a canvas, optionally scaled down to `maxSide` pixels. */
export function drawEdited(img: HTMLImageElement, edit: ImageEdit, maxSide = Infinity): HTMLCanvasElement {
  const { sx, sy, sw, sh } = boxToPixels(edit.crop ?? FULL_BOX, img.naturalWidth, img.naturalHeight)
  const scale = Math.min(1, maxSide / Math.max(sw, sh))
  const w = Math.max(1, Math.round(sw * scale))
  const h = Math.max(1, Math.round(sh * scale))
  const c = document.createElement('canvas')
  ;[c.width, c.height] = turnedSize(w, h, edit.rotate)
  const g = c.getContext('2d')
  if (!g) throw new Error('This picture is too large for your browser to draw.')
  g.translate(c.width / 2, c.height / 2)
  g.rotate((edit.rotate * Math.PI) / 180)
  g.drawImage(img, sx, sy, sw, sh, -w / 2, -h / 2, w, h)
  return c
}
