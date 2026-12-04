import type { ToolCategory, ToolMeta } from '../../pdf/toolsMeta'

const t = (slug: string, name: string, short: string, description: string, icon: string, category: ToolCategory, accept: string, tags: string[], multiple = false): ToolMeta => ({
  slug,
  name,
  short,
  description,
  icon,
  category,
  status: 'real',
  accept,
  custom: 'kit',
  tags,
  ...(multiple ? { multiple } : {}),
})

const TOOLS: ToolMeta[] = [
  // print & layout
  t('n-up-pdf', 'Pages per Sheet', '2, 4, 6, 9 or 16 pages a sheet', 'Print several PDF pages on one sheet of paper to save paper and toner. Choose 2 to 16 pages per sheet, the sheet size, margins and gaps.', '⊞', 'print', '.pdf', ['n-up', 'multiple pages per sheet', 'print handouts', '2 up', '4 up']),
  t('pdf-booklet', 'PDF Booklet Maker', 'Fold-and-staple booklets', 'Rearrange a PDF so it prints as a booklet: two pages on each side of a landscape sheet, in the order that reads correctly once folded and stapled.', '📕', 'print', '.pdf', ['booklet printing', 'saddle stitch', 'imposition', 'zine', 'program booklet']),
  t('resize-pdf', 'Resize PDF Pages', 'Change to A4, Letter and more', 'Change every page to A4, Letter, A3, A5, Legal or a custom size. The content is scaled to fit and stays sharp because nothing is turned into a picture.', '⤢', 'print', '.pdf', ['change page size', 'letter to a4', 'a4 to letter', 'scale pdf']),
  t('add-margins-pdf', 'Add Margins to PDF', 'Room to bind or punch', 'Add white space around each page, with a wider edge for binding or hole punching. Mirror it on even pages for double-sided printing.', '⬚', 'print', '.pdf', ['pdf margin', 'binding margin', 'gutter', 'add white space']),
  t('insert-blank-pages', 'Insert Blank Pages', 'Blank pages where you need them', 'Add blank pages after every page, after the pages you choose, or at the start or end. Pad to an even count for clean double-sided printing.', '▯', 'print', '.pdf', ['add blank page', 'duplex', 'double sided']),
  t('grayscale-pdf', 'Grayscale PDF', 'Colour to black and white', 'Turn a colour PDF into shades of grey to save colour ink or meet a print shop or court requirement.', '◐', 'print', '.pdf', ['black and white pdf', 'convert pdf to grayscale', 'remove colour', 'monochrome']),
  t('pdf-page-counter', 'PDF Page Counter', 'Count pages in many PDFs', 'Count the pages in any number of PDFs at once, with a total and the sheets needed for double-sided printing. Export the list as CSV.', '#', 'print', '.pdf', ['count pdf pages', 'how many pages', 'print quote', 'page count'], true),

  // organize
  t('reverse-pdf', 'Reverse PDF', 'Last page first', 'Flip the page order of a PDF so the last page comes first. Handy after scanning a stack upside down.', '⇅', 'organize', '.pdf', ['reverse page order', 'flip pdf order']),
  t('odd-even-pages', 'Odd and Even Pages', 'Split odd from even pages', 'Pull out the odd pages, the even pages, or both as two separate PDFs. Useful for manual double-sided printing.', '½', 'organize', '.pdf', ['extract odd pages', 'extract even pages', 'manual duplex']),
  t('interleave-pdf', 'Interleave PDF', 'Combine front and back scans', 'Merge a PDF of front sides with a PDF of back sides, page by page, into one document in the right order.', '⇄', 'organize', '.pdf', ['alternate merge', 'collate scans', 'duplex scan', 'merge front and back'], true),
  t('remove-blank-pages', 'Remove Blank Pages', 'Delete empty pages', 'Find the blank pages in a PDF, such as the empty backs of single-sided scans, and remove them in one go.', '⌧', 'organize', '.pdf', ['delete blank pages', 'remove empty pages', 'scanner blank pages']),

  // edit
  t('pdf-header-footer', 'Header and Footer', 'Text at the top and bottom', 'Add a header and footer to every page, with the page number, total pages, date or file name filled in for you.', '☰', 'edit', '.pdf', ['pdf header', 'pdf footer', 'page x of y', 'running header']),
  t('bates-numbering', 'Bates Numbering', 'Legal page stamps', 'Stamp sequential Bates numbers such as ABC000001 on every page of one or many PDFs, continuing from file to file.', '§', 'edit', '.pdf', ['bates stamp', 'legal numbering', 'discovery', 'document control number'], true),
  t('add-image-to-pdf', 'Add Logo to PDF', 'Stamp a logo or image', 'Place a logo, stamp or signature image on the pages you choose, in a corner or the centre, at the size and opacity you set.', '🖼', 'edit', '.pdf,image/png,image/jpeg', ['add logo to pdf', 'insert image into pdf', 'image stamp', 'letterhead logo'], true),

  // convert
  t('text-to-pdf', 'Text to PDF', 'Plain text into a PDF', 'Turn plain text into a tidy PDF with real, selectable text. Choose the font, size, page size and margins.', 'Tx', 'convert', '', ['txt to pdf', 'notes to pdf', 'plain text pdf']),
  t('markdown-to-pdf', 'Markdown to PDF', 'Markdown into a styled PDF', 'Turn Markdown with headings, lists, tables, links and code into a clean, styled PDF ready to print or share.', 'M↓', 'convert', '', ['md to pdf', 'readme to pdf', 'markdown pdf']),
  t('extract-images-from-pdf', 'Extract Images from PDF', 'Save the pictures inside', 'Save the photos and pictures stored inside a PDF as separate image files, at their original resolution.', '⇲', 'convert', '.pdf', ['pdf images', 'get pictures from pdf', 'save images from pdf']),

  // more
  t('pdf-info', 'PDF Inspector', 'Version, fonts, sizes, security', 'See what is inside a PDF: version, page sizes, fonts, images, form fields, encryption and its hidden details.', 'ⓘ', 'more', '.pdf', ['pdf properties', 'pdf fonts', 'check pdf', 'pdf version', 'pdf metadata viewer']),
  t('pdf-word-counter', 'PDF Word Counter', 'Count words in a PDF', 'Count the words, characters and sentences in a PDF and estimate its reading time.', 'Wc', 'more', '.pdf', ['word count pdf', 'count words in pdf', 'pdf character count']),
]

export default TOOLS
