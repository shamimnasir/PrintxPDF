import { describe, expect, it } from 'vitest'
import { groupRuns, type PlacedText } from '../textRuns'

const p = (str: string, x: number, baseline: number, width: number, size = 12): PlacedText => ({ str, x, baseline, width, size })

describe('groupRuns', () => {
  it('joins word fragments on one baseline into one editable line', () => {
    const runs = groupRuns([p('Hello', 72, 100, 30), p('world', 106, 100, 30)], 0, 612, 792)
    expect(runs).toHaveLength(1)
    expect(runs[0].text).toBe('Hello world')
  })

  it('keeps separate lines apart', () => {
    const runs = groupRuns([p('First', 72, 100, 30), p('Second', 72, 120, 40)], 0, 612, 792)
    expect(runs.map((r) => r.text)).toEqual(['First', 'Second'])
  })

  it('does not join text that is far apart on the same baseline', () => {
    const runs = groupRuns([p('Left', 72, 100, 20), p('Right', 400, 100, 22)], 0, 612, 792)
    expect(runs.map((r) => r.text)).toEqual(['Left', 'Right'])
  })

  it('does not join a bigger heading into the body text next to it', () => {
    const runs = groupRuns([p('Title', 72, 100, 60, 24), p('body', 140, 100, 30, 10)], 0, 612, 792)
    expect(runs).toHaveLength(2)
  })

  it('reads lines top to bottom regardless of input order', () => {
    const runs = groupRuns([p('bottom', 72, 300, 40), p('top', 72, 100, 30)], 0, 612, 792)
    expect(runs.map((r) => r.text)).toEqual(['top', 'bottom'])
  })

  it('gives a box in page fractions, from the cap height down to the descender', () => {
    const [run] = groupRuns([p('A', 61.2, 79.2, 6.12, 12)], 2, 612, 792)
    expect(run.page).toBe(2)
    expect(run.key).toBe('p3-l1')
    expect(run.x).toBeCloseTo(0.1)
    // top = baseline - 0.8 * size = 79.2 - 9.6
    expect(run.y).toBeCloseTo(69.6 / 792, 6)
    expect(run.w).toBeCloseTo(6.12 / 612, 6)
    expect(run.h).toBeCloseTo(12 / 792, 6)
  })

  it('ignores whitespace-only fragments', () => {
    const runs = groupRuns([p(' ', 72, 100, 3), p('Text', 76, 100, 20)], 0, 612, 792)
    expect(runs.map((r) => r.text)).toEqual(['Text'])
  })

  it('returns nothing for a page with no text', () => {
    expect(groupRuns([], 0, 612, 792)).toEqual([])
  })

  it('labels a line with the font that draws most of its characters', () => {
    const runs = groupRuns([{ ...p('Note:', 72, 100, 28), font: 'bold' }, { ...p('the rest of this line is regular', 104, 100, 160), font: 'regular' }], 0, 612, 792)
    expect(runs).toHaveLength(1)
    expect(runs[0].font).toBe('regular')
  })
})
