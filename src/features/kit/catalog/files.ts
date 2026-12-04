import type { ToolMeta } from '../../pdf/toolsMeta'

// Listing only. Logic lives in specs/files.ts.
const t = (slug: string, name: string, short: string, description: string, icon: string, tags: string[], accept = '', multiple = false): ToolMeta => ({
  slug,
  name,
  short,
  description,
  icon,
  category: 'files',
  status: 'real',
  accept,
  ...(multiple ? { multiple: true } : {}),
  custom: 'kit',
  tags,
})

const TOOLS: ToolMeta[] = [
  t('file-type-detector', 'File Type Detector', 'What is this file really?', 'Identify what a file really is from its first bytes, not its name: over 60 formats, from PDF and HEIC to DOCX, APK and SQLite. Shows whether the extension matches.', '?', ['file type checker', 'magic bytes', 'mime type checker', 'what file is this', 'file signature', 'file inspector', 'wrong extension'], '*/*', true),
  t('hex-viewer', 'Hex Viewer', 'See a file byte by byte', 'Open any file as a classic hex dump: offset, hex bytes and readable characters side by side, 64 KB at a time from any position.', '0x', ['hex editor online', 'hex dump', 'binary viewer', 'view file bytes', 'xxd online'], '*/*'),
  t('batch-rename', 'Batch Rename Files', 'Rename many files at once', 'Rename many files at once with a pattern, numbering, dates, find and replace and case changes. Preview the new names, then download them as a ZIP.', 'Ab', ['bulk rename', 'rename multiple files', 'mass file renamer', 'number files', 'file renamer'], '*/*', true),
  t('file-to-base64', 'File to Base64', 'Encode a file as Base64 text', 'Turn any file into Base64 text, a data URL, a CSS url() or an HTML img tag, ready to paste into code or email.', 'b64', ['base64 encoder', 'image to base64', 'data uri generator', 'convert file to base64'], '*/*'),
  t('base64-to-file', 'Base64 to File', 'Decode Base64 back to a file', 'Paste Base64 or a data URL and get the original file back, with its real type detected so it gets the right extension.', '64→', ['base64 decoder', 'base64 to image', 'data uri to file', 'decode base64 file']),
  t('duplicate-file-finder', 'Duplicate File Finder', 'Find identical files', 'Find files with exactly the same content, whatever their names, by comparing SHA-256 fingerprints. Files never leave your computer.', '⧉=', ['find duplicate files', 'duplicate photo finder', 'identical files', 'file hash compare'], '*/*', true),
  t('split-file', 'Split File', 'Cut a big file into parts', 'Split a large file into numbered parts of the size you choose, to fit email or upload limits. Join them again later.', '✂', ['file splitter', 'split large file', 'chunk file', 'divide file'], '*/*'),
  t('join-files', 'Join Files', 'Put split parts back together', 'Join numbered parts (.001, .002 and so on) back into the original file, in the right order, with a check for missing parts.', '⊕', ['file joiner', 'merge file parts', 'combine split files', 'join 001 files'], '*/*', true),
  t('barcode-generator', 'Barcode Generator', 'Code 128, EAN-13, UPC-A, Code 39', 'Make printable barcodes as SVG and PNG: Code 128, EAN-13 and UPC-A with check digits worked out, and Code 39. Choose size and colours.', '▥', ['ean13 generator', 'upc barcode', 'code 128 generator', 'code 39', 'product barcode', 'isbn barcode'], ''),
]

export default TOOLS
