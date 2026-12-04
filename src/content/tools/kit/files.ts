import type { ToolContent } from '../types'

export const CONTENT: ToolContent[] = [
  {
    slug: 'file-type-detector',
    answer:
      'File Type Detector identifies what a file really is by reading its first bytes, the signature every format starts with, instead of trusting the name. It recognises over 60 formats, shows the MIME type and size, and tells you whether the extension matches.',
    whatHeading: 'What are magic bytes?',
    what: [
      { term: 'File signature', definition: 'Most formats begin with a fixed pattern of bytes. A PDF starts with %PDF-, a PNG with the bytes 89 50 4E 47. Reading them reveals the real format even when a file has been renamed.' },
      { term: 'ZIP-based formats', definition: 'DOCX, XLSX, PPTX, EPUB, JAR and APK files are all ZIP archives inside. The detector reads the archive\'s list of contents to tell which one you have.' },
    ],
    why: [
      { h: 'Open files with no extension', x: 'Find out what an attachment called "download" or "file.bin" actually is.' },
      { h: 'Spot a disguised file', x: 'A program renamed to invoice.pdf shows up as a Windows program, with a clear "No" in the match column.' },
      { h: 'Never uploaded', x: 'Only the start of each file is read, in your browser. Nothing is sent anywhere.' },
    ],
    how: [
      { h: 'Drop files into File Type Detector.', x: 'Add as many as you like at once.' },
      { h: 'Press Identify the files.', x: 'Each file gets its detected type, MIME type, size, date and whether its extension fits.' },
      { h: 'Look closer if you need to.', x: 'Tick the details option to see the first 64 bytes in hex for each file.' },
    ],
    faqs: [
      { q: 'Which formats does it know?', a: 'Over 60, including PDF, JPEG, PNG, GIF, WebP, HEIC, AVIF, TIFF, PSD, MP3, WAV, FLAC, MP4, MOV, MKV, WebM, ZIP, RAR, 7z, DOCX, XLSX, EPUB, fonts, Windows, Linux and macOS programs, SQLite, and text in UTF-8 or UTF-16.' },
      { q: 'Can it say whether a file is safe?', a: 'No. It tells you what kind of file it is, which helps you spot a mismatch, but it does not scan for viruses.' },
      { q: 'Why does a plain text file show as "Unknown"?', a: 'Formats with no signature, such as some old encodings or raw data, cannot be recognised from their bytes. Text is identified when it is valid UTF-8 or starts with a byte order mark.' },
    ],
    entities: ['File signature', 'Magic number', 'MIME type', 'File extension', 'ZIP'],
    keywords: ['file type checker', 'what file type is this', 'magic bytes checker', 'mime type checker', 'identify file type'],
    metaTitle: 'File Type Detector: Identify Files by Magic Bytes',
    metaDescription: 'Find out what a file really is from its first bytes, not its name. Over 60 formats, MIME type and an extension check. Files never leave your browser.',
  },
  {
    slug: 'hex-viewer',
    answer:
      'Hex Viewer shows any file as a classic hex dump: the byte offset, sixteen bytes in hexadecimal, and the same bytes as readable characters. It shows 64 KB at a time from any starting byte, so you can inspect headers or jump into a large file.',
    whatHeading: 'How do you read a hex dump?',
    what: [
      { term: 'Offset', definition: 'The first column is the position of the line\'s first byte, counted from the start of the file in hexadecimal. 00000010 is byte 16.' },
      { term: 'Hex and ASCII', definition: 'The middle shows each byte as two hex digits, split into two groups of eight. The right column shows printable bytes as characters and everything else as a dot.' },
    ],
    why: [
      { h: 'Check a file header', x: 'See the signature bytes, version numbers and flags that decide how a file is read.' },
      { h: 'Debug binary output', x: 'Confirm exactly which bytes your program wrote, including invisible ones such as a byte order mark.' },
      { h: 'No install, no upload', x: 'Works on any computer and the file stays in your browser.' },
    ],
    how: [
      { h: 'Drop a file into Hex Viewer.', x: 'Any type and any size.' },
      { h: 'Choose where to start.', x: 'Leave Start at byte as 0 for the beginning, or enter a position to jump ahead.' },
      { h: 'Press Show the bytes.', x: 'Copy the dump or download it as a text file.' },
    ],
    faqs: [
      { q: 'Why only 64 KB?', a: 'A dump is about four times the size of the bytes it shows, so 64 KB already makes over 4,000 lines. Change the start position to move through a larger file.' },
      { q: 'Can I edit the bytes?', a: 'No. This is a viewer. It never changes your file.' },
      { q: 'Is the layout the same as hexdump -C?', a: 'Yes, it follows the same layout: offset, sixteen bytes in two groups of eight, and the characters between bars.' },
    ],
    entities: ['Hexadecimal', 'Hex dump', 'Byte', 'ASCII', 'hexdump'],
    keywords: ['hex viewer', 'hex viewer online', 'hex dump', 'view file in hex', 'binary file viewer'],
    metaTitle: 'Hex Viewer: Classic Hex Dump of Any File',
    metaDescription: 'View any file as a hex dump with offset, hex bytes and ASCII side by side, 64 KB at a time from any position. Free and runs in your browser.',
  },
  {
    slug: 'batch-rename',
    answer:
      'Batch Rename Files renames many files at once using a pattern with the old name, a counter, padded numbers and the file date, plus find and replace and case changes. Preview every new name first, then download the renamed files as one ZIP.',
    whatHeading: 'How do rename patterns work?',
    what: [
      { term: 'Tokens', definition: '{name} is the old name without its extension, {n} a counter, {n:3} the counter padded to three digits (001), {date} the file date as YYYY-MM-DD and {ext} the old extension. The extension is kept at the end automatically.' },
      { term: 'Find and replace', definition: 'Runs on the old name before the pattern is applied. Plain text by default, or a regular expression if you tick the option.' },
    ],
    why: [
      { h: 'Tidy photo names', x: 'Turn IMG_4821.JPG and friends into paris-001.jpg, paris-002.jpg in one go.' },
      { h: 'No clashes', x: 'If two files would end up with the same name, the second gets (2) added, so nothing is overwritten.' },
      { h: 'Your files stay put', x: 'The renamed copies are packed in your browser. The originals are not touched or uploaded.' },
    ],
    how: [
      { h: 'Drop the files into Batch Rename Files.', x: 'Choose whether numbering follows the order added, the old names or the file dates.' },
      { h: 'Write the pattern.', x: 'For example trip-{n:3} or {date} {name}. Add find and replace or a case change if you need them.' },
      { h: 'Preview, then rename.', x: 'Pick Only preview to check the old and new names, then switch to the ZIP and press Rename the files.' },
    ],
    faqs: [
      { q: 'Does it rename the files on my computer?', a: 'No. Browsers cannot change files on your disk. You get a ZIP holding renamed copies, which you can extract wherever you like.' },
      { q: 'Which characters are removed?', a: 'Characters Windows and macOS do not allow in names, such as / \\ : * ? " < > |, become underscores.' },
      { q: 'Where does {date} come from?', a: 'From the file\'s last modified date as your browser reports it, not from photo EXIF data.' },
    ],
    entities: ['File name', 'Regular expression', 'ZIP', 'Bulk rename', 'File extension'],
    keywords: ['batch rename files', 'bulk rename', 'rename multiple files', 'file renamer online', 'rename files with numbers'],
    metaTitle: 'Batch Rename Files Online with Patterns and Numbers',
    metaDescription: 'Rename many files at once with patterns, numbering, dates, find and replace and case changes. Preview, then download a ZIP. Runs in your browser.',
  },
  {
    slug: 'file-to-base64',
    answer:
      'File to Base64 encodes any file as Base64 text, or as a ready-made data URL, CSS url() or HTML img tag, so you can embed it directly in code, JSON or an email. Files up to 25 MB are encoded in your browser.',
    whatHeading: 'What is Base64?',
    what: [
      { term: 'Base64', definition: 'A way of writing binary data using only 64 safe characters (A to Z, a to z, 0 to 9, + and /). It makes data about a third larger but lets it travel through text-only channels.' },
      { term: 'Data URL', definition: 'Base64 with a prefix such as data:image/png;base64, that tells a browser what the data is, so it can be used anywhere a link to a file would go.' },
    ],
    why: [
      { h: 'Embed small images', x: 'Put an icon straight into CSS or HTML and save a separate request.' },
      { h: 'Send files through APIs', x: 'Many APIs accept attachments only as Base64 strings inside JSON.' },
      { h: 'Private', x: 'The file is encoded on your computer and never uploaded.' },
    ],
    how: [
      { h: 'Drop a file into File to Base64.', x: 'Any type works.' },
      { h: 'Choose the output.', x: 'Plain Base64, a data URL, a CSS url() or an HTML img tag. Plain Base64 can be wrapped at 76 characters, as email expects.' },
      { h: 'Encode and copy.', x: 'Press Encode to Base64, then copy or download the text.' },
    ],
    faqs: [
      { q: 'Why is the result bigger than the file?', a: 'Base64 uses four characters for every three bytes, so the text is about 33 percent larger.' },
      { q: 'Which MIME type goes in the data URL?', a: 'The type your browser reports for the file, or the type detected from its first bytes if the browser does not know.' },
      { q: 'How do I turn it back into a file?', a: 'Use [Base64 to File](/tools/base64-to-file).' },
    ],
    entities: ['Base64', 'Data URL', 'MIME type', 'RFC 4648', 'CSS'],
    keywords: ['file to base64', 'base64 encoder', 'image to base64', 'data uri generator', 'convert file to base64'],
    metaTitle: 'File to Base64 Encoder: Data URL, CSS and HTML',
    metaDescription: 'Encode any file as Base64, a data URL, a CSS url() or an HTML img tag, ready to paste into code. Free, private and runs in your browser.',
  },
  {
    slug: 'base64-to-file',
    answer:
      'Base64 to File decodes Base64 text or a data URL back into the original file and downloads it. The real type is detected from the decoded bytes, so the file gets the right extension even when the text gives no hint. Images are previewed.',
    whatHeading: 'What Base64 can it read?',
    what: [
      { term: 'Raw Base64', definition: 'Standard or URL-safe (with - and _), with or without = padding and line breaks. Spaces and line breaks are ignored.' },
      { term: 'Data URLs', definition: 'Text starting with data:, such as data:application/pdf;base64,JVBERi0. Data URLs without ;base64 hold percent-encoded text and are decoded too.' },
    ],
    why: [
      { h: 'Recover attachments', x: 'Turn a Base64 string from an API response, log or email source back into a file you can open.' },
      { h: 'Right extension', x: 'The file type is read from the decoded bytes, so a PDF is saved as .pdf even if nothing said so.' },
      { h: 'Private', x: 'Decoding happens in this tab.' },
    ],
    how: [
      { h: 'Paste the text into Base64 to File.', x: 'Try the example to decode a small PNG image.' },
      { h: 'Name the file if you like.', x: 'Leave it empty to call it decoded, with the detected extension added.' },
      { h: 'Make the file and download it.', x: 'The note shows the size and the detected type.' },
    ],
    faqs: [
      { q: 'Why does it say a character is not Base64?', a: 'The text contains something outside the Base64 alphabet, often a quote or comma copied by accident. The message gives its position.' },
      { q: 'What if the type cannot be detected?', a: 'The file is saved with a .bin extension. Give it a name with the right extension if you know what it is.' },
      { q: 'Is there a size limit?', a: 'Pasting very long text into a page is the main limit; tens of megabytes usually work on a laptop.' },
    ],
    entities: ['Base64', 'Data URL', 'File signature', 'RFC 4648', 'MIME type'],
    keywords: ['base64 to file', 'base64 decoder', 'base64 to image', 'data uri to file', 'decode base64 to pdf'],
    metaTitle: 'Base64 to File Decoder with Type Detection',
    metaDescription: 'Decode Base64 or a data URL back into the original file, with its real type detected for the right extension. Free and runs in your browser.',
  },
  {
    slug: 'duplicate-file-finder',
    answer:
      'Duplicate File Finder finds files with exactly the same content, whatever they are called, by comparing SHA-256 fingerprints. Only files of equal size are fingerprinted, so it stays quick. Results are grouped, and nothing leaves your computer.',
    whatHeading: 'How are duplicates found?',
    what: [
      { term: 'SHA-256 fingerprint', definition: 'A 64-character code computed from every byte of a file. Two files with the same fingerprint have identical content; change one byte and the code changes completely.' },
      { term: 'Exact matches only', definition: 'A photo saved at a different size or quality is a different file to this tool, even if it looks the same. Only byte-for-byte copies are grouped.' },
    ],
    why: [
      { h: 'Free up space', x: 'Find the same photo, video or download saved several times under different names.' },
      { h: 'Certain results', x: 'Matching fingerprints mean identical files, not "probably the same", so you can delete copies with confidence.' },
      { h: 'Private', x: 'Files are read and hashed in your browser.' },
    ],
    how: [
      { h: 'Drop the files into Duplicate File Finder.', x: 'Add a whole folder\'s worth at once.' },
      { h: 'Press Find duplicates.', x: 'Files of the same size are fingerprinted and compared.' },
      { h: 'Review the groups.', x: 'Each group lists identical files with their size and fingerprint. Download the list as a CSV if you need it.' },
    ],
    faqs: [
      { q: 'Does it delete anything?', a: 'No. It only reports. You decide which copies to delete in your file manager.' },
      { q: 'Does it find similar photos?', a: 'No. It finds exact copies. Resized or re-saved images have different bytes and are not grouped.' },
      { q: 'How large can the files be?', a: 'Each file that needs a fingerprint is read into memory, so very large files, several gigabytes each, may be too much for a browser tab.' },
    ],
    entities: ['SHA-256', 'Hash function', 'Duplicate files', 'Web Crypto API', 'Checksum'],
    keywords: ['duplicate file finder', 'find duplicate files', 'duplicate photo finder', 'compare files hash', 'identical files'],
    metaTitle: 'Duplicate File Finder: Exact Matches by SHA-256',
    metaDescription: 'Find files with identical content, whatever their names, by comparing SHA-256 fingerprints. Grouped results. Files never leave your browser.',
  },
  {
    slug: 'split-file',
    answer:
      'Split File cuts a large file into numbered parts of the size you choose, such as 10 MB each, to get past email or upload limits. Parts are named file.001, file.002 and so on, and can be joined again here or with one command.',
    whatHeading: 'How does file splitting work?',
    what: [
      { term: 'Byte-exact parts', definition: 'The file is cut into consecutive pieces with nothing added or removed. Put back together in order, the parts are identical to the original.' },
      { term: 'Numbered names', definition: 'Each part keeps the full original name plus .001, .002 and so on, which is the convention most joining tools understand.' },
    ],
    why: [
      { h: 'Beat attachment limits', x: 'Send a 60 MB video through an email service that caps attachments at 25 MB.' },
      { h: 'Works with any file', x: 'Videos, archives, disk images or backups: the content does not matter.' },
      { h: 'Private', x: 'The file is split in your browser. It is not uploaded.' },
    ],
    how: [
      { h: 'Drop the file into Split File.', x: 'One file at a time.' },
      { h: 'Choose the part size.', x: 'In megabytes. Up to 999 parts can be made.' },
      { h: 'Split and download.', x: 'Download the parts one by one or all together as a ZIP.' },
    ],
    faqs: [
      { q: 'How do I join the parts?', a: 'Use [Join Files](/tools/join-files). Or on Windows run copy /b "name.001"+"name.002" "name", and on Mac or Linux run cat name.0* > name.' },
      { q: 'Can the person receiving the parts open one on its own?', a: 'No. A single part is only a slice of the file. All parts must be joined first.' },
      { q: 'Are the parts compressed?', a: 'No. Their sizes add up exactly to the original.' },
    ],
    entities: ['File splitting', 'Email attachment limit', 'Binary file', 'cat command', 'copy /b'],
    keywords: ['split file', 'file splitter online', 'split large file', 'split file into parts', 'cut file into chunks'],
    metaTitle: 'Split File into Parts of Any Size, Online',
    metaDescription: 'Split a large file into numbered parts of the size you choose to fit email or upload limits, then join them later. Runs privately in your browser.',
  },
  {
    slug: 'join-files',
    answer:
      'Join Files puts split parts such as video.mp4.001 and video.mp4.002 back together into the original file. Parts are sorted in natural order, so part 2 comes before part 10, and a missing part is reported before anything is joined.',
    whatHeading: 'What does joining do?',
    what: [
      { term: 'Joining', definition: 'The parts are placed end to end, byte for byte, in order. If they came from a plain split, the result is identical to the file that was split.' },
      { term: 'Natural order', definition: 'Numbers in names are compared as numbers, so file.2 comes before file.10, which plain alphabetical sorting gets wrong.' },
    ],
    why: [
      { h: 'Rebuild a split download', x: 'Join parts made by [Split File](/tools/split-file) or by tools that use .001 numbering.' },
      { h: 'Missing parts caught', x: 'If the numbering jumps from 003 to 005, you are told which part is missing.' },
      { h: 'Private', x: 'The parts are joined in your browser.' },
    ],
    how: [
      { h: 'Drop all the parts into Join Files.', x: 'Add them in any order.' },
      { h: 'Check the order and name.', x: 'Name order is used unless you choose the order added. The name is worked out from the first part.' },
      { h: 'Join and download.', x: 'Press Join the parts and save the file.' },
    ],
    faqs: [
      { q: 'Can it join parts of a split ZIP or RAR archive?', a: 'Only if they are plain byte splits. Multi-volume archives made by WinRAR or 7-Zip have their own structure and must be opened with those programs.' },
      { q: 'Does it check the joined file is correct?', a: 'It checks that no numbered part is missing. If you have a checksum for the original, compare it to be sure.' },
      { q: 'Can I join different files together?', a: 'Yes, any files are simply placed end to end, but the result is only meaningful for formats that allow it.' },
    ],
    entities: ['File joining', 'Natural sort order', 'Split archive', 'Checksum', 'Binary file'],
    keywords: ['join files', 'merge split files', 'combine file parts', 'join 001 002 files', 'file joiner online'],
    metaTitle: 'Join Files: Merge .001 .002 Parts into One File',
    metaDescription: 'Join split parts like file.001 and file.002 back into one file, in natural order, with a check for missing parts. Runs privately in your browser.',
  },
  {
    slug: 'barcode-generator',
    answer:
      'Barcode Generator makes printable barcodes as SVG and PNG files: Code 128 for letters and numbers, EAN-13 and UPC-A for retail products with the check digit worked out, and Code 39. Choose bar height, bar width, colours and whether to print the value.',
    whatHeading: 'Which barcode should I use?',
    what: [
      { term: 'EAN-13 and UPC-A', definition: 'The retail barcodes on products. EAN-13 has 13 digits and UPC-A 12; the last is a check digit calculated from the others. Selling in shops needs numbers registered with GS1, not made up.' },
      { term: 'Code 128 and Code 39', definition: 'Barcodes for internal use such as stock labels, assets and shipping. Code 128 holds any printable ASCII text compactly. Code 39 holds capital letters, digits and a few symbols and is read by almost every scanner.' },
    ],
    why: [
      { h: 'Correct encoding', x: 'Code 128 switches to its compact digit mode wherever that shortens the barcode, and adds its checksum. EAN and UPC check digits are calculated, or verified if you type them.' },
      { h: 'Sharp at any size', x: 'The SVG is vector and prints crisply at any size. The PNG uses whole pixels per bar, so it stays crisp too.' },
      { h: 'Made in your browser', x: 'No account and no upload.' },
    ],
    how: [
      { h: 'Choose the type in Barcode Generator.', x: 'Code 128, EAN-13, UPC-A or Code 39.' },
      { h: 'Enter the value and set the look.', x: 'For EAN-13 type 12 digits and for UPC-A 11; the check digit is added. Set bar height, bar width and colours.' },
      { h: 'Make the barcode and download.', x: 'Get both an SVG and a PNG. Print a test and scan it before a large run.' },
    ],
    faqs: [
      { q: 'Can I make my own EAN-13 numbers?', a: 'For internal use, yes. To sell in shops, the number must come from GS1 so it is unique worldwide; this tool only draws the barcode.' },
      { q: 'What does the mod 43 option do in Code 39?', a: 'It adds a check character calculated from the others. Some scanners and systems require it; most do not.' },
      { q: 'Can I use coloured bars?', a: 'Yes, but scanners need strong contrast: dark bars on a light background. Red bars in particular often fail to scan. You get a warning if the colours are too close.' },
    ],
    entities: ['EAN-13', 'UPC-A', 'Code 128', 'Code 39', 'GS1'],
    keywords: ['barcode generator', 'ean 13 barcode generator', 'upc barcode generator', 'code 128 generator', 'free barcode maker'],
    metaTitle: 'Barcode Generator: Code 128, EAN-13, UPC-A, Code 39',
    metaDescription: 'Make printable barcodes as SVG and PNG: Code 128, EAN-13 and UPC-A with check digits, and Code 39. Choose size and colours. Runs in your browser.',
  },
]
