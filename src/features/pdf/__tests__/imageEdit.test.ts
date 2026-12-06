import { describe, expect, it } from 'vitest'
import { addTurn, boxToPixels, dragBox, exifTurn, isFullBox, presetBox, turnBox, turnedSize, unturnBox, type Box, type Turn } from '../imageEdit'

const close = (a: Box, b: Box) => {
  for (const k of ['x', 'y', 'w', 'h'] as const) expect(a[k]).toBeCloseTo(b[k], 9)
}
const inside = (b: Box) => {
  expect(b.x).toBeGreaterThanOrEqual(-1e-9)
  expect(b.y).toBeGreaterThanOrEqual(-1e-9)
  expect(b.x + b.w).toBeLessThanOrEqual(1 + 1e-9)
  expect(b.y + b.h).toBeLessThanOrEqual(1 + 1e-9)
  expect(b.w).toBeGreaterThan(0)
  expect(b.h).toBeGreaterThan(0)
}

describe('image edit geometry', () => {
  it('maps every EXIF orientation to a turn, or null when mirrored', () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8].map(exifTurn)).toEqual([0, null, 180, null, null, 90, null, 270])
    expect(exifTurn(0)).toBe(0)
    expect(exifTurn(99)).toBe(0)
  })

  it('adds turns and swaps sides on a quarter turn', () => {
    expect(addTurn(270, 180)).toBe(90)
    expect(turnedSize(40, 30, 90)).toEqual([30, 40])
    expect(turnedSize(40, 30, 180)).toEqual([40, 30])
  })

  it('moves a box with its picture and back again', () => {
    const b = { x: 0.1, y: 0.2, w: 0.3, h: 0.4 }
    // the box near the top-left goes to the top-right on a clockwise turn
    close(turnBox(b, 90), { x: 0.4, y: 0.1, w: 0.4, h: 0.3 })
    close(turnBox(b, 180), { x: 0.6, y: 0.4, w: 0.3, h: 0.4 })
    close(turnBox(b, 270), { x: 0.2, y: 0.6, w: 0.4, h: 0.3 })
    for (const t of [0, 90, 180, 270] as Turn[]) close(unturnBox(turnBox(b, t), t), b)
  })

  it('turns box fractions into whole pixels inside the picture', () => {
    expect(boxToPixels({ x: 0.25, y: 0, w: 0.5, h: 1 }, 400, 300)).toEqual({ sx: 100, sy: 0, sw: 200, sh: 300 })
    expect(boxToPixels({ x: 0.999, y: 0.999, w: 0.5, h: 0.5 }, 100, 100)).toEqual({ sx: 99, sy: 99, sw: 1, sh: 1 })
  })

  it('knows when a crop is the whole picture', () => {
    expect(isFullBox({ x: 0, y: 0, w: 1, h: 1 })).toBe(true)
    expect(isFullBox({ x: 0, y: 0, w: 0.9, h: 1 })).toBe(false)
  })

  it('fits the largest centred preset box', () => {
    close(presetBox(1, 400, 300), { x: 0.125, y: 0, w: 0.75, h: 1 })
    close(presetBox(1, 300, 400), { x: 0, y: 0.125, w: 1, h: 0.75 })
    close(presetBox(4 / 3, 400, 300), { x: 0, y: 0, w: 1, h: 1 })
  })

  it('moves a box without letting it leave the picture', () => {
    close(dragBox({ x: 0.5, y: 0.5, w: 0.4, h: 0.4 }, 'move', 1, -1), { x: 0.6, y: 0, w: 0.4, h: 0.4 })
  })

  it('resizes freely and never inverts', () => {
    const b = { x: 0.2, y: 0.2, w: 0.6, h: 0.6 }
    close(dragBox(b, 'se', 1, 1), { x: 0.2, y: 0.2, w: 0.8, h: 0.8 })
    const squashed = dragBox(b, 'w', 2, 0)
    expect(squashed.w).toBeCloseTo(0.02, 9)
    inside(squashed)
  })

  it('keeps a locked shape for every handle, even dragged far outside', () => {
    const b = { x: 0.3, y: 0.3, w: 0.4, h: 0.2 }
    for (const h of ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'] as const) {
      for (const [dx, dy] of [[2, 2], [-2, -2], [0.05, -0.01]]) {
        const out = dragBox(b, h, dx, dy, 2)
        expect(out.w / out.h).toBeCloseTo(2, 9)
        inside(out)
      }
    }
    // the corner opposite the handle stays put
    const grown = dragBox(b, 'nw', -0.1, 0, 2)
    expect(grown.x + grown.w).toBeCloseTo(0.7, 9)
    expect(grown.y + grown.h).toBeCloseTo(0.5, 9)
  })
})
