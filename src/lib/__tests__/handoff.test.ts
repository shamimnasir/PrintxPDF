import { describe, expect, it } from 'vitest'
import { matchesAccept, putHandoff, takeHandoff } from '../handoff'
import { deskActions } from '../deskActions'
import { toolBySlug } from '../../features/pdf/toolsMeta'

const f = (name: string, type = '') => new File(['x'], name, { type })

describe('handoff', () => {
  it('gives a file once', () => {
    putHandoff([f('a.pdf', 'application/pdf')])
    expect(takeHandoff('.pdf').map((x) => x.name)).toEqual(['a.pdf'])
    expect(takeHandoff('.pdf')).toEqual([])
  })
  it('keeps a file for a page that can take it', () => {
    putHandoff([f('a.pdf', 'application/pdf')])
    expect(takeHandoff('image/*')).toEqual([])
    expect(takeHandoff('application/pdf')).toHaveLength(1)
  })
  it('reads the accept attribute the way a file picker does', () => {
    expect(matchesAccept(f('p.PNG', 'image/png'), 'image/*')).toBe(true)
    expect(matchesAccept(f('d.docx'), '.doc,.docx')).toBe(true)
    expect(matchesAccept(f('d.docx'), '.pdf')).toBe(false)
    expect(matchesAccept(f('anything'), undefined)).toBe(true)
    expect(matchesAccept(f('anything'), '*/*')).toBe(true)
  })
})

describe('deskActions', () => {
  it('only offers tools that exist', () => {
    for (const name of ['a.pdf', 'a.docx', 'a.xlsx', 'a.csv', 'a.html', 'a.jpg', 'a.unknown']) {
      const actions = deskActions(f(name))
      expect(actions.length).toBeGreaterThan(0)
      for (const a of actions) expect(toolBySlug(a.slug), a.slug).toBeTruthy()
    }
  })
  it('offers the five PDF jobs', () => {
    expect(deskActions(f('a.pdf')).map((a) => a.slug)).toEqual(['compress-pdf', 'sign-pdf', 'redact-pdf', 'split-pdf', 'pdf-to-word'])
  })
})
