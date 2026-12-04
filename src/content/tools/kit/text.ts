import type { ToolContent } from '../types'

export const CONTENT: ToolContent[] = [
  {
    slug: 'word-counter',
    answer:
      'Word Counter counts the words, characters, sentences and paragraphs in any text as you type, and estimates how long it takes to read aloud or silently. It runs in your browser, so essays and drafts are never uploaded.',
    whatHeading: 'What does a word counter measure?',
    what: [
      {
        term: 'Words and characters',
        definition:
          'A word is any run of letters or digits between spaces, so "e-mail" counts once and a lone dash counts as nothing. Characters are counted twice: once with spaces, which is what most submission forms mean, and once without, which some publishers and translators use for pricing.',
      },
      {
        term: 'Reading and speaking time',
        definition:
          'Reading time divides the word count by a reading speed, about 238 words a minute for adults reading silently. Speaking time uses a slower pace, around 140 words a minute, which is closer to a talk or a video script. Both speeds can be changed to match your own.',
      },
    ],
    why: [
      { h: 'Hit a limit exactly', x: 'Applications, abstracts and assignments set word or character limits. See the count move as you cut, instead of pasting into a document again and again.' },
      { h: 'Plan a talk or a video', x: 'Speaking time tells you whether a script fits a two-minute slot before you record it.' },
      { h: 'Private by default', x: 'The counting happens in this tab. A cover letter or an unpublished chapter never leaves your computer.' },
    ],
    how: [
      { h: 'Paste your text into Word Counter.', x: 'Type straight into the box or paste from anywhere. Use Try an example to see how it works first.' },
      { h: 'Read the counts.', x: 'Words appear large at the top, with characters, sentences, paragraphs and lines below. They update as you type.' },
      { h: 'Adjust the speeds if you like.', x: 'Change the reading or speaking speed on the right to match your audience, and the times update straight away.' },
    ],
    faqs: [
      { q: 'Does it count words the same way as Microsoft Word?', a: 'Very nearly. Both treat anything between spaces as a word. Small differences can appear with dashes standing on their own and with some symbols, which this counter ignores because they are not words.' },
      { q: 'Is there a length limit?', a: 'No fixed one. Counting happens in your browser, so a whole book of several hundred thousand words is fine on a laptop.' },
      { q: 'Does it work for other languages?', a: 'Yes for any language that separates words with spaces, including accented and non-Latin scripts. Languages written without spaces, such as Chinese or Japanese, are better measured by the character count.' },
    ],
    entities: ['Word count', 'Character count', 'Reading time', 'Microsoft Word', 'Google Docs'],
    keywords: ['word counter', 'character counter', 'word count online', 'count words in text', 'reading time calculator', 'how many words'],
    metaTitle: 'Word Counter: Words, Characters and Reading Time',
    metaDescription: 'Count words, characters, sentences and paragraphs as you type, with reading and speaking time. Free, private and it runs in your browser.',
  },
  {
    slug: 'case-converter',
    answer:
      'Case Converter changes the capital letters in any text with one click: UPPER CASE, lower case, Title Case and Sentence case for writing, or camelCase, snake_case and kebab-case for code. It runs in your browser and updates as you type.',
    whatHeading: 'What are the different letter cases?',
    what: [
      {
        term: 'Cases for writing',
        definition:
          'Title Case capitalises the main words of a heading and leaves short words such as "of" and "the" small. Sentence case capitalises only the first word of each sentence, which is the style many news sites and style guides now prefer for headlines.',
      },
      {
        term: 'Cases for code',
        definition:
          'Programmers join words without spaces. camelCase starts small and capitalises each later word, PascalCase capitalises every word, snake_case joins with underscores, CONSTANT_CASE does that in capitals, and kebab-case joins with hyphens, which is the usual form for web addresses.',
      },
    ],
    why: [
      { h: 'Fix text typed with Caps Lock on', x: 'Turn a shouting paragraph back into normal sentences without retyping it.' },
      { h: 'Match a style guide', x: 'Make every heading in a document follow the same rule in seconds.' },
      { h: 'Rename variables and files', x: 'Convert a list of names between camelCase, snake_case and kebab-case, one per line.' },
    ],
    how: [
      { h: 'Paste your text into Case Converter.', x: 'Anything from one word to many lines. Each line is converted on its own.' },
      { h: 'Choose a case.', x: 'Pick it from the list on the right. The result updates straight away.' },
      { h: 'Copy or download the result.', x: 'Use Copy to put it on your clipboard, or Download to save it as a text file.' },
    ],
    faqs: [
      { q: 'Which words stay small in Title Case?', a: 'Short joining words such as a, an, and, of, on, the and to stay lower case unless they open or close the line. That follows the common rule used by most English style guides.' },
      { q: 'Does it work with accented letters?', a: 'Yes. Letters such as é, ß and Ç change case correctly, because the conversion uses the full Unicode rules rather than plain English letters only.' },
      { q: 'How does it split words for camelCase?', a: 'It breaks on spaces, punctuation and existing capital letters, so "user ID number", "user_id_number" and "userIdNumber" all become the same set of words before they are joined again.' },
    ],
    entities: ['Title case', 'Sentence case', 'camelCase', 'snake_case', 'kebab-case'],
    keywords: ['case converter', 'uppercase to lowercase', 'title case converter', 'sentence case', 'camel case converter', 'snake case'],
    metaTitle: 'Case Converter: Upper, Lower, Title and camelCase',
    metaDescription: 'Convert text to UPPER CASE, lower case, Title Case, Sentence case, camelCase, snake_case or kebab-case instantly. Free and runs in your browser.',
  },
  {
    slug: 'character-counter',
    answer:
      'Character Counter counts every character in your text as you type, with and without spaces, plus words, lines and UTF-8 bytes. It also checks the text against common limits: an X post, a meta description, an Instagram caption and a single SMS.',
    whatHeading: 'How are characters counted?',
    what: [
      {
        term: 'Characters as you see them',
        definition:
          'The headline count treats each visible symbol as one, so an emoji with a skin tone or a flag counts once even though it is built from several code points. Bytes are counted separately, because databases and some forms limit storage size rather than visible length.',
      },
      {
        term: 'SMS segments',
        definition:
          'A text message holds 160 characters from the basic GSM alphabet. One emoji or a letter outside that alphabet switches the whole message to Unicode, which holds only 70. Longer messages are split into parts of 153 or 67, and each part is billed.',
      },
    ],
    why: [
      { h: 'Fit a field exactly', x: 'Page titles, meta descriptions, bios and ad headlines all have a maximum. See how many characters are left before you paste.' },
      { h: 'Avoid surprise SMS charges', x: 'The SMS row shows when one stray character doubles the number of messages your text will be sent as.' },
      { h: 'Nothing leaves your device', x: 'The counting runs in this browser tab, so drafts and private messages are not uploaded.' },
    ],
    how: [
      { h: 'Paste your text into Character Counter.', x: 'Or type straight into the box. The counts update with every keystroke.' },
      { h: 'Read the totals and limits.', x: 'The large number is the character count. Each row below shows a limit, how much you have used and how much is left or over.' },
      { h: 'Trim until it fits.', x: 'Edit in the box and watch the rows change. For every social platform at once, use the [Social Media Character Counter](/tools/social-character-counter).' },
    ],
    faqs: [
      { q: 'Why is the X count different from the character count?', a: 'X counts every link as 23 characters whatever its real length, and counts most emoji and Chinese, Japanese and Korean characters as 2. The X row applies those rules; the headline does not.' },
      { q: 'Do spaces count as characters?', a: 'Yes, in the main count, because most limits include them. The count without spaces is shown too, for the few places that leave them out.' },
      { q: 'Why does one emoji make my SMS so much shorter?', a: 'Emoji are not part of the GSM alphabet, so the phone sends the whole message as Unicode, which fits 70 characters instead of 160.' },
    ],
    entities: ['Character count', 'SMS', 'GSM 03.38', 'UTF-8', 'Meta description'],
    keywords: ['character counter', 'count characters', 'letter counter', 'sms character counter', 'characters with spaces', 'meta description length'],
    metaTitle: 'Character Counter: With Spaces, Without, Bytes and SMS',
    metaDescription: 'Count characters with and without spaces, words, lines and bytes, and check limits for X, meta descriptions and SMS. Free and runs in your browser.',
  },
  {
    slug: 'remove-duplicate-lines',
    answer:
      'Remove Duplicate Lines deletes repeated lines from any list and keeps the first copy of each. You can ignore differences in upper and lower case and stray spaces, drop empty lines, and keep the original order or sort what remains. It runs in your browser.',
    whatHeading: 'What counts as a duplicate line?',
    what: [
      {
        term: 'Exact and loose matches',
        definition:
          'By default "Apple", "apple" and " apple " are treated as the same line, because case and surrounding spaces are ignored. Turn those options off and only lines that match character for character are removed.',
      },
    ],
    why: [
      { h: 'Clean a mailing or keyword list', x: 'Lists merged from several sources are full of repeats. Paste them in and get each entry once.' },
      { h: 'See how many were removed', x: 'The result says how many lines were kept and how many were dropped, so you know the size of the clean list.' },
      { h: 'Private by default', x: 'Customer lists and email addresses stay in your browser. Nothing is uploaded.' },
    ],
    how: [
      { h: 'Paste your list into Remove Duplicate Lines.', x: 'Put one item on each line. Thousands of lines are fine.' },
      { h: 'Choose how strict to be.', x: 'Decide whether case and spaces matter, whether to drop empty lines, and whether to keep the original order.' },
      { h: 'Copy the clean list.', x: 'Use Copy text, or sort it afterwards with [Sort Lines](/tools/sort-lines).' },
    ],
    faqs: [
      { q: 'Which copy is kept?', a: 'The first one. Later repeats are removed, so the list keeps the order in which items first appeared unless you choose to sort it.' },
      { q: 'Does it change the lines it keeps?', a: 'Only if spaces are ignored, in which case the kept lines are trimmed too. Upper and lower case are never changed.' },
      { q: 'Can it find duplicates inside a line, such as repeated words?', a: 'No. It compares whole lines. To count repeated words, use the [Word Frequency Counter](/tools/word-frequency).' },
    ],
    entities: ['Deduplication', 'Mailing list', 'Plain text', 'Unique values'],
    keywords: ['remove duplicate lines', 'delete duplicate lines', 'dedupe list', 'unique lines online', 'remove duplicates from list'],
    metaTitle: 'Remove Duplicate Lines Online, Free and Private',
    metaDescription: 'Delete repeated lines from any list, ignoring case and spaces if you like, and keep the original order. Free, instant and runs in your browser.',
  },
  {
    slug: 'sort-lines',
    answer:
      'Sort Lines puts any list in order: A to Z, Z to A, natural order where item 2 comes before item 10, shortest or longest first, reversed, or shuffled at random. It works on each line of the text and runs in your browser.',
    whatHeading: 'What is natural sort order?',
    what: [
      {
        term: 'Natural order',
        definition:
          'A plain alphabetical sort compares numbers digit by digit, so "item 10" lands before "item 2". Natural order reads the numbers as numbers, the way a person would, so file names and chapter lists come out right.',
      },
    ],
    why: [
      { h: 'Alphabetise in one step', x: 'Reference lists, glossaries and name lists in order without a spreadsheet.' },
      { h: 'Handles accents properly', x: 'Sorting follows language rules, so "Émile" sits with the other E names rather than after Z.' },
      { h: 'Fair random order', x: 'Shuffle uses your browser\'s secure random generator, which is good enough for picking a running order or a prize draw.' },
    ],
    how: [
      { h: 'Paste your list into Sort Lines.', x: 'One item per line.' },
      { h: 'Pick the order.', x: 'Choose A to Z, natural, by length, reverse or shuffle, and whether case matters.' },
      { h: 'Copy or download the result.', x: 'The sorted list appears straight away. To drop repeats first, use [Remove Duplicate Lines](/tools/remove-duplicate-lines).' },
    ],
    faqs: [
      { q: 'Where do capital letters go?', a: 'With "ignore case" on, capitals sort together with lower case letters. With it off, a capital comes just before the same word in lower case.' },
      { q: 'What does reverse do?', a: 'It flips the list exactly as it is, last line first, without sorting it.' },
      { q: 'Can I sort numbers?', a: 'Yes. Natural order sorts lines that are numbers, or that contain numbers, by their value rather than by their first digit.' },
    ],
    entities: ['Alphabetical order', 'Natural sort', 'Collation', 'Random shuffle'],
    keywords: ['sort lines', 'alphabetize list', 'sort alphabetically', 'shuffle list', 'natural sort online', 'sort text by length'],
    metaTitle: 'Sort Lines: Alphabetical, Natural, by Length or Shuffle',
    metaDescription: 'Sort any list A to Z, Z to A, in natural number order, by length, in reverse or at random. Free, instant and runs privately in your browser.',
  },
  {
    slug: 'text-cleaner',
    answer:
      'Text Cleaner tidies pasted text in one pass: it trims lines, collapses repeated spaces, removes empty lines and invisible characters, straightens curly quotes, and can join lines into one paragraph or strip HTML tags. Each fix is a checkbox you can turn on or off.',
    whatHeading: 'What does a text cleaner fix?',
    what: [
      {
        term: 'Invisible characters',
        definition:
          'Text copied from web pages, PDFs and chat apps often carries zero-width spaces, soft hyphens and non-breaking spaces. They are invisible but break searches, word counts and code. The cleaner removes them or turns them into ordinary spaces.',
      },
      {
        term: 'Smart quotes',
        definition:
          'Word processors turn straight quotes into curly ones. That looks right in print but breaks code, CSV files and some forms, so the cleaner can turn them back into plain " and \' characters.',
      },
    ],
    why: [
      { h: 'Fix text copied from a PDF', x: 'PDF text often arrives with a line break at the end of every line. Join lines turns it back into flowing paragraphs.' },
      { h: 'Prepare data for a spreadsheet or code', x: 'Remove the odd spaces and quotes that make imports fail.' },
      { h: 'Choose exactly what changes', x: 'Every fix is a separate switch, so the cleaner never does more than you asked.' },
    ],
    how: [
      { h: 'Paste your text into Text Cleaner.', x: 'Any length, from a sentence to a long document.' },
      { h: 'Tick the fixes you want.', x: 'The common ones start ticked. Joining lines and stripping HTML are off until you need them.' },
      { h: 'Copy the clean text.', x: 'The result updates as you change the options.' },
    ],
    faqs: [
      { q: 'Will it remove the line breaks I want to keep?', a: 'Only if you tick "Remove line breaks". The other options keep your lines as they are.' },
      { q: 'Does it change dashes or ellipses?', a: 'No. It straightens quotes and apostrophes only, so dashes and other punctuation are left as they were.' },
      { q: 'Does it fix spelling or grammar?', a: 'No. It changes spacing, invisible characters, quotes and markup, never your words.' },
    ],
    entities: ['Whitespace', 'Zero-width space', 'Non-breaking space', 'Smart quotes', 'HTML'],
    keywords: ['text cleaner', 'remove extra spaces', 'remove line breaks', 'clean up text', 'remove invisible characters', 'straighten quotes'],
    metaTitle: 'Text Cleaner: Remove Extra Spaces, Line Breaks and More',
    metaDescription: 'Trim lines, collapse spaces, remove empty lines and invisible characters, straighten quotes or strip HTML. Free, and it runs in your browser.',
  },
  {
    slug: 'find-and-replace',
    answer:
      'Find and Replace swaps every match of a word or phrase in your text and tells you how many replacements it made. Match whole words only or exact case, or switch on regular expressions to rearrange text with capture groups. It runs in your browser.',
    whatHeading: 'What is a regular expression?',
    what: [
      {
        term: 'Regular expression',
        definition:
          'A regular expression, or regex, is a pattern that describes text rather than spelling it out. For example \\d+ means one or more digits. Parts in brackets can be put back in the replacement as $1, $2 and so on, which lets you reorder dates or names.',
      },
    ],
    why: [
      { h: 'Change every occurrence at once', x: 'Rename a product, fix a repeated typo or swap British for American spelling across a whole document.' },
      { h: 'Know exactly what changed', x: 'The count of replacements shows whether your search hit what you expected before you copy the result.' },
      { h: 'Safe with special characters', x: 'In plain mode, characters such as $, . and ( are matched literally, so prices and code are not misread as patterns.' },
    ],
    how: [
      { h: 'Paste your text into Find and Replace.', x: 'Then type what to find and what to put in its place on the right.' },
      { h: 'Set the matching rules.', x: 'Choose exact case, whole words only, or regular expressions.' },
      { h: 'Check the count and copy.', x: 'The number of replacements appears above the result, which updates as you type.' },
    ],
    faqs: [
      { q: 'How do I delete every match?', a: 'Leave the "Replace with" box empty. Every match is removed.' },
      { q: 'Can I insert a line break?', a: 'Yes, with regular expressions switched on: type \\n in the replacement for a new line, or \\t for a tab.' },
      { q: 'What happens if my pattern is invalid?', a: 'You get a plain message saying the regular expression is not valid, and your text is left alone.' },
    ],
    entities: ['Regular expression', 'Capture group', 'Search and replace', 'Plain text'],
    keywords: ['find and replace', 'replace text online', 'regex replace', 'search and replace text', 'bulk replace words'],
    metaTitle: 'Find and Replace Text Online, With Regex Support',
    metaDescription: 'Replace every match of a word or pattern in your text, with whole word, exact case and regular expression options, and see the count. Free.',
  },
  {
    slug: 'text-diff',
    answer:
      'Text Compare shows the difference between two versions of a text, line by line. Removed lines are marked with a minus and red, added lines with a plus and green, and a summary counts each. It can ignore case and spacing, and runs in your browser.',
    whatHeading: 'How does a text diff work?',
    what: [
      {
        term: 'Line-by-line diff',
        definition:
          'The tool finds the longest run of lines the two texts share in the same order, then marks everything else as added or removed. A line that was edited shows as the old line removed and the new line added. It compares whole lines, not single words.',
      },
    ],
    why: [
      { h: 'Spot edits in a contract or draft', x: 'See at a glance what someone changed between two versions instead of reading both side by side.' },
      { h: 'Compare configuration or lists', x: 'Find the lines that differ between two settings files or two exports.' },
      { h: 'Private comparison', x: 'Both texts stay in your browser. For two PDF files, use [Compare PDF](/tools/compare-pdf).' },
    ],
    how: [
      { h: 'Paste the original into the first box of Text Compare.', x: 'Then paste the changed version into the second box.' },
      { h: 'Read the marked lines.', x: 'Minus lines were removed, plus lines were added, and the rest are unchanged.' },
      { h: 'Narrow it down if needed.', x: 'Ignore case or spacing, or hide unchanged lines to see just the edits with a little context.' },
    ],
    faqs: [
      { q: 'Does it highlight changed words inside a line?', a: 'No. It works on whole lines. An edited line appears once as removed and once as added, one above the other, so the change is easy to compare.' },
      { q: 'How large can the texts be?', a: 'Many thousands of lines are fine when they are mostly similar. Very large texts that differ almost everywhere can be too much for a browser tab, and you will be asked to compare a smaller section.' },
      { q: 'Can I save the result?', a: 'Yes. Copy text gives a plain diff with + and - at the start of each line, and Download saves a coloured HTML copy.' },
    ],
    entities: ['Diff', 'Longest common subsequence', 'Version control', 'Myers algorithm'],
    keywords: ['text compare', 'diff checker', 'compare two texts', 'text difference', 'online diff tool', 'find differences in text'],
    metaTitle: 'Text Compare: Find the Differences Between Two Texts',
    metaDescription: 'Compare two texts line by line and see what was added, removed or kept, with a summary of the changes. Free, private and runs in your browser.',
  },
  {
    slug: 'lorem-ipsum',
    answer:
      'Lorem Ipsum Generator makes placeholder text for layouts and mockups. Choose how many paragraphs, sentences or words you need, decide whether it opens with the classic "Lorem ipsum dolor sit amet", and optionally wrap paragraphs in HTML tags. Every press gives fresh text.',
    whatHeading: 'What is lorem ipsum?',
    what: [
      {
        term: 'Lorem ipsum',
        definition:
          'Scrambled Latin, based on a passage by Cicero, used by printers and designers as stand-in text since the sixteenth century. It looks like real writing in length and rhythm, so a layout can be judged without the words distracting anyone.',
      },
    ],
    why: [
      { h: 'Fill a design with realistic text', x: 'Test how headings, columns and cards look with paragraphs of believable length.' },
      { h: 'Exact amounts', x: 'Ask for 50 words for a card, or 5 paragraphs for a long page.' },
      { h: 'Ready for web pages', x: 'Wrap each paragraph in <p> tags to paste straight into HTML.' },
    ],
    how: [
      { h: 'Choose what Lorem Ipsum Generator should make.', x: 'Paragraphs, sentences or words.' },
      { h: 'Set how many.', x: 'Up to 200 paragraphs, 2,000 sentences or 10,000 words.' },
      { h: 'Press Generate text and copy it.', x: 'Press again for a different random version.' },
    ],
    faqs: [
      { q: 'Does it mean anything?', a: 'No. The words are Latin-looking but the sentences are random, which is the point: nobody stops to read them.' },
      { q: 'Can I turn off the "Lorem ipsum" opening?', a: 'Yes. Untick the option and the text starts with a random sentence instead.' },
      { q: 'Is the text different each time?', a: 'Yes. Words and sentence lengths are picked at random on every press.' },
    ],
    entities: ['Lorem ipsum', 'Placeholder text', 'Cicero', 'Typesetting'],
    keywords: ['lorem ipsum generator', 'placeholder text', 'dummy text generator', 'lorem ipsum', 'filler text'],
    metaTitle: 'Lorem Ipsum Generator: Paragraphs, Sentences or Words',
    metaDescription: 'Generate lorem ipsum placeholder text by paragraphs, sentences or words, with or without the classic opening and HTML tags. Free and instant.',
  },
  {
    slug: 'reverse-text',
    answer:
      'Reverse Text flips text backwards. Mirror every character, reverse the order of words on each line, flip the letters inside each word while keeping word order, or reverse the order of lines. Emoji and accented letters stay intact. It runs in your browser.',
    whatHeading: 'What are the ways to reverse text?',
    what: [
      {
        term: 'Four kinds of reversal',
        definition:
          'Characters mirrors the whole text, so "abc def" becomes "fed cba". Words keeps each word but reverses their order. Each word keeps the order but spells every word backwards. Lines turns a list upside down, last line first.',
      },
    ],
    why: [
      { h: 'Puzzles and palindromes', x: 'Check whether a phrase reads the same both ways, or make a backwards clue.' },
      { h: 'Flip a list', x: 'Put a newest-first log into oldest-first order in one step.' },
      { h: 'Emoji stay whole', x: 'Characters made of several parts, such as flags and skin tones, are reversed as one, so they do not break.' },
    ],
    how: [
      { h: 'Paste your text into Reverse Text.', x: 'Any length, any language.' },
      { h: 'Choose what to reverse.', x: 'Characters, words, the letters in each word, or lines.' },
      { h: 'Copy the result.', x: 'It updates as you type. For upside-down letters, try the [Fancy Text Generator](/tools/fancy-text-generator).' },
    ],
    faqs: [
      { q: 'Is reversed text the same as mirror writing?', a: 'Not quite. It changes the order of the characters, but each letter still faces the normal way.' },
      { q: 'Does it work with right-to-left scripts?', a: 'Yes, it reverses the stored order of the characters, though how the result displays depends on your app.' },
      { q: 'Are spaces and punctuation kept?', a: 'Yes. They are moved along with the text, never removed.' },
    ],
    entities: ['Palindrome', 'Unicode', 'Grapheme', 'String reversal'],
    keywords: ['reverse text', 'backwards text generator', 'reverse words', 'flip text', 'mirror text'],
    metaTitle: 'Reverse Text: Flip Characters, Words or Lines',
    metaDescription: 'Write text backwards: reverse every character, the order of words or lines, or the letters inside each word. Free and runs in your browser.',
  },
  {
    slug: 'add-line-numbers',
    answer:
      'Add Line Numbers puts a number in front of every line of your text. Pick the starting number and what follows it, such as a full stop, a bracket or a tab, skip empty lines if you like, and line the numbers up neatly. It runs in your browser.',
    whatHeading: 'When do you need numbered lines?',
    what: [
      {
        term: 'Numbered lines',
        definition:
          'Numbers let people point at a line: in a script, a poem being discussed, a legal draft or a code sample. With padding on, numbers share one width, so line 9 and line 10 start their text in the same column.',
      },
    ],
    why: [
      { h: 'Refer to lines in a review', x: 'Send a draft with numbered lines so comments can say "see line 14".' },
      { h: 'Turn lines into a numbered list', x: 'Number a plain list with "1." or "1)" for pasting into an email.' },
      { h: 'Continue from any number', x: 'Start at 101 to carry on from an earlier section.' },
    ],
    how: [
      { h: 'Paste your text into Add Line Numbers.', x: 'Each line gets its own number.' },
      { h: 'Choose the style.', x: 'Set the first number, the separator, whether to skip empty lines and whether to pad the numbers.' },
      { h: 'Copy or download.', x: 'The numbered text updates as you change any setting.' },
    ],
    faqs: [
      { q: 'What happens to empty lines?', a: 'With "Skip empty lines" ticked they stay empty and do not use up a number. Untick it to number every line.' },
      { q: 'Can I number with a tab after the number?', a: 'Yes. Choose Tab as the separator, which is handy for pasting into a spreadsheet with numbers in their own column.' },
      { q: 'Can I remove the numbers again?', a: 'Use [Find and Replace](/tools/find-and-replace) with a regular expression such as ^\\d+\\. to strip them.' },
    ],
    entities: ['Line numbering', 'Numbered list', 'Plain text', 'Tab character'],
    keywords: ['add line numbers', 'number lines online', 'line numbering tool', 'numbered list generator'],
    metaTitle: 'Add Line Numbers to Text Online',
    metaDescription: 'Number every line of your text with your choice of starting number and separator, skipping empty lines if you like. Free and runs in your browser.',
  },
  {
    slug: 'extract-emails',
    answer:
      'Extract Emails finds every email address in a block of text, such as a pasted email thread, a web page or a document, and lists them one per line. Duplicates can be removed, ignoring case, and the list can be sorted. Nothing is uploaded.',
    whatHeading: 'How are email addresses found?',
    what: [
      {
        term: 'Address pattern',
        definition:
          'An address is a name, an @ sign and a domain with a dot, such as ana.lopez@example.com. Plus signs, dots and accented letters in the name are recognised, and a full stop that ends a sentence is not taken as part of the address.',
      },
    ],
    why: [
      { h: 'Gather contacts quickly', x: 'Pull every address out of a long thread or a sign-up export without copying them one by one.' },
      { h: 'Clean as you go', x: 'Repeats are dropped even when they differ only in capital letters.' },
      { h: 'Private', x: 'Contact details are found in your browser and never sent anywhere.' },
    ],
    how: [
      { h: 'Paste your text into Extract Emails.', x: 'Messy text is fine: the addresses are picked out of everything else.' },
      { h: 'Choose to remove duplicates and sort.', x: 'Both are options on the right.' },
      { h: 'Copy the list.', x: 'One address per line, ready for a spreadsheet or a mailing tool.' },
    ],
    faqs: [
      { q: 'Does it check that the addresses work?', a: 'No. It finds text shaped like an email address. It cannot tell whether a mailbox exists.' },
      { q: 'Will it find addresses written as "name at example dot com"?', a: 'No. Only addresses written in the normal form with an @ sign are found.' },
      { q: 'Can I use this to collect addresses from websites?', a: 'Only paste text you are entitled to use. Sending mail to collected addresses without consent breaks the law in many countries.' },
    ],
    entities: ['Email address', 'Regular expression', 'Mailing list', 'Data protection'],
    keywords: ['extract emails', 'email extractor', 'find email addresses in text', 'pull emails from text'],
    metaTitle: 'Extract Email Addresses From Text',
    metaDescription: 'Find every email address in pasted text and list them one per line, with duplicates removed. Free, private and runs entirely in your browser.',
  },
  {
    slug: 'extract-urls',
    answer:
      'Extract URLs finds every web link in a block of text, such as an email, a page source or a set of notes, and lists them one per line. It recognises links starting with http, https, ftp or www, and trims punctuation that only ends the sentence.',
    whatHeading: 'Which links are found?',
    what: [
      {
        term: 'Link detection',
        definition:
          'Any text that starts with http://, https://, ftp:// or www. and runs to the next space is taken as a link. A full stop or comma after it is left out, and a closing bracket is kept only when the link opened one, as in many Wikipedia addresses.',
      },
    ],
    why: [
      { h: 'Collect sources', x: 'Pull every reference out of an article or a research note in one go.' },
      { h: 'Audit links', x: 'List the links in a newsletter before it goes out, then check them.' },
      { h: 'Tidy them next', x: 'Strip tracking tags from the list with the [URL Cleaner](/tools/url-cleaner).' },
    ],
    how: [
      { h: 'Paste your text into Extract URLs.', x: 'Plain text or HTML source both work.' },
      { h: 'Choose to remove duplicates and sort.', x: 'Duplicates are removed by default.' },
      { h: 'Copy the list.', x: 'One link per line.' },
    ],
    faqs: [
      { q: 'Does it find bare domains such as example.com?', a: 'No. A link needs to start with http, https, ftp or www, which avoids mistaking file names and abbreviations for links.' },
      { q: 'Does it follow or open the links?', a: 'No. It only reads the text you pasted. Nothing is visited.' },
      { q: 'Can I paste HTML?', a: 'Yes. Links inside href attributes are found too, since they start with http or https.' },
    ],
    entities: ['URL', 'Hyperlink', 'HTTP', 'HTML'],
    keywords: ['extract urls', 'url extractor', 'link extractor', 'find links in text', 'get all links from text'],
    metaTitle: 'Extract URLs: Find Every Link in Text',
    metaDescription: 'Pull every http, https and www link out of pasted text or HTML and list them one per line, duplicates removed. Free and runs in your browser.',
  },
  {
    slug: 'extract-numbers',
    answer:
      'Extract Numbers finds every number in a block of text and lists them one per line. It understands decimals, negative numbers, scientific notation and thousands separators such as 1,250.50, and can strip the separators so the list pastes cleanly into a spreadsheet.',
    whatHeading: 'Which numbers are recognised?',
    what: [
      {
        term: 'Number formats',
        definition:
          'Whole numbers, decimals with a full stop, a leading minus or plus sign, exponents such as 3e2 and commas grouping thousands are all recognised. A hyphen inside a word, as in COVID-19, is not read as a minus sign.',
      },
    ],
    why: [
      { h: 'Pull figures from a report', x: 'Get the prices, totals or measurements out of a paragraph without retyping.' },
      { h: 'Ready for a spreadsheet', x: 'One number per line pastes into a single column, and dropping the commas lets the spreadsheet treat them as numbers.' },
      { h: 'Sort by value', x: 'Sorting orders the numbers by size, not alphabetically.' },
    ],
    how: [
      { h: 'Paste your text into Extract Numbers.', x: 'Invoices, logs, notes, anything.' },
      { h: 'Set the options.', x: 'Remove duplicates, sort by value, or drop thousands separators.' },
      { h: 'Copy the list.', x: 'One number per line.' },
    ],
    faqs: [
      { q: 'What about numbers with a decimal comma, like 3,5?', a: 'A comma is read as a thousands separator, so 3,5 is found as two numbers. Text written with decimal commas will not come out right.' },
      { q: 'Are phone numbers found?', a: 'Each group of digits is found as a separate number, so a phone number with spaces comes out in parts.' },
      { q: 'Can it add the numbers up?', a: 'Not here. Paste the list into a spreadsheet, or use one of the calculators on this site.' },
    ],
    entities: ['Decimal number', 'Thousands separator', 'Scientific notation', 'Spreadsheet'],
    keywords: ['extract numbers from text', 'number extractor', 'find numbers in text', 'get numbers from string'],
    metaTitle: 'Extract Numbers From Text',
    metaDescription: 'Find every number in pasted text, including decimals, negatives and thousands separators, and list them one per line. Free and in your browser.',
  },
  {
    slug: 'word-frequency',
    answer:
      'Word Frequency Counter lists every word in your text with how many times it appears and its share of all words, most frequent first. It can leave out common English words such as "the" and "and" so the words that matter stand out. The table downloads as CSV.',
    whatHeading: 'What is word frequency?',
    what: [
      {
        term: 'Frequency and share',
        definition:
          'Frequency is how many times a word appears. The percentage is that count divided by every word in the text, stop words included, so it matches what SEO tools call keyword density. Words are compared in lower case.',
      },
    ],
    why: [
      { h: 'Check keyword density', x: 'See whether a page leans too hard on one phrase or barely mentions the topic.' },
      { h: 'Find overused words', x: 'Writers spot the words they repeat without noticing.' },
      { h: 'Study a text', x: 'Get a quick picture of what a speech, a report or a set of survey answers is about.' },
    ],
    how: [
      { h: 'Paste your text into Word Frequency Counter.', x: 'An article, an essay or a pile of comments.' },
      { h: 'Choose what to count.', x: 'Ignore common words and set a minimum word length.' },
      { h: 'Read or download the table.', x: 'Copy it as CSV or download it for a spreadsheet.' },
    ],
    faqs: [
      { q: 'Which words are ignored?', a: 'A list of about 150 common English words: articles, pronouns, prepositions and short helper verbs. The list is English only.' },
      { q: 'Does it count phrases?', a: 'No. It counts single words. "Social media" is counted as "social" and "media".' },
      { q: 'Are "Run" and "run" the same word?', a: 'Yes. Everything is compared in lower case. Different forms such as "run" and "running" are counted separately.' },
    ],
    entities: ['Word frequency', 'Keyword density', 'Stop words', 'CSV'],
    keywords: ['word frequency counter', 'keyword density checker', 'most common words', 'word frequency analysis', 'count word occurrences'],
    metaTitle: 'Word Frequency Counter and Keyword Density',
    metaDescription: 'See how often each word appears in your text and its share of the total, with common words left out. Download as CSV. Free and runs in your browser.',
  },
  {
    slug: 'markdown-to-html',
    answer:
      'Markdown to HTML turns markdown into clean HTML with a live preview. Headings, bold and italic, links, images, nested lists, task lists, quotes, tables and fenced code blocks are converted as you type. Copy the HTML or download it as a file.',
    whatHeading: 'What is markdown?',
    what: [
      {
        term: 'Markdown',
        definition:
          'A plain-text way of writing formatted documents: # for a heading, **bold**, *italic*, - for a list item, and square brackets followed by an address in round brackets for a link. It is used by GitHub, many note apps, forums and static site generators, which turn it into HTML.',
      },
    ],
    why: [
      { h: 'See it before you publish', x: 'The preview shows how headings, lists and tables will look.' },
      { h: 'Paste into any website', x: 'Get plain HTML for a CMS or an email that does not understand markdown.' },
      { h: 'Safe output', x: 'Raw HTML in the markdown is shown as text rather than run, and links starting with javascript: are removed.' },
    ],
    how: [
      { h: 'Paste your markdown into Markdown to HTML.', x: 'Or press Try an example to see the supported syntax.' },
      { h: 'Check the preview.', x: 'It updates as you type.' },
      { h: 'Copy or download the HTML.', x: 'Copy HTML gives you the markup. To go the other way, use [HTML to Markdown](/tools/html-to-markdown).' },
    ],
    faqs: [
      { q: 'Which markdown features are supported?', a: 'Headings, paragraphs, line breaks, bold, italic, strikethrough, inline code, fenced and indented code blocks, links, images, nested lists, task lists, quotes, tables and horizontal rules.' },
      { q: 'Does it support footnotes or reference-style links?', a: 'No. Footnotes, reference links such as [text][1], and definition lists are not converted.' },
      { q: 'Can I include raw HTML?', a: 'No. HTML tags in the markdown are escaped and shown as text, which keeps the output safe to paste anywhere.' },
    ],
    entities: ['Markdown', 'HTML', 'GitHub Flavored Markdown', 'CommonMark'],
    keywords: ['markdown to html', 'md to html converter', 'markdown preview', 'convert markdown online', 'markdown converter'],
    metaTitle: 'Markdown to HTML Converter With Live Preview',
    metaDescription: 'Convert markdown to clean HTML with a live preview: headings, lists, links, images, tables and code blocks. Free, and it runs in your browser.',
  },
  {
    slug: 'html-to-markdown',
    answer:
      'HTML to Markdown converts web markup into readable markdown. Headings, paragraphs, bold and italic, links, images, nested lists, quotes, tables and code blocks are kept, while scripts, styles and layout markup are dropped. It runs in your browser.',
    whatHeading: 'What survives the conversion?',
    what: [
      {
        term: 'Structure, not styling',
        definition:
          'Markdown records what text is, such as a heading or a list, not how it looks. So headings, emphasis, links, lists, tables and code come across, while colours, fonts, classes and layout boxes are left behind.',
      },
    ],
    why: [
      { h: 'Move content into a markdown site', x: 'Bring old blog posts or help pages into GitHub, a static site or a notes app.' },
      { h: 'Readable source', x: 'Markdown is far easier to edit and review than nested HTML tags.' },
      { h: 'Scripts are never run', x: 'The HTML is parsed as a document in memory and read, not displayed, so nothing in it runs.' },
    ],
    how: [
      { h: 'Paste HTML into HTML to Markdown.', x: 'A whole page or a fragment both work.' },
      { h: 'Check the markdown.', x: 'It updates as you type.' },
      { h: 'Copy or download it as a .md file.', x: 'To check it, paste it into [Markdown to HTML](/tools/markdown-to-html).' },
    ],
    faqs: [
      { q: 'What happens to tables?', a: 'Simple tables become markdown pipe tables. Merged cells cannot be shown in markdown, so their content lands in one cell.' },
      { q: 'Can I give it a web address?', a: 'No. Paste the HTML itself. You can copy it from your browser\'s View Source.' },
      { q: 'Are images downloaded?', a: 'No. Images become markdown image links pointing to the same address as before.' },
    ],
    entities: ['HTML', 'Markdown', 'DOM', 'Static site generator'],
    keywords: ['html to markdown', 'convert html to md', 'html to md converter', 'html markdown converter'],
    metaTitle: 'HTML to Markdown Converter',
    metaDescription: 'Convert HTML into clean markdown, keeping headings, lists, links, images, tables and code while dropping scripts and styles. Free and in your browser.',
  },
  {
    slug: 'strip-html-tags',
    answer:
      'Strip HTML Tags removes every tag from HTML and leaves the readable text. Paragraphs, headings and list items become line breaks, entities such as &amp; turn back into characters, and scripts and styles are removed entirely along with their contents.',
    whatHeading: 'What does stripping tags do?',
    what: [
      {
        term: 'Tags and entities',
        definition:
          'Tags are the parts in angle brackets, such as <p> and <a href>, that tell a browser how to show text. Entities are codes such as &amp; and &nbsp; that stand for characters. Stripping removes the first and decodes the second.',
      },
    ],
    why: [
      { h: 'Get plain text from a page source', x: 'Copy text out of HTML emails, CMS exports or saved pages without the markup.' },
      { h: 'Keeps the shape of the text', x: 'Block elements become line breaks, so paragraphs and lists do not run together.' },
      { h: 'Nothing runs', x: 'The HTML is treated as text, so scripts in it are removed, never executed.' },
    ],
    how: [
      { h: 'Paste HTML into Strip HTML Tags.', x: 'A fragment or a whole page.' },
      { h: 'Choose the options.', x: 'Keep or drop line breaks, and decode entities or leave them as they are.' },
      { h: 'Copy the plain text.', x: 'For markdown instead of plain text, use [HTML to Markdown](/tools/html-to-markdown).' },
    ],
    faqs: [
      { q: 'What happens to links?', a: 'The link text is kept and the address is dropped. To keep the addresses, convert to markdown instead.' },
      { q: 'Is the content of script and style tags kept?', a: 'No. Scripts, styles and the page head are removed with their contents, since they are not readable text.' },
      { q: 'Will a less-than sign in normal text be removed?', a: 'No. Only something shaped like a tag, a < followed by a letter or a slash, is removed. "3 < 4" stays as it is.' },
    ],
    entities: ['HTML', 'HTML entity', 'Plain text', 'Markup'],
    keywords: ['strip html tags', 'remove html tags', 'html to text', 'html tag remover', 'convert html to plain text'],
    metaTitle: 'Strip HTML Tags: HTML to Plain Text',
    metaDescription: 'Remove every HTML tag and keep the readable text, with paragraphs kept as line breaks and entities decoded. Free and runs in your browser.',
  },
  {
    slug: 'slug-generator',
    answer:
      'Slug Generator turns titles into clean URL slugs: lower case, words joined by hyphens, punctuation removed and accented letters turned into plain ones, so "Café Tips & Tricks!" becomes cafe-tips-and-tricks. Paste one title per line to make many at once.',
    whatHeading: 'What is a URL slug?',
    what: [
      {
        term: 'Slug',
        definition:
          'The readable part at the end of a web address that names the page, as in example.com/blog/how-to-merge-pdfs. A good slug is short, lower case, uses hyphens between words and avoids characters that need encoding in a URL.',
      },
    ],
    why: [
      { h: 'Readable, shareable links', x: 'A clean slug tells people and search engines what the page is about before they click.' },
      { h: 'Accents handled', x: 'é becomes e, ß becomes ss and ø becomes o, so links work everywhere without percent codes.' },
      { h: 'Batch it', x: 'Paste a list of titles and get a slug for each line.' },
    ],
    how: [
      { h: 'Paste your titles into Slug Generator.', x: 'One title per line.' },
      { h: 'Choose the style.', x: 'Separator, lower case, accent handling, & as "and", and a maximum length.' },
      { h: 'Copy the slugs.', x: 'They appear in the same order as the titles.' },
    ],
    faqs: [
      { q: 'Hyphens or underscores?', a: 'Hyphens. Google treats a hyphen as a space between words, while an underscore can join them into one word.' },
      { q: 'What about non-Latin alphabets?', a: 'With transliteration on, only plain Latin letters and digits are kept, so Cyrillic or Greek text would vanish. Turn it off to keep letters from any alphabet.' },
      { q: 'How long should a slug be?', a: 'Short enough to read at a glance, usually three to six words. The maximum length option cuts at a word break so no word is chopped.' },
    ],
    entities: ['URL slug', 'Permalink', 'Search engine optimisation', 'Transliteration'],
    keywords: ['slug generator', 'url slug generator', 'slugify text', 'permalink generator', 'seo friendly url'],
    metaTitle: 'Slug Generator: Turn Titles Into Clean URL Slugs',
    metaDescription: 'Turn titles into clean URL slugs with hyphens, lower case and accents removed, one per line. Free, instant and runs privately in your browser.',
  },
  {
    slug: 'fancy-text-generator',
    answer:
      'Fancy Text Generator rewrites your text in twelve Unicode styles at once: bold, italic, bold italic, script, fraktur, double-struck, monospace, small caps, circled, squared, upside down and strikethrough. Each has its own copy button, ready to paste into bios, posts and names.',
    whatHeading: 'How does fancy text work?',
    what: [
      {
        term: 'Unicode letter styles',
        definition:
          'These are not fonts. Unicode includes whole alphabets of styled letters, mostly from its block of mathematical symbols, so 𝐁 is a different character from B. Because they are characters, they paste into places that do not allow formatting, such as a social bio.',
      },
    ],
    why: [
      { h: 'Stand out in a bio or a name', x: 'Use bold or script letters where the app gives you no formatting.' },
      { h: 'All styles side by side', x: 'Compare every style at once and copy the one you like.' },
      { h: 'Works anywhere text does', x: 'No images or special apps: the result is ordinary text.' },
    ],
    how: [
      { h: 'Type your text into Fancy Text Generator.', x: 'A name, a line for a bio or a short caption.' },
      { h: 'Find the style you like.', x: 'Every style appears in its own row as you type.' },
      { h: 'Press Copy next to it.', x: 'Then paste it into your profile or post.' },
    ],
    faqs: [
      { q: 'Are these accessible?', a: 'Not very. Screen readers may read styled letters one by one or as maths symbols, and search inside apps may not find them. Keep them for short, decorative text and never for important information.' },
      { q: 'Why are some letters not changed?', a: 'Unicode does not have every letter in every style. Small caps has no x, squared has only capitals, and most styles leave digits and punctuation as they are.' },
      { q: 'Why do some characters show as boxes?', a: 'The device reading the text lacks a font with those symbols. Most modern phones and computers show them all.' },
    ],
    entities: ['Unicode', 'Mathematical Alphanumeric Symbols', 'Small caps', 'Fraktur', 'Screen reader'],
    keywords: ['fancy text generator', 'bold text generator', 'cursive text', 'instagram fonts', 'upside down text', 'small caps generator'],
    metaTitle: 'Fancy Text Generator: Bold, Script, Small Caps and More',
    metaDescription: 'Turn text into Unicode bold, italic, script, fraktur, small caps, circled, upside down and more, each ready to copy. Free and in your browser.',
  },
  {
    slug: 'text-repeater',
    answer:
      'Text Repeater copies a word, a line or a whole paragraph as many times as you need, up to 100,000, joined by new lines, spaces, commas, nothing, or a separator you type. The result can be copied or downloaded as a text file.',
    whatHeading: 'What is a text repeater for?',
    what: [
      {
        term: 'Repeated text',
        definition:
          'The same text written out again and again with a chosen separator between each copy. Typing \\n in a custom separator gives a line break and \\t gives a tab.',
      },
    ],
    why: [
      { h: 'Test forms and layouts', x: 'Fill a field with long text to see how a page or an app copes.' },
      { h: 'Build lists and data quickly', x: 'Make a column of the same value to paste into a spreadsheet.' },
      { h: 'Sensible limits', x: 'Results are capped at 20 million characters so your browser tab stays responsive.' },
    ],
    how: [
      { h: 'Type your text into Text Repeater.', x: 'Anything from one character to several paragraphs.' },
      { h: 'Set the number of copies and the separator.', x: 'Choose new line, space, comma, nothing or your own.' },
      { h: 'Copy or download the result.', x: 'Large results are easier to download than to copy.' },
    ],
    faqs: [
      { q: 'What is the maximum?', a: '100,000 copies, and no more than 20 million characters in total.' },
      { q: 'Can I add a number to each copy?', a: 'Not here, but you can run the result through [Add Line Numbers](/tools/add-line-numbers).' },
      { q: 'Is there a separator after the last copy?', a: 'No. The separator goes only between copies.' },
    ],
    entities: ['Plain text', 'Separator', 'Test data'],
    keywords: ['text repeater', 'repeat text', 'repeat words online', 'text multiplier', 'duplicate text generator'],
    metaTitle: 'Text Repeater: Repeat Text Many Times',
    metaDescription: 'Repeat any word, line or paragraph up to 100,000 times with new lines, spaces, commas or your own separator between copies. Free and instant.',
  },
]
