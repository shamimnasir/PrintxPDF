import { TOOLS, type ToolMeta } from '../features/pdf/toolsMeta'
import { matchesAccept } from './handoff'
import { toolAliasBySlug } from '../content/toolAliases'

export type DeskAction = {
  slug: string
  label: string
  /** the file is sent to our server, not handled in the tab */
  server: boolean
  /** the tool takes several files at once */
  multiple: boolean
}

// Short verbs for the jobs people reach for most. Any other tool is offered under its own name.
const LABEL: Record<string, string> = {
  'compress-pdf': 'Compress',
  'sign-pdf': 'Sign',
  'redact-pdf': 'Black out',
  'split-pdf': 'Split',
  'merge-pdf': 'Merge',
  'pdf-to-word': 'To Word',
  'word-to-pdf': 'Make a PDF',
  'excel-to-pdf': 'Make a PDF',
  'html-to-pdf': 'Make a PDF',
  'ppt-to-pdf': 'Make a PDF',
  'epub-to-pdf': 'Make a PDF',
  'mobi-to-pdf': 'Make a PDF',
  'jpg-to-pdf': 'Make a PDF',
  'image-converter': 'Convert',
  'compress-image': 'Compress',
  'extract-zip': 'Open',
  'ocr-pdf': 'Read the text',
  'audio-converter': 'Convert',
  'extract-audio-from-video': 'Take the sound out',
}

// The order the tray offers them in: the commonest job for each kind of file first. Tools not
// listed follow in catalogue order.
const FIRST = [
  'compress-pdf', 'sign-pdf', 'redact-pdf', 'split-pdf', 'pdf-to-word', 'merge-pdf',
  'word-to-pdf', 'excel-to-pdf', 'html-to-pdf', 'ppt-to-pdf', 'epub-to-pdf', 'mobi-to-pdf', 'ebook-converter',
  'jpg-to-pdf', 'image-converter', 'compress-image', 'ocr-pdf',
  'extract-zip', 'excel-to-csv', 'audio-converter', 'extract-audio-from-video',
]

const rank = (slug: string) => {
  const i = FIRST.indexOf(slug)
  return i === -1 ? FIRST.length : i
}

/** A tool takes a file only if it names what it takes; a tool that takes anything at all
 *  (a ZIP maker, a hex viewer) is no answer to "what should happen to this file?". */
const takesFiles = (t: ToolMeta) => {
  const parts = t.accept.split(',').map((a) => a.trim()).filter(Boolean)
  return parts.length > 0 && !parts.includes('*/*')
}

/** What can be done with a file, from the tools that really take it. Pass the visible tools so
 *  a tool the admin hid is never offered. With several files on the table, the listed tools
 *  that take several at once (Merge, Make a PDF) come first. */
export function deskActions(file: File, tools: ToolMeta[] = TOOLS, max = 5, several = false): DeskAction[] {
  const first = (t: ToolMeta) => (several && t.multiple && rank(t.slug) < FIRST.length ? 0 : 1)
  return tools
    .map((t, i) => ({ t, i }))
    .filter(({ t }) => takesFiles(t) && matchesAccept(file, t.accept))
    .sort((a, b) => first(a.t) - first(b.t) || rank(a.t.slug) - rank(b.t.slug) || a.i - b.i)
    .slice(0, max)
    .map(({ t }) => ({ slug: t.slug, label: LABEL[t.slug] || t.name, server: t.status === 'server', multiple: !!t.multiple }))
}

/** The tools that never hand a file on: their output is encrypted or archival, and changing it
 *  would undo the job. */
export const NO_NEXT_ACTIONS = new Set(['protect-pdf', 'pdf-to-pdfa'])

/** What to offer under a finished PDF on a tool page. The page's own tool is left out, read
 *  through any alias page (combine-pdf is merge-pdf), and a finished encrypted or PDF/A file
 *  is offered nothing. */
export function nextActions(pathname: string, file: File, tools: ToolMeta[] = TOOLS): DeskAction[] {
  const slug = pathname.match(/^\/tools\/([^/]+)/)?.[1] || ''
  const base = toolAliasBySlug(slug)?.baseSlug || slug
  if (NO_NEXT_ACTIONS.has(base)) return []
  return deskActions(file, tools.filter((t) => t.slug !== base))
}
