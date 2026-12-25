import { describe, expect, it } from 'vitest'
import { cssFontFamily, inkColor, standardFontName, styleFromFont } from '../textStyle'

describe('styleFromFont', () => {
  it('reads weight and slant from subset font names', () => {
    expect(styleFromFont({ name: 'ABCDEF+Arial-BoldMT' })).toEqual({ family: 'sans', bold: true, italic: false })
    expect(styleFromFont({ name: 'Helvetica-BoldOblique' })).toEqual({ family: 'sans', bold: true, italic: true })
    expect(styleFromFont({ name: 'QWERTY+Calibri-Italic' })).toEqual({ family: 'sans', bold: false, italic: true })
  })

  it('tells serif, sans-serif and monospace apart', () => {
    expect(styleFromFont({ name: 'TimesNewRomanPS-BoldMT' }).family).toBe('serif')
    expect(styleFromFont({ name: 'Georgia' }).family).toBe('serif')
    expect(styleFromFont({ name: 'NotoSans-Regular' }).family).toBe('sans')
    expect(styleFromFont({ name: 'SourceSansPro-Semibold' })).toEqual({ family: 'sans', bold: true, italic: false })
    expect(styleFromFont({ name: 'CourierNewPS-BoldMT' })).toEqual({ family: 'mono', bold: true, italic: false })
    expect(styleFromFont({ name: 'JetBrainsMono-Regular' }).family).toBe('mono')
  })

  it('uses the flags pdf.js reports, and the generic family when the name says nothing', () => {
    expect(styleFromFont({ name: 'F1', bold: true })).toEqual({ family: 'sans', bold: true, italic: false })
    expect(styleFromFont({ generic: 'serif', italic: true })).toEqual({ family: 'serif', bold: false, italic: true })
    expect(styleFromFont({ generic: 'monospace' }).family).toBe('mono')
    expect(styleFromFont({}).family).toBe('sans')
  })
})

describe('standardFontName', () => {
  it('maps every combination to a standard PDF font', () => {
    expect(standardFontName({ family: 'sans', bold: false, italic: false })).toBe('Helvetica')
    expect(standardFontName({ family: 'sans', bold: true, italic: true })).toBe('Helvetica-BoldOblique')
    expect(standardFontName({ family: 'serif', bold: false, italic: false })).toBe('Times-Roman')
    expect(standardFontName({ family: 'serif', bold: true, italic: false })).toBe('Times-Bold')
    expect(standardFontName({ family: 'serif', bold: false, italic: true })).toBe('Times-Italic')
    expect(standardFontName({ family: 'mono', bold: true, italic: true })).toBe('Courier-BoldOblique')
    expect(cssFontFamily('serif')).toMatch(/Times/)
  })
})

describe('inkColor', () => {
  const block = (ink: [number, number, number], inkCount: number, paperCount: number) => {
    const px: number[] = []
    for (let i = 0; i < paperCount; i++) px.push(255, 255, 255, 255)
    for (let i = 0; i < inkCount; i++) px.push(...ink, 255)
    // anti-aliased edges, halfway between ink and paper
    for (let i = 0; i < inkCount; i++) px.push((ink[0] + 255) / 2, (ink[1] + 255) / 2, (ink[2] + 255) / 2, 255)
    return px
  }

  it('finds the colour of dark and coloured text on white', () => {
    expect(inkColor(block([0, 0, 0], 20, 80))).toBe('#000000')
    expect(inkColor(block([20, 70, 200], 20, 80))).toBe('#1446c8')
    expect(inkColor(block([180, 30, 40], 10, 90))).toBe('#b41e28')
  })

  it('returns null when there is no ink', () => {
    expect(inkColor(block([250, 250, 250], 10, 90))).toBeNull()
    expect(inkColor([])).toBeNull()
  })
})
