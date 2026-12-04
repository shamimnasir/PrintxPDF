import type { ToolContent } from '../types'

export const CONTENT: ToolContent[] = [
  {
    slug: "n-up-pdf",
    answer:
      "Pages per Sheet prints 2, 4, 6, 8, 9 or 16 PDF pages on one sheet of paper. Pick the sheet size, the margin and the gap, and the pages are scaled down as sharp vector copies, not pictures. It runs in your browser and nothing is uploaded.",
    whatHeading: "What is n-up printing?",
    what: [
      {
        term: "N-up layout",
        definition:
          "N-up means putting N pages on one side of paper. Two-up places two pages side by side on a landscape sheet, four-up makes a 2 by 2 grid, and so on up to 16. Pages fill the grid left to right, then top to bottom, so the reading order is kept. The result is a new PDF in which every page is a sheet ready to print.",
      },
      {
        term: "Best fit direction",
        definition:
          "A grid of two, six or eight pages fits a portrait page better when the sheet is turned sideways, so **Best fit** picks landscape for those and portrait for 4, 9 and 16. You can force either direction with the Sheet direction setting.",
      },
    ],
    whyHeading: "Why print several pages per sheet?",
    why: [
      { h: "Use a quarter of the paper", x: "A 40-slide deck at four-up prints on 10 sheets, or 5 if you also print double-sided. Toner use drops in step." },
      { h: "Handouts people actually keep", x: "Slides at two-up or four-up still read clearly and fit in a folder, with the margin left for notes." },
      { h: "Proof a long document fast", x: "Nine or sixteen pages on a sheet shows the layout of a whole chapter at a glance, which is how designers check rhythm and spot a stray blank page." },
      { h: "Sharp at any size", x: "Each page is placed as a scaled copy of the original drawing, so text stays crisp instead of turning into blurry pixels." },
    ],
    howHeading: "How to put several PDF pages on one sheet",
    how: [
      { h: "Open Pages per Sheet and add your PDF.", x: "Drop the file onto the page. It is read in your browser; nothing is sent to a server." },
      { h: "Choose Pages per sheet and Sheet size.", x: "Pick 2, 4, 6, 8, 9 or 16 pages, and A4, A3, A5, Letter, Legal or Tabloid paper. Leave Sheet direction on Best fit unless you need a particular one." },
      { h: "Set the margin and gap.", x: "Margin is the white edge round the sheet (8 mm by default) and Gap between pages is the space between them (4 mm). Tick the border option to draw a thin frame round each page, which helps when you plan to cut them apart." },
      { h: "Click Put pages on sheets and print.", x: "Download the new PDF and print it at actual size. For double-sided printing, set that in your printer dialog as usual." },
    ],
    faqs: [
      { q: "Will the text be too small to read?", a: "At two-up and four-up on A4 or Letter, normal body text stays readable. Six and up are best for slides with large type or for proofing layout. Use an A3 sheet if you need more room per page." },
      { q: "Does it change my original PDF?", a: "No. It builds a new file and leaves yours as it was. Pages are copied as vector drawings, so nothing is rasterised and the result can be zoomed in on screen." },
      { q: "What if my last sheet is not full?", a: "The remaining slots are simply left white. A 10-page file at four-up gives three sheets, with two empty slots on the last one." },
      { q: "Can I make a folded booklet instead?", a: "Pages per Sheet keeps pages in reading order, which is right for handouts. For a booklet you fold and staple, the pages must be reordered, so use [PDF Booklet Maker](/tools/pdf-booklet)." },
    ],
    entities: ["N-up printing", "Handouts", "A4", "US Letter", "Duplex printing", "PDF"],
    keywords: ["multiple pages per sheet pdf", "n-up pdf", "print 4 pages per sheet", "2 pages per sheet pdf", "pdf handouts", "save paper printing pdf"],
    metaTitle: "Print Multiple PDF Pages per Sheet (N-up) Free",
    metaDescription: "Put 2, 4, 6, 8, 9 or 16 PDF pages on one sheet to save paper. Choose sheet size, margins and gaps. Sharp output, runs in your browser, no upload.",
  },
  {
    slug: "pdf-booklet",
    answer:
      "PDF Booklet Maker reorders your pages two to a landscape sheet so that, printed double-sided and folded, they read in order like a small book. Blank pages are added to reach a multiple of four. It runs in your browser and nothing is uploaded.",
    whatHeading: "How does booklet imposition work?",
    what: [
      {
        term: "Saddle-stitch imposition",
        definition:
          "A folded booklet is a stack of sheets folded down the middle and stapled on the fold. Each sheet carries four pages, two on each side, so the pages cannot be printed in plain order. For an 8-page booklet the first sheet holds pages 8 and 1 on the front and 2 and 7 on the back; the second sheet holds 6 and 3, then 4 and 5. Working this out by hand is fiddly, which is what the tool does for you.",
      },
      {
        term: "Why a multiple of four",
        definition:
          "Every sheet adds four pages, so a booklet always has 4, 8, 12, 16 or more pages. If your file has 10 pages, two blank pages are added at the end to make 12. Put deliberate blank pages elsewhere first with [Insert Blank Pages](/tools/insert-blank-pages) if you want the back cover blank instead.",
      },
    ],
    whyHeading: "Why make a booklet from a PDF?",
    why: [
      { h: "Print it at home", x: "Programmes, zines, order-of-service sheets and small manuals print on an ordinary duplex printer and look finished after one fold and two staples." },
      { h: "No layout software", x: "The page shuffling that print shops do in imposition software happens in one click, and the tool tells you how many blanks it added." },
      { h: "Your pages stay sharp", x: "Pages are placed as scaled vector copies, not screenshots, so small type in a programme prints cleanly." },
    ],
    howHeading: "How to make a printable booklet from a PDF",
    how: [
      { h: "Open PDF Booklet Maker and add your PDF.", x: "Use the file in reading order, cover first. It never leaves your browser." },
      { h: "Pick the Sheet size and Outer margin.", x: "Each page is shrunk to half the sheet: A4 pages on an A4 sheet come out A5 size. Choose A3 if you want the finished booklet to be A4. Tick Fold line to print a faint dashed guide down the middle." },
      { h: "Click Make the booklet and download it.", x: "The note tells you how many sheet sides were made and how many blank pages were added at the end." },
      { h: "Print double-sided, flipping on the short edge.", x: "This setting matters: flipping on the long edge prints every back side upside down. Then fold the whole stack in half and staple on the fold." },
    ],
    faqs: [
      { q: "My back pages came out upside down. Why?", a: "The printer flipped on the long edge. Booklet sheets are landscape, so choose the short-edge flip (sometimes called flip on short edge or tablet binding) in the print dialog and print again." },
      { q: "How many pages can one booklet have?", a: "The tool nests every sheet into one folded stack. That works well up to about 40 or 60 pages on ordinary paper. Thicker stacks get hard to fold and the inner pages push outward, so split a long document with [Split PDF](/tools/split-pdf) and make two booklets." },
      { q: "Does it adjust for paper thickness (creep)?", a: "No. Pages are centred in each half with the outer margin you set. For thin booklets the difference is invisible; for very thick ones, a slightly larger margin keeps text clear of the trimmed edge." },
      { q: "Can I just print two pages per sheet in normal order?", a: "Yes, but that is a different job. For handouts in reading order, use [Pages per Sheet](/tools/n-up-pdf) instead." },
    ],
    entities: ["Booklet printing", "Saddle stitch", "Imposition", "Zine", "Duplex printing", "A5"],
    keywords: ["pdf booklet maker", "print pdf as booklet", "booklet imposition", "make a booklet from pdf", "saddle stitch booklet", "zine maker pdf"],
    metaTitle: "PDF Booklet Maker: Print, Fold and Staple Free",
    metaDescription: "Turn a PDF into a fold-and-staple booklet. Pages are reordered two per sheet and padded to a multiple of four. Free, in your browser, no upload.",
  },
  {
    slug: "resize-pdf",
    answer:
      "Resize PDF Pages changes every page to A4, Letter, A3, A5, Legal, Tabloid or a custom size in millimetres. Content is scaled to fit and keeps its proportions, and because nothing is turned into a picture the text stays sharp. It runs in your browser with no upload.",
    whatHeading: "What does resizing a PDF page do?",
    what: [
      {
        term: "Page size versus content",
        definition:
          "A PDF page has a size, such as A4 (210 by 297 mm) or US Letter (8.5 by 11 inches), and the content drawn on it. Resizing makes new pages of the size you pick and places the old content on them. With **Scale to fit, keep proportions** the content grows or shrinks until it fits; where the shapes differ, as with Letter and A4, a thin white band is left on two sides rather than stretching anything.",
      },
      {
        term: "Keep its size, centre it",
        definition:
          "The other Content option leaves the content at its real size and centres it on the new page. Use it to put an A5 flyer in the middle of an A4 page. If the new page is smaller than the content, the edges that do not fit are cut off.",
      },
    ],
    whyHeading: "Why change the page size of a PDF?",
    why: [
      { h: "Letter to A4 and back", x: "Documents crossing between North America and the rest of the world print with clipped edges or odd margins. Converting the page size first fixes that for good." },
      { h: "Meet a submission rule", x: "Courts, journals and print shops often demand one page size for every page. Mixed-size scans become uniform in one pass." },
      { h: "Nothing gets blurry", x: "The pages are scaled as vector drawings, not printed to images, so text and line art stay crisp and selectable." },
    ],
    howHeading: "How to resize PDF pages",
    how: [
      { h: "Open Resize PDF Pages and add your file.", x: "The work happens in your browser; nothing is uploaded." },
      { h: "Choose the New page size.", x: "Pick a standard size, or Custom size and type the Width and Height in millimetres (20 to 5000 mm)." },
      { h: "Set Direction and Content.", x: "Match each page keeps landscape pages landscape and portrait pages portrait; you can also force Always portrait or Always landscape. Then choose Scale to fit, keep proportions or Keep its size, centre it." },
      { h: "Click Resize and download.", x: "Print at actual size. If you want extra white space for binding afterwards, use [Add Margins to PDF](/tools/add-margins-pdf)." },
    ],
    faqs: [
      { q: "Will my text be stretched?", a: "No. Proportions are always kept. When the old and new page shapes differ, the content is scaled to fit the tighter side and centred, so you get a little white space instead of distortion." },
      { q: "Is the text still selectable after resizing?", a: "Yes. Pages are placed as vector copies of the originals, so text can still be selected and searched." },
      { q: "Can I resize only some pages?", a: "This tool resizes every page in the file. To change a few, split them out with [Extract Pages](/tools/extract-pages), resize them, and put the file back together with [Merge PDF](/tools/merge-pdf)." },
      { q: "How is this different from cropping?", a: "Cropping hides part of a page without scaling anything. Resizing changes the paper size and scales the content to match. To trim white edges, use [Crop PDF](/tools/crop-pdf)." },
    ],
    entities: ["A4", "US Letter", "ISO 216", "Legal paper size", "Tabloid", "PDF"],
    keywords: ["resize pdf", "change pdf page size", "letter to a4 pdf", "a4 to letter pdf", "scale pdf pages", "pdf page size converter"],
    metaTitle: "Resize PDF Pages: Letter to A4, A3, Custom Size",
    metaDescription: "Change every PDF page to A4, Letter, A3, A5, Legal or a custom size. Content scales to fit and stays sharp. Free, runs in your browser, no upload.",
  },
  {
    slug: "add-margins-pdf",
    answer:
      "Add Margins to PDF puts extra white space around every page, with a wider left edge by default for hole punching or binding. Mirror it on even pages for double-sided documents. Pages grow to make room, so nothing is shrunk or cut. It runs in your browser.",
    whatHeading: "What is a binding margin?",
    what: [
      {
        term: "Binding margin or gutter",
        definition:
          "The edge of a page that is punched, stapled or bound is lost to the binding. A binding margin, also called a gutter, adds white space on that side so no text disappears into the spine or under a hole. The default here is 10 mm on top, right and bottom and 20 mm on the left.",
      },
      {
        term: "Mirrored margins",
        definition:
          "In a double-sided document the bound edge is on the left of odd pages and on the right of even pages. **Mirror on even pages (for binding)** swaps the left and right margins on every even page so the wide margin is always on the spine side.",
      },
    ],
    whyHeading: "Why add margins to a PDF?",
    why: [
      { h: "Punch holes without losing words", x: "Documents laid out edge to edge lose letters under a hole punch or ring binder. A 20 mm left margin clears a standard punch." },
      { h: "Room for notes and stamps", x: "Reviewers, markers and examiners need white space to write in, and offices need a clear corner for a received stamp." },
      { h: "Nothing is scaled down", x: "The page grows rather than the content shrinking, so text keeps its exact size and stays sharp and selectable." },
    ],
    howHeading: "How to add margins to a PDF",
    how: [
      { h: "Open Add Margins to PDF and add your file.", x: "Everything happens in your browser; the file is not uploaded." },
      { h: "Set Top, Right, Bottom and Left in millimetres.", x: "Each can be 0 to 200 mm. Make the left one wider for the binding edge." },
      { h: "Tick Mirror on even pages for double-sided printing.", x: "Leave it off for single-sided documents that are punched on the left only." },
      { h: "Click Add the margins and download.", x: "The pages are now larger than before. If they must be A4 or Letter again, run the result through [Resize PDF Pages](/tools/resize-pdf), which scales them back to fit." },
    ],
    faqs: [
      { q: "Why is my page bigger than A4 now?", a: "Because the margin is added outside the existing content. A4 with 20 mm on the left and 10 mm on the right becomes 240 mm wide. To get back to A4 with the margin kept, resize the result with [Resize PDF Pages](/tools/resize-pdf)." },
      { q: "Can I remove margins instead?", a: "Not with this tool. To trim white edges, use [Crop PDF](/tools/crop-pdf)." },
      { q: "Does it work on rotated or landscape pages?", a: "Yes. Margins are applied to the page as you see it, so top means the top of the page as it is displayed." },
    ],
    entities: ["Binding margin", "Gutter", "Hole punch", "Duplex printing", "PDF"],
    keywords: ["add margin to pdf", "pdf binding margin", "add white space to pdf", "pdf gutter", "increase pdf margins", "pdf margin for hole punch"],
    metaTitle: "Add Margins to PDF: Binding and Hole-Punch Space",
    metaDescription: "Add white space around PDF pages, with a wider binding edge and mirrored margins for double-sided printing. Free, in your browser, no upload needed.",
  },
  {
    slug: "insert-blank-pages",
    answer:
      "Insert Blank Pages adds empty pages after every page, after the pages you list, at the start or at the end, or adds one only when the page count is odd. Each blank matches the size of the page next to it. It runs in your browser with no upload.",
    whatHeading: "When do you need blank pages in a PDF?",
    what: [
      {
        term: "Blank pages for double-sided printing",
        definition:
          "When a PDF is printed double-sided, page 2 lands on the back of page 1. A chapter that should start on a fresh sheet, or a document that will be followed by another in the same print job, needs a blank page in the right place. **At the end if the count is odd** adds exactly one blank page only when it is needed, so the next document starts on a new sheet.",
      },
      {
        term: "Blank pages after every page",
        definition:
          "Putting a blank after every page makes a single-sided document print with empty backs on a duplex printer, or gives a facing page for handwritten notes. You can add up to 10 blank pages each time.",
      },
    ],
    whyHeading: "Why insert blank pages?",
    why: [
      { h: "Chapters start on the right", x: "Books and reports often open each section on a right-hand page. One blank in the right place fixes the whole run." },
      { h: "Clean batch printing", x: "Padding every file to an even count stops the first page of one document printing on the back of another." },
      { h: "Room to write", x: "A blank after each slide or worksheet gives students and reviewers a page for notes." },
      { h: "Sizes match", x: "Each blank copies the size and direction of its neighbour, so a landscape section stays landscape." },
    ],
    howHeading: "How to insert blank pages into a PDF",
    how: [
      { h: "Open Insert Blank Pages and add your PDF.", x: "The file is read in your browser and never uploaded." },
      { h: "Choose Where.", x: "After every page, After the pages I list, At the start, At the end, or At the end if the count is odd. For the listed option, type page numbers such as 1, 4." },
      { h: "Set Blank pages each time.", x: "From 1 to 10. It does not apply to the odd-count option, which adds one page at most." },
      { h: "Click Insert blank pages and download.", x: "The note tells you how many pages were added and the new total. To remove blanks later, use [Remove Blank Pages](/tools/remove-blank-pages)." },
    ],
    faqs: [
      { q: "Can I insert a page that is not blank?", a: "This tool only adds empty pages. To bring in pages from another PDF, combine the files with [Merge PDF](/tools/merge-pdf) and arrange them in [Organize Pages](/tools/organize-pdf)." },
      { q: "What does After the pages I list mean for page numbers?", a: "Page numbers refer to the original file. Typing 1, 4 adds blanks after original pages 1 and 4, even though the second blank ends up further down once the first is in." },
      { q: "Why was nothing added?", a: "With At the end if the count is odd, a file that already has an even number of pages needs nothing, and the tool says so." },
    ],
    entities: ["Duplex printing", "Recto and verso", "Page count", "PDF"],
    keywords: ["insert blank page in pdf", "add blank page to pdf", "add empty page pdf", "pdf blank page every other page", "make pdf even pages", "duplex blank page"],
    metaTitle: "Insert Blank Pages into a PDF Online Free",
    metaDescription: "Add blank pages to a PDF after every page, after chosen pages, at the start or end, or pad to an even count for duplex. Free, private, no upload.",
  },
  {
    slug: "grayscale-pdf",
    answer:
      "Grayscale PDF turns every page of a colour PDF into shades of grey, to save colour ink or meet a black and white requirement. Pages are redrawn as grey pictures, so the text is no longer selectable. It runs in your browser and nothing is uploaded.",
    whatHeading: "What does converting a PDF to grayscale do?",
    what: [
      {
        term: "Grayscale",
        definition:
          "Grayscale replaces each colour with a grey of the same lightness, so a red heading becomes mid grey and a pale yellow highlight becomes very light grey. Contrast between light and dark areas is kept, which is what makes the page readable in black and white.",
      },
      {
        term: "Pages become pictures",
        definition:
          "This tool draws each page, converts the drawing to grey and saves it as an image in a new PDF. That is reliable for any file, but it means **text can no longer be selected or searched**, links stop working and form fields become flat. Run [OCR PDF](/tools/ocr-pdf) on the result if you need searchable text again.",
      },
    ],
    whyHeading: "Why make a PDF black and white?",
    why: [
      { h: "Stop wasting colour ink", x: "Many printers draw on colour cartridges even for dark text in colour documents. A grey file prints from black only on most printers." },
      { h: "Meet a filing rule", x: "Some courts, exam boards and print shops ask for black and white documents. This gives them exactly that." },
      { h: "See how it prints", x: "Check a chart or slide in grey before sending it to a mono printer, so two colours that look different do not merge into the same grey." },
    ],
    howHeading: "How to convert a PDF to grayscale",
    how: [
      { h: "Open Grayscale PDF and add your file.", x: "Each page is drawn on your own computer; nothing is uploaded." },
      { h: "Choose Quality.", x: "Standard gives a smaller file, High is the default and suits most printing, and Print gives the sharpest result with the largest file." },
      { h: "Click Make it black and white.", x: "The pages are processed one by one, then the new PDF downloads." },
      { h: "Print or shrink it.", x: "If the file is larger than you need, try [Compress PDF](/tools/compress-pdf). If you need the text searchable, run [OCR PDF](/tools/ocr-pdf)." },
    ],
    faqs: [
      { q: "Why can I not select the text any more?", a: "Each page is redrawn as a grey picture, which is what lets the tool handle any PDF reliably. The words are still there to the eye but not as text. [OCR PDF](/tools/ocr-pdf) can add a searchable text layer back." },
      { q: "Will the file be bigger or smaller?", a: "It depends. A text-only document usually grows, because text becomes images. A file full of colour photographs may shrink. Standard quality keeps the file smallest." },
      { q: "Do I need this to print in black and white?", a: "Not always: most print dialogs have a grayscale option. This tool is for when you need a black and white file to send to someone else, or your printer still uses colour ink for grey." },
    ],
    entities: ["Grayscale", "Monochrome printing", "Colour ink", "Rasterisation", "PDF"],
    keywords: ["convert pdf to grayscale", "black and white pdf", "pdf to black and white", "remove colour from pdf", "grayscale pdf online", "monochrome pdf"],
    metaTitle: "Grayscale PDF: Convert a PDF to Black and White",
    metaDescription: "Convert a colour PDF to grayscale to save ink or meet a black and white rule. Three quality levels. Free, runs in your browser, nothing is uploaded.",
  },
  {
    slug: "pdf-page-counter",
    answer:
      "PDF Page Counter counts the pages in any number of PDFs at once and adds them up, with the sheets needed for double-sided printing and each file size. Download the list as a CSV for a quote or invoice. It runs in your browser with no upload.",
    whatHeading: "What does the page counter report?",
    what: [
      {
        term: "Pages and sheets",
        definition:
          "Pages is the number of pages in each PDF. **Sheets, double-sided** is half that, rounded up, for each file, because each document starts on a fresh sheet. A 7-page file needs 4 sheets printed both sides, and the total adds those per-file figures together.",
      },
      {
        term: "CSV export",
        definition:
          "The table can be saved as page-count.csv, which opens in Excel, Numbers or Google Sheets. That makes it easy to price a print run, bill per page or log a document set.",
      },
    ],
    whyHeading: "Why count pages across many PDFs?",
    why: [
      { h: "Quote a print job", x: "Print shops and copy centres price by page and by sheet. Drop a customer's whole folder in and get the totals in seconds." },
      { h: "Bill per page", x: "Translators, transcription services and document reviewers often charge per page. A CSV gives you a record to attach to the invoice." },
      { h: "Check a submission", x: "Portals and courts set page limits. See at a glance which files go over before you upload them anywhere." },
      { h: "Private", x: "Files are read inside the tab. Client documents never leave your computer to be counted." },
    ],
    howHeading: "How to count pages in multiple PDFs",
    how: [
      { h: "Open PDF Page Counter and drop your PDFs.", x: "Select as many as you like from a folder. They are read locally and not uploaded." },
      { h: "Click Count the pages.", x: "Each file gets a row with its pages, double-sided sheets and size, and a Total row is added at the bottom." },
      { h: "Download the CSV.", x: "Open it in a spreadsheet to add prices or notes." },
    ],
    faqs: [
      { q: "What if a file cannot be read?", a: "It is listed with could not read instead of a number, and the others are still counted. A damaged file may open after [Repair PDF](/tools/repair-pdf)." },
      { q: "Does it count password-protected PDFs?", a: "Usually yes. The page count is stored outside the encrypted content, so most protected files can be counted without the password." },
      { q: "How do I count words instead?", a: "Use [PDF Word Counter](/tools/pdf-word-counter), which also counts characters and sentences and estimates reading time." },
    ],
    entities: ["Page count", "Print quote", "CSV", "Duplex printing", "PDF"],
    keywords: ["pdf page counter", "count pages in multiple pdfs", "how many pages in pdf", "batch pdf page count", "pdf page count tool", "count pdf pages online"],
    metaTitle: "PDF Page Counter: Count Pages in Many PDFs at Once",
    metaDescription: "Count the pages in many PDFs at once, with totals, double-sided sheet counts and a CSV export for quotes and invoices. Free and private, no upload.",
  },
  {
    slug: "reverse-pdf",
    answer:
      "Reverse PDF flips the page order of a PDF so the last page comes first and the first page comes last. Pages are copied whole, so nothing changes in quality. It is the quick fix for a stack scanned back to front, and it runs in your browser.",
    whatHeading: "When is a PDF in reverse order?",
    what: [
      {
        term: "Reversed scans",
        definition:
          "Many sheet feeders read the bottom sheet first, and a stack loaded face up comes out last page first. Some printers also deliver pages face up, so the order is reversed in the tray. Reversing the PDF puts the pages back in reading order in one step, instead of dragging each one by hand.",
      },
    ],
    whyHeading: "Why reverse the page order?",
    why: [
      { h: "Fix a scan in one click", x: "A 60-page scan in the wrong order takes seconds to fix here and minutes to drag back into place by hand." },
      { h: "Print face up in order", x: "Printers that stack pages face up deliver them reversed. Reverse the file first and the stack comes out ready to staple." },
      { h: "No change to the pages", x: "Pages are copied exactly as they are, with their text, images and size. Only the order changes." },
    ],
    howHeading: "How to reverse the pages of a PDF",
    how: [
      { h: "Open Reverse PDF and add your file.", x: "The file stays in your browser; nothing is uploaded." },
      { h: "Click Reverse the pages.", x: "There are no settings: every page is moved, last to first." },
      { h: "Download the reversed PDF.", x: "For any other order, use [Organize Pages](/tools/organize-pdf), where you can drag pages one by one." },
    ],
    faqs: [
      { q: "Can I reverse only part of the document?", a: "This tool reverses every page. To reverse a section, take it out with [Extract Pages](/tools/extract-pages), reverse it, and rejoin the parts with [Merge PDF](/tools/merge-pdf)." },
      { q: "I scanned the backs of double-sided pages in reverse. What should I use?", a: "Use [Interleave PDF](/tools/interleave-pdf). It merges the fronts and backs and can read the backs file in reverse while it does so." },
      { q: "Does reversing keep bookmarks and links?", a: "Pages, text and images are kept. Bookmarks belong to the whole document rather than a page, so they are not carried into the new file." },
    ],
    entities: ["Page order", "Document scanner", "Automatic document feeder", "PDF"],
    keywords: ["reverse pdf", "reverse page order pdf", "flip pdf page order", "pdf pages backwards", "reverse scanned pdf", "invert pdf page order"],
    metaTitle: "Reverse PDF Page Order Online Free | No Upload",
    metaDescription: "Reverse the page order of a PDF so the last page comes first. Fixes scans made back to front. Free, runs in your browser and nothing is uploaded.",
  },
  {
    slug: "odd-even-pages",
    answer:
      "Odd and Even Pages pulls the odd pages (1, 3, 5) or the even pages (2, 4, 6) out of a PDF, or both as two separate files. Pages are copied whole with no loss in quality. It runs in your browser and nothing is uploaded.",
    whatHeading: "What are odd and even pages used for?",
    what: [
      {
        term: "Manual double-sided printing",
        definition:
          "A printer without automatic duplex can still print both sides: print the odd pages, put the stack back in the tray, then print the even pages on the backs. Splitting the file into odd and even halves makes that easy on any printer and any print dialog.",
      },
      {
        term: "Fronts and backs of scans",
        definition:
          "A double-sided document scanned as one file alternates fronts (odd pages) and backs (even pages). Taking only the odd pages drops the backs, which is handy when they are all blank or all say the same thing.",
      },
    ],
    whyHeading: "Why split odd and even pages?",
    why: [
      { h: "Duplex on a simplex printer", x: "Print odd pages, flip the stack, print even pages. Two files make it impossible to mix the steps up." },
      { h: "Drop the backs of a scan", x: "Keep only the fronts when the reverse sides are blank or repeat the same terms and conditions." },
      { h: "Exact copies", x: "Pages are copied, not redrawn, so text stays selectable and pictures keep their quality." },
    ],
    howHeading: "How to extract odd or even pages from a PDF",
    how: [
      { h: "Open Odd and Even Pages and add your PDF.", x: "The file is processed in your browser and never uploaded." },
      { h: "Choose Keep.", x: "Odd pages, Even pages, or Both, as two files." },
      { h: "Click Extract the pages and download.", x: "You get one or two new PDFs, named with odd or even. To combine fronts and backs again later, use [Interleave PDF](/tools/interleave-pdf)." },
    ],
    faqs: [
      { q: "My even pages printed in the wrong order on the backs. Why?", a: "Some printers stack face up, so the odd pages come out last page first. Reverse the even file with [Reverse PDF](/tools/reverse-pdf) before printing it, or reload the paper the other way. A one-sheet test saves a ream." },
      { q: "What happens with a one-page PDF?", a: "It has no even pages. Choosing Even pages gives a message saying so; Odd pages returns the single page." },
      { q: "Can I pick any pages, not only odd or even?", a: "Yes, with [Extract Pages](/tools/extract-pages), where you type the pages or ranges you want." },
    ],
    entities: ["Manual duplex", "Odd and even pages", "Recto and verso", "PDF"],
    keywords: ["extract odd pages pdf", "extract even pages pdf", "split odd and even pages", "manual duplex printing pdf", "pdf odd pages only", "separate odd even pages"],
    metaTitle: "Extract Odd or Even Pages from a PDF Free",
    metaDescription: "Pull the odd pages, the even pages or both out of a PDF as separate files. Ideal for manual double-sided printing. Free, private, no upload.",
  },
  {
    slug: "interleave-pdf",
    answer:
      "Interleave PDF merges two PDFs page by page, one from each in turn, so a scan of front sides and a scan of back sides become one document in the right order. It can read the backs in reverse. It takes exactly two files and runs in your browser.",
    whatHeading: "What does interleaving PDFs mean?",
    what: [
      {
        term: "Interleaving",
        definition:
          "Interleaving takes page 1 of the first file, then page 1 of the second, then page 2 of the first, and so on. It is how you rebuild a double-sided document from a scanner that only scans one side: scan all the fronts, turn the stack over, scan all the backs, then interleave the two files.",
      },
      {
        term: "Backs in reverse order",
        definition:
          "When you turn the whole stack over to scan the backs, the scanner meets the last sheet first, so the backs file runs last page first. **The second file is in reverse order** is ticked by default for exactly this case; untick it if you put the backs back in their original order before scanning.",
      },
    ],
    whyHeading: "Why interleave two PDFs?",
    why: [
      { h: "Double-sided scans on a single-sided scanner", x: "Home and office feeders that scan one side can still produce a correct double-sided PDF in two passes." },
      { h: "No dragging pages", x: "A 30-sheet contract has 60 pages. Rebuilding that order by hand is slow and easy to get wrong; this does it in one step." },
      { h: "Quality kept", x: "Pages are copied exactly, so scans keep their resolution and any text layer stays searchable." },
    ],
    howHeading: "How to interleave front and back scans",
    how: [
      { h: "Open Interleave PDF and drop exactly two files.", x: "Add the fronts PDF first, then the backs PDF. Both are read in your browser." },
      { h: "Check The second file is in reverse order.", x: "Leave it ticked if you scanned the backs by flipping the whole stack. Untick it if the backs file already starts with the back of page 1." },
      { h: "Click Interleave the pages and download.", x: "Open the result and check the first few pages. If the order is off, run it again with the tick box changed." },
    ],
    faqs: [
      { q: "What if the two files have different page counts?", a: "The pages are paired as far as they go and the extra pages from the longer file are added at the end. The tool tells you when this happens, which usually means a sheet was skipped by the feeder." },
      { q: "Can I interleave three or more files?", a: "No, Interleave PDF takes exactly two. To join files one after another rather than alternating, use [Merge PDF](/tools/merge-pdf)." },
      { q: "Some backs are blank. Can I remove them?", a: "Yes. Run the interleaved file through [Remove Blank Pages](/tools/remove-blank-pages) to drop the empty backs." },
    ],
    entities: ["Duplex scanning", "Automatic document feeder", "Collation", "PDF"],
    keywords: ["interleave pdf", "merge front and back scans", "combine odd and even pages pdf", "alternate merge pdf", "collate double sided scan", "duplex scan merge"],
    metaTitle: "Interleave PDF: Merge Front and Back Scans",
    metaDescription: "Combine a PDF of front sides with a PDF of back sides, page by page, into one correctly ordered document. Free, runs in your browser, no upload.",
  },
  {
    slug: "remove-blank-pages",
    answer:
      "Remove Blank Pages finds the empty pages in a PDF, such as the blank backs of a double-sided scan, and deletes them in one go. It measures how much of each page has ink, with three sensitivity settings, and lists the pages it removed. It runs in your browser.",
    whatHeading: "How does it decide a page is blank?",
    what: [
      {
        term: "Ink coverage",
        definition:
          "Each page is drawn at small size and the tool measures what share of it is darker than near-white. A page counts as blank when that share is below the level you choose: **0.05%** for only truly empty pages, **0.2%** (the default) to allow a few specks of dust, or **1%** for scans with smudges, shadows or a lone page number.",
      },
      {
        term: "What it will not remove",
        definition:
          "If no page is under the limit, nothing is changed and you are told to try a more tolerant setting. If every page looks blank, nothing is removed either, so a very pale document cannot be wiped by mistake.",
      },
    ],
    whyHeading: "Why remove blank pages automatically?",
    why: [
      { h: "Clean up duplex scans", x: "Scanning a mixed stack double-sided leaves a blank back after every single-sided sheet. Removing them by hand means scrolling through every page." },
      { h: "Smaller, tidier files", x: "Fewer pages means a smaller file to email and less scrolling for whoever reads it." },
      { h: "You see what was removed", x: "The tool lists the page numbers it took out, so you can check them against the original." },
    ],
    howHeading: "How to remove blank pages from a PDF",
    how: [
      { h: "Open Remove Blank Pages and add your PDF.", x: "Pages are checked on your own computer; nothing is uploaded." },
      { h: "Choose the sensitivity.", x: "Start with 0.2%. Use 1% for scanned paper with grey shadows or a printed page number, and 0.05% when only perfectly white pages should go." },
      { h: "Click Find and remove blank pages.", x: "The note lists the pages removed. Compare with the original before deleting it, especially at the 1% setting." },
    ],
    faqs: [
      { q: "It kept a page that looks blank to me. Why?", a: "Scanned blank pages often carry grey edges, show-through from the other side or a faint page number. Choose the 1% setting and run it again." },
      { q: "Could it remove a page with very little on it?", a: "At the 1% setting, a page with only a short line or a signature could count as blank. Check the listed page numbers; for full control delete pages by hand in [Delete Pages](/tools/delete-pages)." },
      { q: "Does it change the pages it keeps?", a: "No. The remaining pages are left exactly as they were, with their text and images untouched." },
    ],
    entities: ["Duplex scanning", "Blank page detection", "Document scanner", "PDF"],
    keywords: ["remove blank pages from pdf", "delete blank pages pdf", "remove empty pages pdf", "scanner blank pages", "pdf blank page remover", "remove white pages pdf"],
    metaTitle: "Remove Blank Pages from PDF Automatically Free",
    metaDescription: "Find and delete blank pages in a PDF, such as empty backs of duplex scans, with three sensitivity levels. Free, runs in your browser, no upload.",
  },
  {
    slug: "pdf-header-footer",
    answer:
      "Header and Footer adds a line of text to the top and bottom of every page of a PDF, with the page number, total pages, date or file name filled in for you. Choose the position, size and colour, and skip the first page if you like. It runs in your browser.",
    whatHeading: "What can a header or footer contain?",
    what: [
      {
        term: "Fill-in codes",
        definition:
          "Type plain text and add any of four codes: **{page}** for the page number, **{total}** for the page count, **{date}** for today's date and **{file}** for the file name without .pdf. The footer starts as Page {page} of {total}, which prints Page 3 of 12 on the third page of a 12-page file.",
      },
      {
        term: "Running header",
        definition:
          "A running header repeats the same text, such as a report title, client name or Confidential, at the top of every page. It tells a reader which document a loose page belongs to, which matters once pages are printed and shuffled.",
      },
    ],
    whyHeading: "Why add a header and footer to a PDF?",
    why: [
      { h: "Page X of Y", x: "Readers and reviewers can tell at once if a page is missing, and refer to a page precisely in comments." },
      { h: "Label every page", x: "Put the project name, a draft label or a confidentiality line on each page without opening the original file." },
      { h: "Text stays as text", x: "The header is real text added on top of each page. The original content is not redrawn, so it keeps its quality." },
    ],
    howHeading: "How to add a header and footer to a PDF",
    how: [
      { h: "Open Header and Footer and add your PDF.", x: "Nothing is uploaded; the text is added in your browser." },
      { h: "Type the Header text and Footer text.", x: "Use {page}, {total}, {date} and {file} where you want them. Leave either box empty to skip it." },
      { h: "Choose positions, Text size and Colour.", x: "Headers go top left, centre or right and footers bottom left, centre or right. Text size runs from 6 to 24 pt." },
      { h: "Pick the pages and click Add header and footer.", x: "Tick Leave the first page clean for a cover page, or type pages such as 2-10 in Pages. Then download the result." },
    ],
    faqs: [
      { q: "If I skip the cover, does numbering start at 1 on page 2?", a: "No. {page} is the page's position in the file, so the second page shows 2. That matches what PDF readers show in their page box." },
      { q: "Can I use any language or symbol?", a: "The text uses a built-in Helvetica font that covers Western European letters. Other scripts and emoji are replaced with a question mark." },
      { q: "I only need page numbers. Is there a simpler tool?", a: "Yes: [Page Numbers](/tools/page-numbers) does just that. For legal numbering that continues across files, use [Bates Numbering](/tools/bates-numbering)." },
    ],
    entities: ["Header", "Footer", "Page numbering", "Running head", "PDF"],
    keywords: ["add header and footer to pdf", "pdf header", "pdf footer", "page x of y pdf", "add date to pdf pages", "running header pdf"],
    metaTitle: "Add Header and Footer to PDF: Page X of Y, Date",
    metaDescription: "Add a header and footer to every PDF page with page number, total pages, date or file name filled in. Free, runs in your browser, nothing uploaded.",
  },
  {
    slug: "bates-numbering",
    answer:
      "Bates Numbering stamps a unique sequential number such as ABC000001 on every page of one or many PDFs, continuing from file to file. Set the prefix, first number, digits, suffix, position and size. It runs in your browser, so confidential case files are never uploaded.",
    whatHeading: "What is Bates numbering?",
    what: [
      {
        term: "Bates number",
        definition:
          "A Bates number is an identifier stamped on every page of a document set so each page can be cited exactly. It is usually a prefix naming the party or matter, then a number padded with zeros: SMITH000001, SMITH000002 and so on. The name comes from the Bates automatic numbering stamp used in law offices before documents went digital.",
      },
      {
        term: "Who uses it",
        definition:
          "Law firms and in-house legal teams number documents produced in discovery so both sides, and the court, can refer to page SMITH004217 without ambiguity. Paralegals, litigation support staff, insurers, auditors and anyone handing over a large evidence set use it for the same reason: a page can be found and its place proven.",
      },
    ],
    whyHeading: "Why add Bates numbers in the browser?",
    why: [
      { h: "Continuous across files", x: "Drop the files in production order. If the first ends at ABC000120, the second starts at ABC000121, and each file's range is shown when it finishes." },
      { h: "Privileged material stays put", x: "Case documents are numbered on your own computer. Nothing is sent to a server, so there is no third party to account for." },
      { h: "Matches common conventions", x: "Prefix, zero padding up to 12 digits and an optional suffix cover the formats most production protocols ask for." },
    ],
    howHeading: "How to add Bates numbers to PDFs",
    how: [
      { h: "Open Bates Numbering and drop the PDFs in order.", x: "The numbering follows the order of the list, so add the files in the order they will be produced." },
      { h: "Set Prefix, First number and Digits.", x: "For example prefix SMITH, first number 1 and 6 digits gives SMITH000001. To continue an earlier production, set First number to the next unused number." },
      { h: "Add a Suffix and choose Position and Text size.", x: "A suffix such as -CONF can mark a confidentiality tier. Bottom right is the usual place; six corner and edge positions are available." },
      { h: "Click Add Bates numbers and download.", x: "Each file downloads with -bates in its name, and the note gives the first and last number on each, ready for your production log." },
    ],
    faqs: [
      { q: "Can I continue numbering from a previous batch?", a: "Yes. Set First number to the number after the last one used, for example 1501, and the count picks up there." },
      { q: "Will the stamp cover text on the page?", a: "It is printed on top of the page near the edge, in black bold type. If a page has content right at the edge, choose another corner, or add space first with [Add Margins to PDF](/tools/add-margins-pdf)." },
      { q: "Is this the same as page numbers?", a: "No. Page numbers restart in each document. Bates numbers are unique across the whole set. For ordinary page numbers use [Page Numbers](/tools/page-numbers)." },
      { q: "Can I use letters outside English in the prefix?", a: "Western European letters work. Characters outside that range are replaced with a question mark, because the stamp uses a built-in PDF font." },
    ],
    entities: ["Bates numbering", "Discovery", "Document production", "Litigation support", "Paralegal", "PDF"],
    keywords: ["bates numbering", "bates stamp pdf", "add bates numbers to pdf", "bates numbering online free", "legal document numbering", "discovery page numbering"],
    metaTitle: "Bates Numbering for PDF: Free Online Bates Stamp",
    metaDescription: "Add Bates numbers to one or many PDFs, continuing across files, with prefix, zero padding and suffix. Private: runs in your browser, no upload.",
  },
  {
    slug: "add-image-to-pdf",
    answer:
      "Add Logo to PDF places a PNG or JPG image, such as a logo, stamp or scanned signature, on the pages you choose. Set the corner or centre, width in millimetres, opacity and distance from the edge. Transparent PNGs stay transparent. It runs in your browser.",
    whatHeading: "What can you stamp on a PDF?",
    what: [
      {
        term: "Image stamp",
        definition:
          "Any PNG or JPG can be placed on top of a page. A **PNG with a transparent background** is best for logos and signatures, because only the mark itself shows. A JPG always has a solid rectangle behind it, usually white. The height follows the width you set, so the image is never stretched.",
      },
      {
        term: "Opacity",
        definition:
          "Opacity from 10 to 100% controls how see-through the image is. Full opacity suits a logo on letterhead; 20 to 30% in the centre works as a faint background mark. For a text watermark, [Add Watermark](/tools/add-watermark) is the better tool.",
      },
    ],
    whyHeading: "Why add a logo or image to a PDF?",
    why: [
      { h: "Brand documents after the fact", x: "Put your logo on a quote, report or price list that was exported without one, without going back to the source file." },
      { h: "Stamp approvals", x: "Add a company stamp or an Approved image to the pages that need it, at the same spot on every page." },
      { h: "Private", x: "Your logo, signature and document are combined inside the tab and never uploaded." },
    ],
    howHeading: "How to add a logo or image to a PDF",
    how: [
      { h: "Open Add Logo to PDF and drop the PDF and one image.", x: "Add one PDF and one PNG or JPG together. Both stay on your computer." },
      { h: "Choose Position and Width.", x: "Pick a corner, the top or bottom centre, or Centre. Width is in millimetres; 30 mm suits most logos." },
      { h: "Set Opacity and Distance from the edge.", x: "Lower the opacity for a subtle mark. The distance keeps the image clear of the trimmed edge of the paper." },
      { h: "Choose the pages and click Stamp the image.", x: "Leave Pages empty for every page or type pages such as 1 or 2-5. Download the stamped PDF." },
    ],
    faqs: [
      { q: "Is placing a signature image the same as signing?", a: "It shows a signature but does not add a digital signature that proves who signed. For drawing or typing a signature in place, try [Sign PDF](/tools/sign-pdf)." },
      { q: "Why does my logo have a white box around it?", a: "The image is a JPG, or a PNG saved without transparency. Export the logo as a PNG with a transparent background and add it again." },
      { q: "Can I put the image at an exact spot?", a: "You can choose one of seven positions and set the distance from the edge. Free placement by dragging is not available in this tool." },
    ],
    entities: ["Logo", "PNG transparency", "JPEG", "Letterhead", "PDF"],
    keywords: ["add logo to pdf", "insert image into pdf", "add image to pdf", "stamp image on pdf", "put logo on pdf pages", "add png to pdf"],
    metaTitle: "Add Logo or Image to PDF Pages Online Free",
    metaDescription: "Stamp a logo, seal or signature image on PDF pages. Pick position, width, opacity and pages. PNG transparency kept. Free, private, no upload.",
  },
  {
    slug: "text-to-pdf",
    answer:
      "Text to PDF turns plain text into a clean PDF with real, selectable text. Choose a sans serif, serif or monospaced font, the text size, the page size and margins, and number the pages if you like. Long lines wrap neatly. It runs in your browser.",
    whatHeading: "What kind of PDF does Text to PDF make?",
    what: [
      {
        term: "Selectable text with built-in fonts",
        definition:
          "The PDF uses the three fonts every PDF reader has built in: Helvetica, Times and Courier. The text can be selected, copied and searched, and the file stays very small. Those fonts cover English and Western European languages; **other characters, such as Cyrillic, Arabic, Chinese or emoji, are replaced with a question mark**. For those, use [Markdown to PDF](/tools/markdown-to-pdf).",
      },
      {
        term: "Plain text",
        definition:
          "Plain text has no bold, italics or headings, just characters and line breaks. Each line break you type is kept, blank lines stay blank, and lines too long for the page wrap at the nearest space.",
      },
    ],
    whyHeading: "Why convert text to PDF?",
    why: [
      { h: "Share notes that look the same everywhere", x: "A .txt file opens differently on every device. A PDF keeps the font, margins and page breaks." },
      { h: "Print code and logs neatly", x: "Monospaced Courier keeps columns lined up, so configuration files and logs print the way they look in an editor." },
      { h: "Small, searchable files", x: "Real text in a built-in font keeps the PDF tiny and fully searchable." },
    ],
    howHeading: "How to convert text to PDF",
    how: [
      { h: "Paste your text into Text to PDF.", x: "Type or paste anything. The text is turned into a PDF in your browser and never uploaded." },
      { h: "Choose Font, Text size and Sheet size.", x: "Sans serif (Helvetica), Serif (Times) or Monospaced (Courier), from 6 to 36 pt, on A4, Letter, A3, A5, Legal or Tabloid." },
      { h: "Set Margins and File name.", x: "Margins run from 5 to 60 mm. Number the pages is on by default and puts a small number at the foot of each page." },
      { h: "Click Make the PDF.", x: "The PDF downloads. If any characters were replaced with a question mark, a note tells you." },
    ],
    faqs: [
      { q: "Why are some of my characters question marks?", a: "The built-in PDF fonts only cover Western European characters. Anything else, including non-Latin scripts and emoji, becomes a question mark. [Markdown to PDF](/tools/markdown-to-pdf) handles any language, though its text is a picture." },
      { q: "Can I add bold text or headings?", a: "Not here: plain text has no formatting. Write in Markdown and use [Markdown to PDF](/tools/markdown-to-pdf) for headings, lists and tables." },
      { q: "Can I convert a .txt file?", a: "Open the file, copy everything and paste it into the box. The result is the same." },
    ],
    entities: ["Plain text", "TXT", "Helvetica", "Times New Roman", "Courier", "PDF"],
    keywords: ["text to pdf", "txt to pdf", "convert text to pdf", "notes to pdf", "plain text to pdf online", "paste text to pdf"],
    metaTitle: "Text to PDF: Convert Plain Text or TXT to PDF",
    metaDescription: "Turn plain text into a tidy PDF with real, selectable text. Choose font, size, page size and margins, with page numbers. Free, in your browser.",
  },
  {
    slug: "markdown-to-pdf",
    answer:
      "Markdown to PDF turns Markdown with headings, lists, tables, quotes, links and code blocks into a clean, styled PDF on A4 or Letter. Pages are drawn as they look on screen, so any language and emoji work, but the text is a picture and cannot be selected.",
    whatHeading: "What is Markdown?",
    what: [
      {
        term: "Markdown",
        definition:
          "Markdown is a plain text way to write formatted documents: # for a heading, - for a list item, **two asterisks** for bold, a backtick for code and pipes for tables. It is used for README files, notes apps, documentation and chat, and it reads well even before it is converted.",
      },
      {
        term: "How the PDF is made",
        definition:
          "The Markdown is laid out as a styled page and then drawn into the PDF as an image, the way a screenshot would be. That is why every script and emoji comes out right. The trade-off is that **text in the PDF cannot be selected or searched**, and links are not clickable. For selectable text, use [Text to PDF](/tools/text-to-pdf), or run the result through [OCR PDF](/tools/ocr-pdf).",
      },
    ],
    whyHeading: "Why convert Markdown to PDF?",
    why: [
      { h: "Share a README with anyone", x: "Not everyone has a Markdown viewer. A PDF opens on every phone and computer and prints cleanly." },
      { h: "Tables and code look right", x: "Tables get borders, code blocks get a monospaced box and headings get proper sizes, with no styling work." },
      { h: "Any language", x: "Because pages are drawn as they appear, Arabic, Hindi, Chinese, Cyrillic and emoji all come out as written." },
    ],
    howHeading: "How to convert Markdown to PDF",
    how: [
      { h: "Paste your Markdown into Markdown to PDF.", x: "Paste a README, notes or a brief. It is converted in your browser and not uploaded." },
      { h: "Choose Page size and File name.", x: "A4 or Letter. The file name is used for the download." },
      { h: "Click Make the PDF and download it.", x: "Check the result. If you need the text searchable, run it through [OCR PDF](/tools/ocr-pdf)." },
    ],
    faqs: [
      { q: "Why can I not select text in the PDF?", a: "Pages are drawn as pictures so that every language and emoji appears correctly. That means the PDF holds images of text, not text. Use [Text to PDF](/tools/text-to-pdf) when selectable text matters more." },
      { q: "Which Markdown features work?", a: "Headings, paragraphs, bold, italics, strikethrough, inline code, fenced code blocks, ordered and unordered lists, block quotes, tables, horizontal rules and links." },
      { q: "Can I convert a .md file?", a: "Open it in any text editor, copy the contents and paste them into the box." },
    ],
    entities: ["Markdown", "README", "CommonMark", "GitHub", "PDF"],
    keywords: ["markdown to pdf", "md to pdf", "convert markdown to pdf", "readme to pdf", "markdown pdf online", "markdown table to pdf"],
    metaTitle: "Markdown to PDF Converter Online Free",
    metaDescription: "Turn Markdown with headings, lists, tables and code into a clean PDF on A4 or Letter. Any language and emoji. Free, in your browser, no upload.",
  },
  {
    slug: "extract-images-from-pdf",
    answer:
      "Extract Images from PDF saves the photos and pictures stored inside a PDF as separate files at their original resolution. JPEG images are saved exactly as stored, with no quality lost, and common other formats are unpacked to PNG. It runs in your browser with no upload.",
    whatHeading: "How are images stored inside a PDF?",
    what: [
      {
        term: "Embedded images",
        definition:
          "A PDF keeps each picture as a separate object, often at a higher resolution than it is shown on the page. Photos are usually stored as **JPEG**, which this tool saves byte for byte as a .jpg, so the quality is exactly what the author put in. JPEG 2000 images are saved as .jp2.",
      },
      {
        term: "Other formats",
        definition:
          "Simple compressed colour and grey images are rebuilt and saved as PNG. Less common formats, such as CMYK, indexed colour and black and white fax-style scans, are skipped and counted in the note. If you need those, [PDF to JPG](/tools/pdf-to-jpg) saves whole pages as pictures instead.",
      },
    ],
    whyHeading: "Why extract images rather than screenshot them?",
    why: [
      { h: "Full resolution", x: "A screenshot captures only what fits on screen. Extraction gives you the image as stored, often much larger." },
      { h: "No recompression", x: "JPEG photos are copied out untouched, so there is no extra blur or blockiness." },
      { h: "All at once", x: "Every image in a brochure or catalogue comes out in one go, numbered in order, instead of one capture at a time." },
      { h: "Private", x: "The PDF is read inside your browser; nothing is uploaded." },
    ],
    howHeading: "How to extract images from a PDF",
    how: [
      { h: "Open Extract Images from PDF and add your file.", x: "It is read on your own computer." },
      { h: "Set Skip images smaller than.", x: "The default of 32 px drops tiny icons, bullets and lines. Raise it to keep only photos, or set 0 to keep everything." },
      { h: "Click Extract the images and download.", x: "Images are numbered in the order they are stored in the file, previewed, and ready to download." },
    ],
    faqs: [
      { q: "Why did it find no images in my scan?", a: "Some scanners store each page as a black and white fax-style image, a format this tool skips. The note says how many were skipped. Use [PDF to JPG](/tools/pdf-to-jpg) to save each page as a picture." },
      { q: "Why does an image look different from the page?", a: "The file holds the original picture; the page may show it cropped, scaled or with a mask. You get the full stored image, sometimes with more around the edges than you saw." },
      { q: "Can I extract vector graphics and charts?", a: "No. Charts and logos drawn as shapes are not images inside the PDF. Save the page with [PDF to JPG](/tools/pdf-to-jpg) and crop it instead." },
    ],
    entities: ["JPEG", "PNG", "JPEG 2000", "Image resolution", "PDF"],
    keywords: ["extract images from pdf", "save images from pdf", "get pictures from pdf", "pdf image extractor", "download images from pdf", "pdf to images original quality"],
    metaTitle: "Extract Images from PDF at Original Quality",
    metaDescription: "Save the photos and pictures inside a PDF as separate files at full resolution. JPEGs kept exactly as stored. Free, runs in your browser, no upload.",
  },
  {
    slug: "pdf-info",
    answer:
      "PDF Inspector shows what is inside a PDF: page count, PDF version, page sizes, fonts, number of images, form fields, whether it is encrypted, and hidden details such as title, author, the app that made it and its dates. It runs in your browser, so nothing is uploaded.",
    whatHeading: "What does the PDF Inspector show?",
    what: [
      {
        term: "Structure",
        definition:
          "File size, PDF version (such as 1.4 or 1.7), and every page size in millimetres with its standard name when it matches A4, Letter and so on. A file with mixed sizes lists each size with how many pages use it, which explains odd printing.",
      },
      {
        term: "Fonts, images and forms",
        definition:
          "The font list shows which typefaces the file uses; none at all usually means a scanned document with no text layer. The image count, number of form fields and whether there is a password or restriction are shown too.",
      },
      {
        term: "Hidden details",
        definition:
          "Title, Author, Created with, Produced by, Created and Last changed are stored inside the file and travel with it. They can reveal a name or the software used. Change them with [Edit Metadata](/tools/edit-metadata) or strip them with [Remove Metadata](/tools/remove-metadata).",
      },
    ],
    whyHeading: "Why inspect a PDF?",
    why: [
      { h: "Check before you print", x: "Confirm the page size is A4 or Letter and that every page matches before a large run." },
      { h: "Spot a scan", x: "No fonts means no text layer: the file needs [OCR PDF](/tools/ocr-pdf) before it can be searched." },
      { h: "Check what you are sending", x: "See the author name and software stored in a file before it goes to a client or the public." },
      { h: "Private", x: "Inspection happens in the tab. The file is not uploaded." },
    ],
    howHeading: "How to check what is inside a PDF",
    how: [
      { h: "Open PDF Inspector and add a PDF.", x: "The file is read in your browser." },
      { h: "Click Inspect the PDF.", x: "The page count appears at the top with a table of everything else below." },
      { h: "Act on what you find.", x: "Resize mixed pages with [Resize PDF Pages](/tools/resize-pdf), fix the hidden details with [Edit Metadata](/tools/edit-metadata), or shrink a large file with [Compress PDF](/tools/compress-pdf)." },
    ],
    faqs: [
      { q: "Can it open a password-protected PDF?", a: "It reports that the file is encrypted. Some details may be unreadable without the password; remove it with [Unlock PDF](/tools/unlock-pdf) if you know it." },
      { q: "Why does it say no fonts were found?", a: "The pages are probably pictures, as in a scan. There is no text to select or search until you run [OCR PDF](/tools/ocr-pdf)." },
      { q: "Is this the same as document properties in my PDF reader?", a: "It shows similar hidden details plus things most readers do not, such as every page size, the font list and the image count." },
    ],
    entities: ["PDF version", "Document metadata", "Embedded fonts", "Encryption", "AcroForm", "PDF"],
    keywords: ["pdf info", "check pdf properties", "pdf inspector", "what fonts are in a pdf", "pdf version checker", "view pdf metadata"],
    metaTitle: "PDF Inspector: Check Fonts, Page Size, Metadata",
    metaDescription: "See what is inside a PDF: version, page sizes, fonts, images, form fields, encryption and hidden metadata. Free, runs in your browser, no upload.",
  },
  {
    slug: "pdf-word-counter",
    answer:
      "PDF Word Counter counts the words, characters and sentences in a PDF and estimates how long it takes to read. It reads the text layer of the file, so scanned PDFs need OCR first. It runs in your browser and the document is never uploaded.",
    whatHeading: "How are words in a PDF counted?",
    what: [
      {
        term: "Text layer",
        definition:
          "A PDF made from a word processor holds its words as text, which can be counted. A scanned PDF holds pictures of pages and has no text until it is run through [OCR PDF](/tools/ocr-pdf). The counter reads every word on every page, **including headers, footers and page numbers**, so the total can be a little higher than the count in the original document.",
      },
      {
        term: "Reading time",
        definition:
          "Reading time divides the word count by 238 words a minute, a typical silent reading speed for adults.",
      },
    ],
    whyHeading: "Why count words in a PDF?",
    why: [
      { h: "Price translation and editing", x: "Translators, editors and proofreaders quote per word, and clients often send PDFs. Get the figure without converting the file." },
      { h: "Check a limit", x: "Confirm a thesis, application or article is within its word limit when you only have the PDF." },
      { h: "Private", x: "Contracts and manuscripts are counted on your computer, not uploaded." },
    ],
    howHeading: "How to count words in a PDF",
    how: [
      { h: "Open PDF Word Counter and add your PDF.", x: "The file stays in your browser." },
      { h: "Click Count the words.", x: "The word count appears large, with characters, characters without spaces, sentences and reading time below." },
      { h: "If it finds no text, run OCR.", x: "That means the PDF is a scan. Run it through [OCR PDF](/tools/ocr-pdf) and count the result." },
    ],
    faqs: [
      { q: "Why is the count different from Word?", a: "The PDF count includes headers, footers, page numbers and footnotes on every page, which word processors often leave out. Hyphenated line breaks in the PDF can also split a word into two." },
      { q: "Can it count several PDFs at once?", a: "It counts one PDF at a time. To count pages across many files, use [PDF Page Counter](/tools/pdf-page-counter)." },
      { q: "Can I count words in just part of the file?", a: "Take those pages out with [Extract Pages](/tools/extract-pages) and count the new file." },
    ],
    entities: ["Word count", "Character count", "Reading time", "OCR", "PDF"],
    keywords: ["pdf word counter", "count words in pdf", "word count pdf", "pdf character count", "how many words in a pdf", "pdf word count online"],
    metaTitle: "PDF Word Counter: Count Words in a PDF Free",
    metaDescription: "Count the words, characters and sentences in a PDF and see its reading time. Free and private: it runs in your browser and nothing is uploaded.",
  },
]
