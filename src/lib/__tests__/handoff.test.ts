import { describe, expect, it } from 'vitest'
import { handoffRouteChanged, matchesAccept, putHandoff, takeHandoff } from '../handoff'
import { deskActions, nextActions, NO_NEXT_ACTIONS } from '../deskActions'
import { TOOL_ALIASES } from '../../content/toolAliases'
import { TOOLS, toolBySlug } from '../../features/pdf/toolsMeta'
import { loadSpec } from '../../features/kit/registry'

const f = (name: string, type = '') => new File(['x'], name, { type })

describe('handoff', () => {
  it('gives a file once', () => {
    putHandoff([f('a.pdf', 'application/pdf')])
    expect(takeHandoff('.pdf').map((x) => x.name)).toEqual(['a.pdf'])
    expect(takeHandoff('.pdf')).toEqual([])
  })
  it('is single-use: a page that cannot take the file still clears it', () => {
    putHandoff([f('a.pdf', 'application/pdf')])
    expect(takeHandoff('image/*')).toEqual([])
    expect(takeHandoff('application/pdf')).toEqual([])
  })
  it('hands over every file the page can take', () => {
    putHandoff([f('a.pdf', 'application/pdf'), f('b.png', 'image/png'), f('c.pdf', 'application/pdf')])
    expect(takeHandoff('.pdf').map((x) => x.name)).toEqual(['a.pdf', 'c.pdf'])
  })
  it('survives the move to the next page, and no further', () => {
    putHandoff([f('a.pdf', 'application/pdf')])
    handoffRouteChanged()
    expect(takeHandoff('.pdf')).toHaveLength(1)

    putHandoff([f('a.pdf', 'application/pdf')])
    handoffRouteChanged()
    handoffRouteChanged()
    expect(takeHandoff('.pdf')).toEqual([])
  })
  it('reads the accept attribute the way a file picker does', () => {
    expect(matchesAccept(f('p.PNG', 'image/png'), 'image/*')).toBe(true)
    expect(matchesAccept(f('d.docx'), '.doc,.docx')).toBe(true)
    expect(matchesAccept(f('d.docx'), '.pdf')).toBe(false)
    expect(matchesAccept(f('anything'), undefined)).toBe(true)
    expect(matchesAccept(f('anything'), '*/*')).toBe(true)
  })
})

const SAMPLES = [
  f('a.pdf', 'application/pdf'),
  f('a.docx'),
  f('a.xlsx'),
  f('a.xls'),
  f('a.csv', 'text/csv'),
  f('a.html', 'text/html'),
  f('a.htm'),
  f('a.jpg', 'image/jpeg'),
  f('a.png', 'image/png'),
  f('a.gif', 'image/gif'),
  f('a.heic'),
  f('a.svg', 'image/svg+xml'),
  f('a.pptx'),
  f('a.epub'),
  f('a.mobi'),
  f('a.zip', 'application/zip'),
  f('a.mp3', 'audio/mpeg'),
  f('a.mp4', 'video/mp4'),
  f('a.txt', 'text/plain'),
]

describe('deskActions', () => {
  it('offers only tools that exist and really take the file', async () => {
    for (const file of SAMPLES) {
      const actions = deskActions(file)
      expect(actions.length, file.name).toBeGreaterThan(0)
      expect(new Set(actions.map((a) => a.label)).size, `${file.name} labels`).toBe(actions.length)
      for (const a of actions) {
        const tool = toolBySlug(a.slug)
        expect(tool, a.slug).toBeTruthy()
        expect(matchesAccept(file, tool!.accept), `${file.name} -> ${a.slug}`).toBe(true)
        expect(a.server).toBe(tool!.status === 'server')
        // a kit tool's drop zone uses its spec's accept, which is what takes the handoff
        if (tool!.custom === 'kit') {
          const spec = await loadSpec(tool!)
          expect(spec.input.kind, a.slug).toBe('files')
          if (spec.input.kind === 'files') expect(matchesAccept(file, spec.input.accept), `${a.slug} spec`).toBe(true)
        }
      }
    }
  })
  it('sends each kind of file to the tool made for it', () => {
    const slugs = (file: File) => deskActions(file).map((a) => a.slug)
    expect(slugs(f('a.pdf', 'application/pdf'))).toEqual(['compress-pdf', 'sign-pdf', 'redact-pdf', 'split-pdf', 'pdf-to-word'])
    expect(slugs(f('a.xls'))[0]).toBe('excel-to-pdf')
    expect(slugs(f('a.htm'))[0]).toBe('html-to-pdf')
    expect(slugs(f('a.gif', 'image/gif'))).toContain('image-converter')
    expect(slugs(f('a.gif', 'image/gif'))).not.toContain('jpg-to-pdf')
    expect(slugs(f('a.heic'))[0]).toBe('image-converter')
    expect(slugs(f('a.svg', 'image/svg+xml'))).toContain('image-converter')
    expect(slugs(f('a.pptx'))[0]).toBe('ppt-to-pdf')
    expect(slugs(f('a.epub'))[0]).toBe('epub-to-pdf')
  })
  it('puts the tools that take several files first when several are on the table', () => {
    expect(deskActions(f('a.pdf', 'application/pdf'), TOOLS, 5, true)[0].slug).toBe('merge-pdf')
    expect(deskActions(f('a.pdf', 'application/pdf'), TOOLS, 5, false).map((a) => a.slug)).not.toContain('merge-pdf')
    for (const a of deskActions(f('a.png', 'image/png'), TOOLS, 3, true)) expect(a.multiple, a.slug).toBe(true)
  })
  it('marks the tools that send the file to our server', () => {
    const ppt = deskActions(f('a.pptx')).find((a) => a.slug === 'ppt-to-pdf')
    expect(ppt?.server).toBe(true)
    for (const a of deskActions(f('a.pdf', 'application/pdf'))) expect(a.server).toBe(false)
  })
  it('offers nothing for a file no tool takes, rather than a dead button', () => {
    expect(deskActions(f('a.unknown'))).toEqual([])
  })
  it('never offers a hidden tool', () => {
    const visible = TOOLS.filter((t) => t.slug !== 'compress-pdf')
    expect(deskActions(f('a.pdf', 'application/pdf'), visible).map((a) => a.slug)).not.toContain('compress-pdf')
  })
  it('names tools whose output must not be changed', () => {
    for (const slug of NO_NEXT_ACTIONS) expect(toolBySlug(slug), slug).toBeTruthy()
  })
})

describe('nextActions', () => {
  const pdf = f('out.pdf', 'application/pdf')
  it('leaves out the page own tool', () => {
    expect(nextActions('/tools/compress-pdf', pdf).map((a) => a.slug)).not.toContain('compress-pdf')
    expect(nextActions('/tools/compress-pdf/', pdf).map((a) => a.slug)).not.toContain('compress-pdf')
  })
  it('reads an alias page as its base tool', () => {
    const alias = TOOL_ALIASES.find((a) => deskActions(pdf).some((d) => d.slug === a.baseSlug))
    if (alias) expect(nextActions(`/tools/${alias.slug}`, pdf).map((a) => a.slug)).not.toContain(alias.baseSlug)
    expect(nextActions('/tools/electronic-signature-pdf', pdf).map((a) => a.slug)).not.toContain('sign-pdf')
  })
  it('offers nothing after an encrypted or PDF/A file', () => {
    expect(nextActions('/tools/protect-pdf', pdf)).toEqual([])
    expect(nextActions('/tools/password-protect-pdf', pdf)).toEqual([])
    expect(nextActions('/tools/pdf-to-pdfa', pdf)).toEqual([])
  })
})
