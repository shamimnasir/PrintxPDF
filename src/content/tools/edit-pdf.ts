import type { ToolContent } from './types'

export const editPdf: ToolContent = {
  slug: 'edit-pdf',
  answer:
    'Edit PDF lets you change the text already on a page: click a line, type, and the new wording is saved into the file in the same size, colour, weight and slant. You can also add text, place PNG or JPG pictures, highlight areas, draw boxes and draw freehand, and delete unwanted pages. Free, in your browser, nothing uploaded.',
  whatHeading: 'What does editing a PDF mean?',
  what: [
    {
      term: 'Why a PDF is not like a Word file',
      definition:
        'A PDF is a fixed-layout format: every letter is pinned to a spot on the page, and the file often carries only the letters it actually uses from each typeface. So the file cannot simply reflow like a document. This tool edits one line at a time: the old line is removed and the new wording is drawn where it stood, in the same size, colour, weight and slant, using the closest standard font (sans-serif, serif or monospace). A custom typeface is matched in kind, not exactly. A page you change is saved as a picture with the new lines on top, so its other text can no longer be selected or searched, and its links and form fields are lost. Pages you do not change keep everything.',
    },
    {
      term: 'Adding on top versus removing for good',
      definition:
        'Everything you add sits on top of the existing page. A filled box over a price hides it on screen and in print, but the original text is still in the file and can be selected or copied out from underneath. That makes this tool right for filling in blanks, marking up drafts, adding a logo or a stamp, and wrong for removing anything sensitive. For that, [Redact PDF](/tools/redact-pdf) blacks out the area and permanently removes the words.',
    },
  ],
  whyHeading: 'Why edit a PDF in the browser?',
  why: [
    { h: 'Fill in a form that has no fillable fields', x: 'Scanned or plain forms cannot be typed into by a PDF app. Click where the answer goes, type it, and download a file that looks filled.' },
    { h: 'Add a logo or stamp', x: 'Place a PNG or JPG, drag it into position, resize it from the corner, and it becomes part of the page.' },
    { h: 'Mark up a draft', x: 'Highlight a clause with a see-through yellow marker, circle a figure by hand, or add a text note. Nothing to install.' },
    { h: 'Remove unwanted pages', x: 'Delete a page from the toolbar before saving. The remaining pages keep their original order.' },
    { h: 'Edits are written into the page', x: 'Items are drawn into the page itself, not attached as removable notes, so every PDF app shows them and nobody can switch them off.' },
    { h: 'Private and free', x: 'The PDF and the pictures you place stay in the tab. No upload, no account, no watermark.' },
  ],
  howHeading: 'How to edit a PDF, step by step',
  how: [
    { h: 'Open Edit PDF and drop your file.', x: 'Drag one PDF onto the drop zone. The first page appears in the editor; use the arrows beside Page 1 / N to move through the document.' },
    { h: 'Click a line to change it.', x: 'Every line of text on the page can be clicked. Type the new wording where it sits; you see it in the colour, weight and kind of font it will be saved in. Press Enter to keep the change or Escape to cancel it. A changed line is outlined so you can find it again.' },
    { h: 'Pick a tool from the toolbar.', x: 'The toolbar offers **Select and move**, **Add text**, **Place an image**, **Draw a rectangle**, **Highlight**, **Freehand ink** and **Erase**. The panel on the right sets the style for new items: text size from 6 to 72 pt, colour, Bold, Filled rectangles, line width, and opacity.' },
    { h: 'Click the page to add an item.', x: 'With Add text, click where the words go; a New text item appears and you edit its wording in the panel. For a picture, choose a PNG or JPG under Image to place, then click the page. For a rectangle, drag out the shape. For freehand ink, draw with the mouse or a finger.' },
    { h: 'Adjust or remove.', x: 'Switch to Select and move to drag any item, or drag the corner square of a picture or rectangle to resize it. Use Delete page to remove the current page. The panel shows the selected item and a Delete this item button; Erase deletes whatever you click. Undo, or Ctrl/Cmd+Z, steps back through the last forty changes.' },
    { h: 'Click Save & download.', x: 'The button shows how many items will be written. They are drawn into the page and `name-edited.pdf` downloads. Your original file is unchanged, so keep it if you may want to edit again.' },
  ],
  faqs: [
    {
      q: 'Can I edit the existing text in a PDF?',
      a: 'Yes, one line at a time. Click a line, type, and press Enter. The old words are removed from the page and the new ones are drawn in their place, in the same size, colour, weight and slant. The page you changed is saved as a picture, so its other text can no longer be selected or searched. To rewrite long passages, or a scanned page with no text in it, convert the file with [PDF to Word](/tools/pdf-to-word), edit, and export again.',
    },
    {
      q: 'Which typefaces can I use?',
      a: 'A changed line is retyped in the standard font closest to the original: a sans-serif, a serif or a monospace face, regular, bold, italic or both, so a line set in Times comes back in a Times-style serif and a bold heading stays bold. A custom typeface such as Calibri is matched in kind, not exactly. New text you add uses one clean sans-serif, regular or bold, from 6 to 72 pt in any colour. These fonts are built into every PDF app, which is why they show reliably everywhere.',
    },
    {
      q: 'Are the edits permanent?',
      a: 'Yes. Text, pictures, highlights, boxes and freehand lines are drawn into the page of the downloaded file rather than attached as removable notes, so every PDF app shows them and they cannot be hidden or deleted from a reader. Deleted pages are omitted from the downloaded copy. Your original is untouched, so edit a copy if you may need the clean version.',
    },
    {
      q: 'Can I add a picture such as a logo or a signature?',
      a: 'Yes. Choose a PNG or JPG under Image to place, click the page to drop it, then drag it into position and resize it from the corner. See-through areas in a PNG stay see-through, which suits logos and signature scans. For drawing or typing a signature and adding a date, [Sign PDF](/tools/sign-pdf) is built for that.',
    },
    {
      q: 'Does covering text with a box remove it?',
      a: 'No. The box is painted over the text, but the text is still in the file and can be selected, searched or copied out. For anything confidential, use [Redact PDF](/tools/redact-pdf), which blacks out the area and permanently removes the words underneath.',
    },
  ],
  entities: ['PDF', 'Edit PDF', 'Add text to PDF', 'PNG', 'JPEG', 'Annotation', 'Adobe Acrobat'],
  keywords: ['edit pdf', 'edit pdf online free', 'add text to pdf', 'add image to pdf', 'write on a pdf', 'edit pdf without uploading', 'draw on pdf'],
  metaTitle: 'Edit PDF Online Free | Add Text, Highlight, Delete Pages',
  metaDescription: 'Edit PDFs free in your browser: add text, pictures, highlights, shapes and freehand marks, delete pages, then download. Nothing is uploaded.',
}
