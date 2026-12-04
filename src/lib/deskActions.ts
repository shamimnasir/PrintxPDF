export type DeskAction = { slug: string; label: string }

const PDF: DeskAction[] = [
  { slug: 'compress-pdf', label: 'Compress' },
  { slug: 'sign-pdf', label: 'Sign' },
  { slug: 'redact-pdf', label: 'Black out' },
  { slug: 'split-pdf', label: 'Split' },
  { slug: 'pdf-to-word', label: 'To Word' },
]

export function deskActions(file: File): DeskAction[] {
  const ext = file.name.split('.').pop()?.toLowerCase() || ''
  if (ext === 'pdf') return PDF
  if (ext === 'docx') return [{ slug: 'word-to-pdf', label: 'Make a PDF' }]
  if (ext === 'xlsx' || ext === 'csv') return [{ slug: 'excel-to-pdf', label: 'Make a PDF' }]
  if (ext === 'html') return [{ slug: 'html-to-pdf', label: 'Make a PDF' }]
  return [{ slug: 'jpg-to-pdf', label: 'Make a PDF' }]
}
