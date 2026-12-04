import type { ToolContent } from '../types'

export const CONTENT: ToolContent[] = [
  {
    slug: 'base64-encode-decode',
    answer:
      'Base64 Encode and Decode turns text into Base64 and Base64 back into text. It handles accents and emoji correctly by working in UTF-8, can use the URL-safe alphabet, and runs in your browser so nothing is uploaded.',
    whatHeading: 'What is Base64?',
    what: [
      {
        term: 'Base64',
        definition:
          'Base64 writes any bytes using 64 safe characters: A to Z, a to z, 0 to 9, + and /. Every 3 bytes become 4 characters, so the result is about a third larger. It is used to put binary data inside email, JSON, data URLs and HTTP headers. It is an encoding, not encryption: anyone can decode it.',
      },
      {
        term: 'URL-safe Base64',
        definition: 'A variant that swaps + for - and / for _ and usually drops the = padding, so the result can sit in a web address or a file name. JSON Web Tokens use it.',
      },
    ],
    why: [
      { h: 'Correct with any language', x: 'Text is converted to UTF-8 bytes first, so é, ü, Chinese characters and emoji survive the round trip instead of failing or turning into question marks.' },
      { h: 'Forgiving when decoding', x: 'Both alphabets are accepted, missing padding is restored and line breaks are ignored, so Base64 copied from an email or a log still decodes.' },
      { h: 'Private', x: 'Tokens and config values often hold secrets. Encoding and decoding happen in this tab only.' },
    ],
    how: [
      { h: 'Paste your text into Base64 Encode and Decode.', x: 'Type or paste plain text to encode, or a Base64 string to decode.' },
      { h: 'Pick the mode.', x: 'Choose Encode or Decode on the right. Tick URL-safe if the result will go in a link or a token.' },
      { h: 'Copy the result.', x: 'The output updates as you type. Use Copy or Download.' },
    ],
    faqs: [
      { q: 'Is Base64 a way to hide or protect data?', a: 'No. Base64 is reversible by anyone without a key. To keep text secret, use [Encrypt Text](/tools/encrypt-text) instead.' },
      { q: 'Why does decoding say the result is not readable text?', a: 'The Base64 holds binary data, such as an image or a compressed file, rather than text. This tool decodes text only and tells you so instead of showing garbled characters.' },
      { q: 'Why is the encoded text longer?', a: 'Base64 uses four characters for every three bytes, so output is about 33 percent larger, plus up to two = signs of padding.' },
    ],
    entities: ['Base64', 'UTF-8', 'RFC 4648', 'Data URL', 'JSON Web Token'],
    keywords: ['base64 encode', 'base64 decode', 'base64 decoder online', 'base64 to text', 'text to base64', 'base64url'],
    metaTitle: 'Base64 Encode and Decode Online, UTF-8 Safe',
    metaDescription: 'Encode text to Base64 or decode Base64 to text, with full UTF-8 support for accents and emoji and a URL-safe option. Free and runs in your browser.',
  },
  {
    slug: 'url-encode-decode',
    answer:
      'URL Encode and Decode converts text to percent-encoding, such as a space to %20, and decodes it back. Encode a single value so it is safe inside a query string, or a whole URL while keeping its slashes and question mark.',
    whatHeading: 'What is URL encoding?',
    what: [
      {
        term: 'Percent-encoding',
        definition:
          'A URL may only contain a limited set of characters. Anything else, such as spaces, accents or symbols, is written as % followed by two hex digits for each UTF-8 byte. A space becomes %20 and é becomes %C3%A9.',
      },
      {
        term: 'Value versus whole URL',
        definition:
          'Encoding a value (like encodeURIComponent in JavaScript) also escapes / ? & = and #, because inside a value they would break the address. Encoding a whole URL (like encodeURI) leaves those alone so the address still works.',
      },
    ],
    why: [
      { h: 'Build working links', x: 'Put a search term, an email address or a redirect URL into a query parameter without breaking the link.' },
      { h: 'Read messy links', x: 'Decode tracking links and logs full of %2F and %3D back into something you can read.' },
      { h: 'Handles form data', x: 'When decoding, + can be read as a space, which is how HTML forms send their values.' },
    ],
    how: [
      { h: 'Paste text or a link into URL Encode and Decode.', x: 'Anything from one word to a long address.' },
      { h: 'Choose Encode or Decode.', x: 'When encoding, pick "a value" for one parameter or "a whole URL" for a full address.' },
      { h: 'Copy the result.', x: 'It updates as you type.' },
    ],
    faqs: [
      { q: 'Should a space be %20 or +?', a: 'In a path, always %20. In a query string sent by a form, + also means a space. This tool encodes spaces as %20, which works everywhere, and can read + as a space when decoding.' },
      { q: 'Why does decoding fail?', a: 'A % sign must be followed by two hex digits that form valid UTF-8. A lone % or a cut-off sequence such as %E2%82 cannot be decoded, and the tool points to it.' },
      { q: 'Does it encode non-English text?', a: 'Yes. Every character is converted to UTF-8 bytes first, so Arabic, Chinese and emoji encode the same way browsers do.' },
    ],
    entities: ['Percent-encoding', 'URL', 'Query string', 'encodeURIComponent', 'RFC 3986'],
    keywords: ['url encode', 'url decode', 'urlencode online', 'percent encoding', 'decode url', 'encode url parameter'],
    metaTitle: 'URL Encode and Decode: Percent-Encoding Online',
    metaDescription: 'Percent-encode text or a whole URL, or decode %20 style codes back to readable text. Handles UTF-8 and form data. Free, instant and private.',
  },
  {
    slug: 'html-entity-encoder',
    answer:
      'HTML Entity Encoder escapes characters such as <, >, & and quotes as HTML entities so they show as text instead of markup, and decodes named and numeric entities back. It can also escape every non-ASCII character.',
    whatHeading: 'What are HTML entities?',
    what: [
      {
        term: 'HTML entity',
        definition:
          'A code that stands for a character in HTML. Named entities look like `&copy;` and numeric ones like `&#169;` or `&#xA9;`. They let you show characters that would otherwise be read as markup, or that are hard to type.',
      },
    ],
    why: [
      { h: 'Show code on a page', x: 'Escape a snippet of HTML so readers see the tags instead of the browser running them.' },
      { h: 'Decode everything', x: 'Decoding understands all of the more than two thousand named entities in HTML5, plus decimal and hex codes.' },
      { h: 'ASCII-only output', x: 'Escape every accented letter and symbol when a system only accepts plain ASCII.' },
    ],
    how: [
      { h: 'Paste your text into HTML Entity Encoder.', x: 'HTML, plain text or text full of entities.' },
      { h: 'Choose encode or decode.', x: 'For encoding, choose which characters to escape and whether to prefer named, decimal or hex entities.' },
      { h: 'Copy the result.', x: 'It updates as you type.' },
    ],
    faqs: [
      { q: 'Does escaping make user input safe?', a: 'Escaping < > & and quotes is the core of preventing HTML injection in text content. Attributes, URLs and scripts need their own rules, so use your framework\'s escaping in real code.' },
      { q: 'Is decoding safe with untrusted HTML?', a: 'Yes. Decoding reads the text as plain text, so tags stay as text and no script can run.' },
      { q: 'Which named entities does encoding use?', a: 'Common ones such as `&amp;`, `&copy;`, `&euro;` and `&nbsp;`. For anything else it falls back to a numeric code, which every browser understands.' },
    ],
    entities: ['HTML entity', 'HTML5', 'Character reference', 'Unicode', 'Cross-site scripting'],
    keywords: ['html entity encoder', 'html escape', 'html unescape', 'html entities decoder', 'escape html online'],
    metaTitle: 'HTML Entity Encoder and Decoder: Escape HTML',
    metaDescription: 'Escape HTML special characters as entities or decode named and numeric entities back to text. Supports all HTML5 names. Free and runs in your browser.',
  },
  {
    slug: 'jwt-decoder',
    answer:
      'JWT Decoder reads a JSON Web Token and shows its header and payload as formatted JSON, with the issued, not-before and expiry times as real dates and whether the token has expired. It does not verify the signature.',
    whatHeading: 'What is a JWT?',
    what: [
      {
        term: 'JSON Web Token',
        definition:
          'A compact token made of three Base64URL parts joined by dots: a header naming the algorithm, a payload of claims such as the user ID and expiry, and a signature. Anyone can read the first two parts; the signature is what proves the token was issued by someone holding the key.',
      },
      {
        term: 'iat, nbf and exp',
        definition: 'Standard claims holding Unix times: when the token was issued, the moment before which it must not be accepted, and when it expires.',
      },
    ],
    why: [
      { h: 'Debug login problems', x: 'See at a glance whether a token has expired, is not valid yet, or carries the wrong roles.' },
      { h: 'Times you can read', x: 'Unix timestamps are shown as UTC dates with "2 hours ago" style hints.' },
      { h: 'Your token stays here', x: 'Tokens can grant access to accounts. Decoding happens in this tab and nothing is sent anywhere.' },
    ],
    how: [
      { h: 'Paste the token into JWT Decoder.', x: 'With or without a "Bearer " prefix.' },
      { h: 'Read the header, payload and times.', x: 'The status line says Expired, Not valid yet or Not expired.' },
      { h: 'Copy what you need.', x: 'Copy the decoded JSON for a bug report, leaving the signature out.' },
    ],
    faqs: [
      { q: 'Does this check the token is genuine?', a: 'No. It only decodes. Anyone can make a token that decodes to any payload. Only a server holding the secret or public key can verify the signature, so never trust a token because it decodes cleanly.' },
      { q: 'Can it read encrypted tokens?', a: 'No. An encrypted JWT (JWE) has five parts and its payload needs the key. The tool says so rather than showing nonsense.' },
      { q: 'Is it safe to paste a production token?', a: 'The token never leaves your browser here. Still, treat a live token like a password: anyone who has it can use it until it expires.' },
    ],
    entities: ['JSON Web Token', 'RFC 7519', 'Base64URL', 'OAuth 2.0', 'OpenID Connect'],
    keywords: ['jwt decoder', 'decode jwt', 'jwt parser', 'json web token decoder', 'jwt expiry check'],
    metaTitle: 'JWT Decoder: Read Header, Payload and Expiry',
    metaDescription: 'Decode a JSON Web Token to read its header and payload, with issued and expiry times as dates. Runs in your browser. Signature is not verified.',
  },
  {
    slug: 'uuid-generator',
    answer:
      'UUID Generator creates random version 4 UUIDs or time-ordered version 7 UUIDs, from one to a thousand at a time, using your browser\'s cryptographic random generator. Choose upper case or remove the hyphens if your system needs it.',
    whatHeading: 'What is a UUID?',
    what: [
      {
        term: 'UUID version 4',
        definition: 'A 128-bit identifier with 122 random bits, written as 36 characters such as 3f2b8c1e-9d4a-4f6b-8e2a-7c5d1b0a9e43. The chance of two ever colliding is negligible.',
      },
      {
        term: 'UUID version 7',
        definition:
          'Defined in RFC 9562. The first 48 bits are the current time in milliseconds and the rest are random, so new IDs sort after older ones. That keeps database indexes compact, which is why many teams now prefer it for primary keys.',
      },
    ],
    why: [
      { h: 'Proper randomness', x: 'IDs come from crypto.getRandomValues and crypto.randomUUID, not Math.random.' },
      { h: 'Ordered in a batch', x: 'Version 7 IDs made together keep their order, even within the same millisecond.' },
      { h: 'Bulk and formats', x: 'Make up to 1,000 at once in the case and hyphen style your code expects, and download them as a text file.' },
    ],
    how: [
      { h: 'Open UUID Generator and pick a version.', x: 'Version 4 for general use, version 7 for database keys.' },
      { h: 'Set how many and the format.', x: 'Choose uppercase or no hyphens if needed.' },
      { h: 'Press Generate UUIDs.', x: 'Copy the list or download it.' },
    ],
    faqs: [
      { q: 'Is a GUID the same as a UUID?', a: 'Yes. GUID is the name Microsoft uses for the same 128-bit format.' },
      { q: 'Can two generated UUIDs be the same?', a: 'In practice, no. You would need to make billions of version 4 UUIDs every second for many years before a collision became likely.' },
      { q: 'Does version 7 reveal when an ID was made?', a: 'Yes. Its first 12 hex digits are a millisecond timestamp. If creation time should stay private, use version 4.' },
    ],
    entities: ['UUID', 'GUID', 'RFC 9562', 'Web Crypto API', 'Primary key'],
    keywords: ['uuid generator', 'guid generator', 'uuid v4 generator', 'uuid v7', 'generate uuid online', 'random uuid'],
    metaTitle: 'UUID Generator: Random v4 and Time-Ordered v7',
    metaDescription: 'Generate random UUID v4 or time-ordered UUID v7 identifiers, up to 1,000 at once, uppercase or without hyphens. Uses secure randomness in your browser.',
  },
  {
    slug: 'unix-timestamp-converter',
    answer:
      'Unix Timestamp Converter turns an epoch time into a readable date in UTC, your local time and ISO 8601, or turns a date back into a timestamp. It works out whether a number is in seconds, milliseconds, microseconds or nanoseconds.',
    whatHeading: 'What is a Unix timestamp?',
    what: [
      {
        term: 'Unix time',
        definition:
          'The number of seconds since 1 January 1970 at 00:00 UTC, ignoring leap seconds. Many systems store it in milliseconds instead (JavaScript does), which gives a 13-digit number rather than 10 digits.',
      },
    ],
    why: [
      { h: 'No guessing the unit', x: 'A 10-digit number is read as seconds, 13 digits as milliseconds, and longer numbers as micro or nanoseconds. You can override the guess.' },
      { h: 'Both directions', x: 'Type a date such as 2025-03-14 15:09 or an ISO string to get its timestamp in seconds and milliseconds.' },
      { h: 'Your time zone', x: 'See UTC and your local time side by side, with the time zone named.' },
    ],
    how: [
      { h: 'Type a timestamp or a date into Unix Timestamp Converter.', x: 'Or type "now" for the current time.' },
      { h: 'Check the unit.', x: 'The headline says how the number was read. Change it on the right if needed.' },
      { h: 'Copy any line.', x: 'Each row has its own Copy button.' },
    ],
    faqs: [
      { q: 'Which time zone is a date without a zone read in?', a: 'Your local one. Add Z for UTC (2025-03-14T15:09:00Z) or an offset such as +02:00 to be exact.' },
      { q: 'What is the year 2038 problem?', a: 'Systems that store Unix time in a signed 32-bit number overflow on 19 January 2038. This converter uses 64-bit numbers and has no such limit.' },
      { q: 'Can it read negative timestamps?', a: 'Yes. Negative numbers are dates before 1970.' },
    ],
    entities: ['Unix time', 'Epoch', 'ISO 8601', 'UTC', 'Year 2038 problem'],
    keywords: ['unix timestamp converter', 'epoch converter', 'timestamp to date', 'date to unix timestamp', 'epoch time', 'milliseconds to date'],
    metaTitle: 'Unix Timestamp Converter: Epoch to Date and Back',
    metaDescription: 'Convert a Unix timestamp to a readable date in UTC and local time, or a date to epoch seconds. Detects seconds and milliseconds automatically. Free.',
  },
  {
    slug: 'regex-tester',
    answer:
      'Regex Tester runs a JavaScript regular expression against your text and lists every match in a table with its position and capture groups, including named groups. A pattern that runs too long is stopped instead of freezing the page.',
    whatHeading: 'What is a regular expression?',
    what: [
      {
        term: 'Regular expression',
        definition:
          'A pattern that describes text, such as \\d{4}-\\d{2}-\\d{2} for a date. Parentheses capture parts of a match, and (?<name>...) gives a capture a name. Flags change behaviour: i ignores case, m makes ^ and $ work per line, s lets the dot match new lines.',
      },
    ],
    why: [
      { h: 'See every match', x: 'All matches are listed, not just the first, with the index where each starts.' },
      { h: 'Groups in columns', x: 'Each capture group gets its own column, labelled with its name when it has one.' },
      { h: 'Safe to experiment', x: 'Matching runs in a background worker with a three-second limit, so a runaway pattern cannot hang your tab.' },
    ],
    how: [
      { h: 'Paste your test text into Regex Tester.', x: 'Or use the example.' },
      { h: 'Type the pattern and flags.', x: 'Write the pattern without the surrounding slashes. The g flag is always on so every match is found.' },
      { h: 'Read the table.', x: 'It updates as you type. Copy or download it as CSV.' },
    ],
    faqs: [
      { q: 'Which regex flavour does it use?', a: 'JavaScript, as built into your browser. Most syntax matches PCRE and Python, but features such as possessive quantifiers and recursion are not available.' },
      { q: 'Why are backslashes doubled in my code but not here?', a: 'In a JavaScript string, a backslash must be escaped. Here you type the pattern itself, so write \\d, not \\\\d.' },
      { q: 'Is there a limit on matches?', a: 'The table stops at 1,000 matches to stay responsive, and says so.' },
    ],
    entities: ['Regular expression', 'JavaScript', 'ECMAScript', 'Capture group', 'PCRE'],
    keywords: ['regex tester', 'regular expression tester', 'regex online', 'test regex javascript', 'regex match'],
    metaTitle: 'Regex Tester: Test JavaScript Regular Expressions',
    metaDescription: 'Test a JavaScript regular expression on your text and see every match with its position and capture groups. Runaway patterns are stopped safely.',
  },
  {
    slug: 'sql-formatter',
    answer:
      'SQL Formatter lays out a SQL query with uppercase keywords, each major clause on its own line, one column per line and indented subqueries. It formats only: it does not check that the query is valid or will run.',
    whatHeading: 'What does a SQL formatter change?',
    what: [
      {
        term: 'Formatting, not validation',
        definition:
          'The formatter splits the query into words, strings, numbers and symbols and rebuilds the whitespace around them. Strings, quoted names and comments are kept exactly. It does not know your tables or your database dialect, so a typo is formatted, not flagged.',
      },
    ],
    why: [
      { h: 'Read long queries', x: 'SELECT, FROM, JOIN, WHERE, GROUP BY and ORDER BY each start a line, and AND and OR conditions line up beneath.' },
      { h: 'Cleaner code reviews', x: 'Consistent formatting means diffs show real changes, not reshuffled spacing.' },
      { h: 'Nothing leaves the page', x: 'Queries often reveal table names and data. Formatting happens in your browser.' },
    ],
    how: [
      { h: 'Paste your query into SQL Formatter.', x: 'One statement or several separated by semicolons.' },
      { h: 'Choose indent and keyword case.', x: 'Two spaces, four spaces or tabs, and whether keywords are uppercased.' },
      { h: 'Copy the formatted SQL.', x: 'Or download it as a .sql file.' },
    ],
    faqs: [
      { q: 'Which SQL dialects does it support?', a: 'It works on the common syntax shared by PostgreSQL, MySQL, SQLite and SQL Server. Unusual dialect features are left as written rather than reformatted.' },
      { q: 'Will it change my string values?', a: 'No. Anything in quotes, and comments, is copied exactly as it was.' },
      { q: 'Can it tell me why a query fails?', a: 'No. It is a formatter, not a validator. Run the query against your database to see real errors.' },
    ],
    entities: ['SQL', 'PostgreSQL', 'MySQL', 'SQLite', 'SQL Server'],
    keywords: ['sql formatter', 'sql beautifier', 'format sql online', 'sql pretty print', 'sql query formatter'],
    metaTitle: 'SQL Formatter: Beautify SQL Queries Online',
    metaDescription: 'Format SQL with uppercase keywords, one clause per line and indented subqueries. A formatter, not a validator. Free and runs in your browser.',
  },
  {
    slug: 'xml-formatter',
    answer:
      'XML Formatter pretty prints XML with clean indents, or minifies it onto one line. It parses the XML with your browser\'s own parser, so a file that is not well formed is reported with the line and column where it breaks.',
    whatHeading: 'What does an XML formatter do?',
    what: [
      {
        term: 'Well-formed XML',
        definition:
          'XML is well formed when every tag is closed, tags nest properly, attributes are quoted and there is one root element. A formatter can only lay out XML that meets these rules, which is why it doubles as a quick check.',
      },
    ],
    why: [
      { h: 'Find the error fast', x: 'A broken file is reported with the position the parser gave up at, instead of a silent failure.' },
      { h: 'Keeps the meaning', x: 'CDATA sections, comments, processing instructions and the XML declaration are kept. Minify drops comments only.' },
      { h: 'Private', x: 'Config files and data feeds stay in your browser.' },
    ],
    how: [
      { h: 'Paste your XML into XML Formatter.', x: 'A feed, a config file, a SOAP message or an SVG.' },
      { h: 'Choose Pretty print or Minify.', x: 'Pick the indent for pretty printing.' },
      { h: 'Copy or download the result.', x: 'It updates as you type.' },
    ],
    faqs: [
      { q: 'Does it validate against a schema?', a: 'No. It checks that the XML is well formed, not that it matches an XSD or DTD.' },
      { q: 'Is whitespace inside text changed?', a: 'Pretty printing trims whitespace at the start and end of text inside an element. If spacing in your data matters, use Minify, which keeps text exactly.' },
      { q: 'Can it format HTML?', a: 'HTML is not always valid XML. Use the [HTML Formatter](/tools/html-formatter) for web pages.' },
    ],
    entities: ['XML', 'DOMParser', 'CDATA', 'XSD', 'SVG'],
    keywords: ['xml formatter', 'xml beautifier', 'xml pretty print', 'xml minifier', 'format xml online'],
    metaTitle: 'XML Formatter: Pretty Print or Minify XML',
    metaDescription: 'Pretty print XML with clean indents or minify it to one line. Errors are reported with their line and column. Free and runs in your browser.',
  },
  {
    slug: 'html-formatter',
    answer:
      'HTML Formatter indents HTML so its nesting is easy to follow, or minifies it by collapsing whitespace. Inline tags such as links and bold text stay in their sentence, and pre, textarea, script and style blocks are handled carefully.',
    whatHeading: 'What does an HTML formatter do?',
    what: [
      {
        term: 'Beautify',
        definition:
          'Each block element, such as a div, a paragraph or a list item, starts on its own line, indented by its depth. Short elements stay on one line. Content of pre and textarea is copied exactly because there whitespace is visible.',
      },
      {
        term: 'Minify',
        definition:
          'Runs of whitespace become a single space and whitespace next to block tags is removed. One space is kept between inline elements, because removing it would join words on the page.',
      },
    ],
    why: [
      { h: 'Read generated markup', x: 'Turn one long line of HTML from a CMS or an email builder into something you can read and edit.' },
      { h: 'Smaller pages', x: 'Minify templates and email HTML without breaking the text spacing.' },
      { h: 'Nothing runs', x: 'The HTML is processed as text and never rendered, so scripts in it cannot run.' },
    ],
    how: [
      { h: 'Paste your HTML into HTML Formatter.', x: 'A whole page or a fragment.' },
      { h: 'Choose Beautify or Minify.', x: 'For minify, choose whether to keep comments.' },
      { h: 'Copy or download the result.', x: 'It updates as you type.' },
    ],
    faqs: [
      { q: 'Does it fix broken HTML?', a: 'No. It lays out the tags you gave it. Unclosed tags are kept as they are, which can make the indent drift and is a hint where the mistake is.' },
      { q: 'Are inline scripts and styles reformatted?', a: 'Their content is re-indented as a block but not rewritten. Use the [CSS Formatter](/tools/css-formatter) for style rules.' },
      { q: 'Is minified HTML still valid?', a: 'Yes. Only whitespace that does not render is removed, and attribute values are left alone.' },
    ],
    entities: ['HTML', 'HTML5', 'Minification', 'Whitespace', 'DOM'],
    keywords: ['html formatter', 'html beautifier', 'html minifier', 'format html online', 'pretty print html'],
    metaTitle: 'HTML Formatter: Beautify or Minify HTML Online',
    metaDescription: 'Indent messy HTML so its structure is clear, or minify it safely. Inline tags, pre blocks and scripts are handled with care. Free and private.',
  },
  {
    slug: 'css-formatter',
    answer:
      'CSS Formatter beautifies a stylesheet with one selector and one declaration per line, or minifies it by removing comments and unneeded whitespace. Strings, calc() expressions and media queries are kept intact either way.',
    whatHeading: 'What does a CSS formatter do?',
    what: [
      {
        term: 'Beautify and minify',
        definition:
          'Beautifying adds line breaks and indents so each rule is easy to scan. Minifying does the opposite to save bytes: it drops comments, spaces around braces and colons, and the last semicolon in each rule. The styles mean exactly the same thing.',
      },
    ],
    why: [
      { h: 'Safe minification', x: 'Spaces that matter, such as those around + and - inside calc(), and anything inside quotes, are kept.' },
      { h: 'Keep licences', x: 'Comments starting with /*! are kept when minifying, which is the usual convention for licence notices.' },
      { h: 'Read any stylesheet', x: 'Turn a minified file from a website into readable CSS to learn from or debug.' },
    ],
    how: [
      { h: 'Paste your CSS into CSS Formatter.', x: 'A rule, a stylesheet or minified CSS.' },
      { h: 'Choose Beautify or Minify.', x: 'Pick the indent, or whether to keep licence comments.' },
      { h: 'Copy or download the result.', x: 'It updates as you type.' },
    ],
    faqs: [
      { q: 'How much smaller does minified CSS get?', a: 'Usually 15 to 30 percent before compression, depending on how many comments and how much indentation the source has.' },
      { q: 'Does it merge or reorder rules?', a: 'No. It changes whitespace and comments only, so the cascade order stays exactly as you wrote it.' },
      { q: 'Does it handle SCSS or nested CSS?', a: 'Nested rules are indented correctly. SCSS features such as variables and mixins are left as written, but it is built for plain CSS.' },
    ],
    entities: ['CSS', 'Stylesheet', 'Minification', 'Media query', 'calc()'],
    keywords: ['css formatter', 'css beautifier', 'css minifier', 'minify css online', 'format css'],
    metaTitle: 'CSS Formatter: Beautify or Minify CSS Online',
    metaDescription: 'Beautify CSS with one declaration per line or minify it by stripping comments and whitespace. Strings and calc() stay intact. Free and runs in your browser.',
  },
  {
    slug: 'cron-explainer',
    answer:
      'Cron Expression Explainer turns a five-field cron schedule such as 30 9 * * 1-5 into plain English and lists the next five times it will run in your time zone. It understands lists, ranges, steps, month and day names, and shortcuts such as @daily.',
    whatHeading: 'How does a cron expression work?',
    what: [
      {
        term: 'The five fields',
        definition:
          'Minute (0 to 59), hour (0 to 23), day of the month (1 to 31), month (1 to 12 or JAN to DEC) and day of the week (0 to 7, where both 0 and 7 are Sunday, or SUN to SAT). A * means every value, 1-5 a range, 1,15 a list and */10 every tenth value.',
      },
      {
        term: 'Day of month or day of week',
        definition: 'When both day fields are restricted, standard cron runs on days matching either one, not both. The explanation spells this out because it surprises many people.',
      },
    ],
    why: [
      { h: 'Check before you deploy', x: 'Confirm that a backup or report runs when you think it does.' },
      { h: 'Real upcoming times', x: 'The next five runs are worked out from the schedule, so mistakes such as a run on the wrong weekday are obvious.' },
      { h: 'Clear errors', x: 'An out-of-range value or a six-field expression is explained instead of silently misread.' },
    ],
    how: [
      { h: 'Paste the schedule into Cron Expression Explainer.', x: 'Five fields separated by spaces, or a shortcut such as @hourly.' },
      { h: 'Read the sentence.', x: 'It says when the job runs in plain words.' },
      { h: 'Check the next runs.', x: 'Remember your server may use UTC rather than your local time.' },
    ],
    faqs: [
      { q: 'Does it support seconds or a year field?', a: 'No. It reads the standard five fields used by crontab, Kubernetes CronJobs and GitHub Actions. Quartz-style six or seven field expressions are refused with an explanation.' },
      { q: 'Why do the next runs differ from my server?', a: 'They are shown in your browser\'s time zone. Servers often run cron in UTC, so shift the times by your offset.' },
      { q: 'What happens with 30 February?', a: 'A schedule that can never fire says so instead of listing runs.' },
    ],
    entities: ['Cron', 'Crontab', 'Unix', 'Kubernetes CronJob', 'GitHub Actions'],
    keywords: ['cron expression explainer', 'cron parser', 'crontab explained', 'cron schedule', 'next cron run'],
    metaTitle: 'Cron Expression Explainer: Cron in Plain English',
    metaDescription: 'Turn a cron expression into plain English and see the next five run times in your time zone. Supports ranges, steps, names and @daily. Free.',
  },
  {
    slug: 'http-status-codes',
    answer:
      'HTTP Status Codes lists the standard response codes from 100 Continue to 511 Network Authentication Required, each with a plain-English explanation. Filter by number, by name or by class such as 4xx to find the one you need.',
    whatHeading: 'What do HTTP status codes mean?',
    what: [
      {
        term: 'The five classes',
        definition:
          '1xx codes are interim messages, 2xx mean success, 3xx are redirects, 4xx mean the request was wrong (a client error) and 5xx mean the server failed. The first digit alone tells you who needs to act.',
      },
    ],
    why: [
      { h: 'Quick answers', x: 'Type 403 or "redirect" and get the meaning straight away, without wading through a specification.' },
      { h: 'Pick the right redirect', x: 'See the difference between 301, 302, 307 and 308 in one place, which matters for search engines and for forms.' },
      { h: 'Exportable', x: 'Copy or download the table as CSV for documentation.' },
    ],
    how: [
      { h: 'Open HTTP Status Codes.', x: 'The full table shows straight away.' },
      { h: 'Type in the filter.', x: 'A number, part of a name, a word from the meaning, or a class such as 5xx.' },
      { h: 'Copy what you need.', x: 'Use Copy CSV or Download CSV.' },
    ],
    faqs: [
      { q: 'What is the difference between 401 and 403?', a: '401 means you are not authenticated: log in and try again. 403 means the server knows who you are and still refuses.' },
      { q: 'Should I use 301 or 308?', a: 'Both are permanent. 308 guarantees the method and body are kept, so a POST stays a POST. For ordinary page moves either works.' },
      { q: 'Are unofficial codes included?', a: 'Only the standard codes from the IANA registry are listed, plus 418, which is reserved.' },
    ],
    entities: ['HTTP', 'IANA', 'RFC 9110', 'REST API', 'Web server'],
    keywords: ['http status codes', 'http status code list', '404 meaning', 'http response codes', '500 internal server error'],
    metaTitle: 'HTTP Status Codes: Full List with Meanings',
    metaDescription: 'Search every standard HTTP status code from 100 to 511 with a plain-English meaning. Filter by number, name or class such as 4xx. Free reference.',
  },
  {
    slug: 'number-base-converter',
    answer:
      'Number Base Converter converts whole numbers between binary, octal, decimal, hexadecimal and any base from 2 to 36. It uses arbitrary-precision integers, so numbers far beyond 64 bits convert exactly, and negative numbers work too.',
    whatHeading: 'What is a number base?',
    what: [
      {
        term: 'Base or radix',
        definition:
          'How many digits a number system uses. Decimal has ten (0 to 9), binary two (0 and 1), octal eight and hexadecimal sixteen (0 to 9 then A to F). Bases above ten borrow letters, up to base 36, which uses all of 0 to 9 and A to Z.',
      },
    ],
    why: [
      { h: 'Exact for big numbers', x: 'Most calculators lose precision past about 16 digits. Here a 200-digit number converts exactly.' },
      { h: 'Prefixes understood', x: '0x, 0o and 0b prefixes are detected, and spaces or underscores used as separators are ignored.' },
      { h: 'Every base at once', x: 'See binary, octal, decimal, hex and a base of your choice together, plus how many bits the number needs.' },
    ],
    how: [
      { h: 'Type the number into Number Base Converter.', x: 'For example 255, 0xFF or 0b11111111.' },
      { h: 'Say which base it is in.', x: 'Detect works for prefixed numbers and decimals; choose another base for anything else.' },
      { h: 'Copy any result.', x: 'Each row has its own Copy button.' },
    ],
    faqs: [
      { q: 'Does it convert fractions?', a: 'No. It converts whole numbers only. Fractions often have no exact form in another base.' },
      { q: 'How are negative numbers shown?', a: 'With a minus sign in every base. It does not show two\'s complement, because that depends on a fixed bit width.' },
      { q: 'Is hex output upper or lower case?', a: 'The hexadecimal row is uppercase. Input is accepted in either case.' },
    ],
    entities: ['Binary', 'Hexadecimal', 'Octal', 'Radix', 'BigInt'],
    keywords: ['number base converter', 'binary to decimal', 'hex to decimal', 'decimal to binary', 'base converter', 'hex converter'],
    metaTitle: 'Number Base Converter: Binary, Hex, Octal, Decimal',
    metaDescription: 'Convert numbers between binary, octal, decimal, hex and any base from 2 to 36. Big numbers stay exact. Free, instant and runs in your browser.',
  },
  {
    slug: 'chmod-calculator',
    answer:
      'Chmod Calculator turns read, write and execute permissions for owner, group and others into the octal number and the rwx form used by chmod, or reads a number such as 755 back into plain words. Setuid, setgid and the sticky bit are covered.',
    whatHeading: 'How do Unix file permissions work?',
    what: [
      {
        term: 'Octal permissions',
        definition:
          'Each of owner, group and others gets one digit: read is 4, write is 2 and execute is 1, added together. So 7 is all three, 6 is read and write, 5 is read and execute. 755 means the owner can do everything and everyone else can read and run.',
      },
      {
        term: 'Special bits',
        definition: 'An optional leading digit: 4 is setuid, 2 is setgid and 1 is the sticky bit, which on a shared folder stops people deleting each other\'s files.',
      },
    ],
    why: [
      { h: 'Both directions', x: 'Tick boxes to get a number, or type a number to see what it allows.' },
      { h: 'Ready command', x: 'Copy chmod 644 filename straight into your terminal.' },
      { h: 'Plain summary', x: 'Each group is spelled out, such as "Others can: read".' },
    ],
    how: [
      { h: 'Open Chmod Calculator and choose how to start.', x: 'Tick permissions, or type an octal number.' },
      { h: 'Set the permissions.', x: 'The number, the rwx form and the command update straight away.' },
      { h: 'Copy the command.', x: 'Replace filename with your file or folder.' },
    ],
    faqs: [
      { q: 'What do 644 and 755 mean?', a: '644 lets the owner read and write and everyone else only read, the usual setting for files. 755 adds execute for everyone, the usual setting for folders and scripts.' },
      { q: 'Why is 777 a bad idea?', a: 'It lets every user on the system change or replace the file. Use it only when you understand exactly who can reach the machine.' },
      { q: 'What does a capital S or T mean?', a: 'The special bit is set but execute is not, which is usually a mistake.' },
    ],
    entities: ['chmod', 'Unix', 'Linux', 'File permissions', 'Setuid'],
    keywords: ['chmod calculator', 'chmod 755', 'chmod 644', 'unix permissions calculator', 'linux file permissions'],
    metaTitle: 'Chmod Calculator: Octal and rwx Permissions',
    metaDescription: 'Work out chmod numbers from read, write and execute boxes, or decode 755 and 644 into rwx form. Covers setuid, setgid and sticky bit. Free.',
  },
  {
    slug: 'subnet-calculator',
    answer:
      'Subnet Calculator takes an IPv4 address with a CIDR prefix or a subnet mask and gives the network and broadcast addresses, the first and last usable host, the number of hosts, the mask and the wildcard mask.',
    whatHeading: 'What is a subnet?',
    what: [
      {
        term: 'CIDR notation',
        definition:
          'An address followed by a slash and the number of bits that identify the network, such as 192.168.1.0/24. The remaining bits number the hosts, so a /24 has 256 addresses, of which 254 can be given to devices.',
      },
    ],
    why: [
      { h: 'Plan networks', x: 'Size subnets for offices, VPCs and VLANs without counting bits by hand.' },
      { h: 'Accepts masks too', x: 'Type 10.0.0.5 255.255.255.0 or 10.0.0.5/24, whichever you have.' },
      { h: 'Edge cases right', x: '/31 point-to-point links and /32 single hosts are handled as RFC 3021 describes, not with negative host counts.' },
    ],
    how: [
      { h: 'Type an address into Subnet Calculator.', x: 'With a prefix such as /26 or a mask such as 255.255.255.192.' },
      { h: 'Read the results.', x: 'They update as you type.' },
      { h: 'Copy any value.', x: 'Each row has its own Copy button.' },
    ],
    faqs: [
      { q: 'Why are two addresses not usable?', a: 'The first address names the network and the last is the broadcast address, so neither can be given to a device, except in /31 and /32 networks.' },
      { q: 'What is a wildcard mask?', a: 'The mask with its bits flipped, such as 0.0.0.255 for a /24. Cisco access lists and OSPF use it.' },
      { q: 'Does it support IPv6?', a: 'Not yet. It handles IPv4 only.' },
    ],
    entities: ['IPv4', 'CIDR', 'Subnet mask', 'RFC 1918', 'RFC 3021'],
    keywords: ['subnet calculator', 'cidr calculator', 'ip subnet calculator', 'subnet mask calculator', 'ipv4 subnet'],
    metaTitle: 'Subnet Calculator: IPv4 CIDR, Mask and Host Range',
    metaDescription: 'Calculate the network, broadcast, host range, mask and wildcard for any IPv4 CIDR block or subnet mask. Handles /31 and /32 correctly. Free.',
  },
  {
    slug: 'user-agent-parser',
    answer:
      'User Agent Parser reads a browser user agent string and names the browser, its version, the rendering engine, the operating system and the device type. It opens with your own browser\'s string, and you can paste any other.',
    whatHeading: 'What is a user agent string?',
    what: [
      {
        term: 'User agent',
        definition:
          'A line of text every browser sends with each request to say what it is, such as Mozilla/5.0 (Windows NT 10.0; Win64; x64) followed by engine and browser names. Servers and analytics tools read it to tell browsers and devices apart.',
      },
    ],
    why: [
      { h: 'Read server logs', x: 'Paste a string from a log or an error report to see which browser and device it came from.' },
      { h: 'Spot bots', x: 'Crawlers that name themselves, such as Googlebot, are flagged as bots.' },
      { h: 'Honest about limits', x: 'Browsers now freeze parts of the string for privacy, and the result says where that makes a value only a hint.' },
    ],
    how: [
      { h: 'Open User Agent Parser.', x: 'Your own browser is read straight away.' },
      { h: 'Paste another string if you like.', x: 'Replace the text in the box on the right.' },
      { h: 'Read the results.', x: 'Each value has its own Copy button.' },
    ],
    faqs: [
      { q: 'Why does it say Windows 10 or 11?', a: 'Windows 11 browsers still send "Windows NT 10.0", so the string alone cannot tell them apart.' },
      { q: 'Why is my Mac version wrong?', a: 'Safari and Chrome report macOS 10.15.7 on newer versions of macOS to reduce tracking.' },
      { q: 'Can a user agent be faked?', a: 'Yes, easily. Never rely on it for security decisions.' },
    ],
    entities: ['User agent', 'HTTP header', 'Chromium', 'WebKit', 'Gecko'],
    keywords: ['user agent parser', 'what is my user agent', 'user agent string', 'browser detection', 'parse user agent'],
    metaTitle: 'User Agent Parser: Browser, OS and Device',
    metaDescription: 'Read any user agent string to find the browser, version, engine, operating system and device type. Starts with your own browser. Free and private.',
  },
  {
    slug: 'url-parser',
    answer:
      'URL Parser splits a web address into its protocol, host name, port, path, query string, each query parameter and the fragment, with encoded characters decoded so you can read them. It uses your browser\'s own URL rules.',
    whatHeading: 'What are the parts of a URL?',
    what: [
      {
        term: 'URL anatomy',
        definition:
          'In https://user@shop.example.com:8443/shoes?size=42#reviews the protocol is https, the host is shop.example.com, the port is 8443, the path is /shoes, the query holds size=42 and the fragment is reviews. The fragment is never sent to the server.',
      },
    ],
    why: [
      { h: 'Read tracking links', x: 'See every utm_ and click-ID parameter in a long marketing link, one per row.' },
      { h: 'Decoded values', x: 'Percent-encoded text such as %20 and %C3%A9 is shown as readable characters.' },
      { h: 'Exact parsing', x: 'It uses the same parser as the browser, so the result is what a browser would actually request.' },
    ],
    how: [
      { h: 'Paste a link into URL Parser.', x: 'If it has no https://, that is assumed and noted.' },
      { h: 'Read the table.', x: 'Each query parameter appears on its own row, in order, including repeats.' },
      { h: 'Copy or download.', x: 'Export the table as CSV.' },
    ],
    faqs: [
      { q: 'Why does the port say default?', a: 'When a URL has no port, the protocol default is used: 443 for https and 80 for http.' },
      { q: 'Are repeated parameters shown?', a: 'Yes. A link with ?tag=a&tag=b shows both rows.' },
      { q: 'Can I edit and rebuild the URL?', a: 'Not here. To encode a new value for a link, use [URL Encode and Decode](/tools/url-encode-decode).' },
    ],
    entities: ['URL', 'Query string', 'WHATWG URL Standard', 'UTM parameters', 'Fragment identifier'],
    keywords: ['url parser', 'parse url online', 'query string parser', 'url components', 'split url'],
    metaTitle: 'URL Parser: Split a URL into Its Parts',
    metaDescription: 'Split any URL into protocol, host, port, path, query parameters and fragment, with every value decoded in a table. Free and runs in your browser.',
  },
  {
    slug: 'curl-to-fetch',
    answer:
      'Curl to Fetch converts a curl command into JavaScript fetch code. It reads the method, headers, request body, form fields, basic login, cookies and user agent, and it splits quotes and line continuations the way a shell does.',
    whatHeading: 'What is curl, and what is fetch?',
    what: [
      {
        term: 'curl',
        definition: 'A command-line tool for making HTTP requests. API documentation and the browser\'s "Copy as cURL" option both produce curl commands.',
      },
      {
        term: 'fetch',
        definition: 'The standard JavaScript function for HTTP requests in browsers, Node.js, Deno and Bun. It takes a URL and an options object with method, headers and body.',
      },
    ],
    why: [
      { h: 'From docs to code', x: 'Turn an API example into working JavaScript in seconds.' },
      { h: 'Quotes handled properly', x: 'Single quotes, double quotes, $\'...\' strings and backslash line breaks are read like bash reads them.' },
      { h: 'Readable JSON bodies', x: 'A JSON body is turned into JSON.stringify of a real object you can edit.' },
    ],
    how: [
      { h: 'Paste the command into Curl to Fetch.', x: 'The whole thing, starting with curl.' },
      { h: 'Read the generated code.', x: 'Notes at the end list any options that fetch cannot copy, such as --insecure.' },
      { h: 'Copy it into your project.', x: 'Or download it as a .js file.' },
    ],
    faqs: [
      { q: 'Which curl options are supported?', a: '-X, -H, -d, --data-raw, --data-binary, --data-urlencode, --json, -F, -u, -A, -b, -e, -G and -I. Options with no fetch equivalent are listed as notes.' },
      { q: 'Will the request work from a browser?', a: 'The code is correct, but the browser applies CORS rules, and some headers, such as Cookie and User-Agent, cannot be set from a web page. It works as is in Node.js 18 and later.' },
      { q: 'Is my API key sent anywhere?', a: 'No. The conversion happens in your browser and no request is made.' },
    ],
    entities: ['cURL', 'Fetch API', 'JavaScript', 'Node.js', 'HTTP request'],
    keywords: ['curl to fetch', 'convert curl to javascript', 'curl to js', 'curl converter', 'fetch api example'],
    metaTitle: 'Curl to Fetch: Convert curl to JavaScript',
    metaDescription: 'Convert a curl command into JavaScript fetch code with method, headers, body and auth. Handles shell quoting. Free and runs in your browser.',
  },
  {
    slug: 'gitignore-generator',
    answer:
      'Gitignore Generator builds a .gitignore file from the languages, frameworks, editors and operating systems you tick, such as Node.js, Python, Java, macOS and VS Code. The combined file is ready to copy or download.',
    whatHeading: 'What is a .gitignore file?',
    what: [
      {
        term: '.gitignore',
        definition:
          'A text file at the root of a Git repository listing patterns for files Git should not track: build output, dependency folders, logs, editor settings and secrets such as .env. A leading ! re-includes a file that an earlier pattern excluded.',
      },
    ],
    why: [
      { h: 'Keep repositories clean', x: 'Stop node_modules, build folders and .DS_Store files from being committed.' },
      { h: 'Protect secrets', x: 'The Node.js and Python sets ignore .env files while keeping .env.example.' },
      { h: 'One file for a mixed stack', x: 'Combine several sets, each under its own heading so you can edit it later.' },
    ],
    how: [
      { h: 'Open Gitignore Generator and tick what you use.', x: 'Languages, tools, editors and operating systems.' },
      { h: 'Check the file.', x: 'It updates as you tick.' },
      { h: 'Download it as .gitignore.', x: 'Put it in the root folder of your repository.' },
    ],
    faqs: [
      { q: 'Why are files I ignored still tracked?', a: '.gitignore only affects files Git is not tracking yet. Run git rm --cached on a file to stop tracking it while keeping it on disk.' },
      { q: 'Should editor settings be ignored?', a: 'Personal settings, yes. The VS Code set keeps shared files such as settings.json and extensions.json so a team can share them.' },
      { q: 'Why does the download have no name before the dot?', a: 'The file is literally called .gitignore. Some systems hide files starting with a dot, so look for hidden files if you cannot see it.' },
    ],
    entities: ['Git', '.gitignore', 'Node.js', 'Python', 'Visual Studio Code'],
    keywords: ['gitignore generator', 'gitignore template', 'node gitignore', 'python gitignore', 'create gitignore'],
    metaTitle: 'Gitignore Generator: Build a .gitignore File',
    metaDescription: 'Create a .gitignore file for Node.js, Python, Java, Go, Rust, macOS, Windows, VS Code, JetBrains and more. Tick, copy or download. Free.',
  },
  {
    slug: 'unicode-inspector',
    answer:
      'Unicode Character Inspector lists every character in your text with its Unicode code point, its kind, its UTF-8 bytes, its UTF-16 code units and an HTML code. It reveals invisible characters and look-alikes that cause hard-to-find bugs.',
    whatHeading: 'What is a Unicode code point?',
    what: [
      {
        term: 'Code point',
        definition:
          'The number Unicode gives each character, written U+ and hex digits: U+0041 is A and U+1F44D is a thumbs-up. Stored as UTF-8, a code point takes one to four bytes; in UTF-16, used by JavaScript, it takes one or two code units.',
      },
    ],
    why: [
      { h: 'Find hidden characters', x: 'Zero-width spaces, non-breaking spaces, byte order marks and direction marks are named instead of looking like nothing.' },
      { h: 'Explain odd lengths', x: 'See why an emoji counts as two characters in JavaScript, or why a skin-tone emoji is really two code points.' },
      { h: 'Get the codes', x: 'Copy the UTF-8 bytes or HTML code for any character.' },
    ],
    how: [
      { h: 'Paste text into Unicode Character Inspector.', x: 'A word, a password that will not work, or a line from a file.' },
      { h: 'Read the table.', x: 'One row per code point, in order.' },
      { h: 'Export if needed.', x: 'Copy or download the table as CSV.' },
    ],
    faqs: [
      { q: 'Does it show official Unicode names?', a: 'It names common invisible and space characters, and gives every other character its kind, such as uppercase letter or currency symbol, rather than the full official name.' },
      { q: 'Why does one emoji take several rows?', a: 'Many emoji are built from several code points joined together, such as a base emoji plus a skin-tone modifier.' },
      { q: 'Is there a length limit?', a: 'The table shows the first 2,000 characters.' },
    ],
    entities: ['Unicode', 'UTF-8', 'UTF-16', 'Code point', 'Zero-width space'],
    keywords: ['unicode inspector', 'unicode lookup', 'character code point', 'find invisible characters', 'utf-8 bytes'],
    metaTitle: 'Unicode Character Inspector: Code Points and Bytes',
    metaDescription: 'See every character in your text with its Unicode code point, kind, UTF-8 bytes and HTML code. Finds invisible and look-alike characters. Free.',
  },
  {
    slug: 'morse-code-translator',
    answer:
      'Morse Code Translator turns text into International Morse code and Morse code back into text. It handles letters, digits and common punctuation, puts a slash between words, and works out which direction you want from what you paste.',
    whatHeading: 'What is Morse code?',
    what: [
      {
        term: 'International Morse code',
        definition:
          'A way of sending text as short and long signals, written as dots and dashes. Letters are separated by a short gap, shown here as a space, and words by a longer gap, shown as a slash. SOS is ... --- ...',
      },
    ],
    why: [
      { h: 'Both directions', x: 'Type text or paste dots and dashes; the direction is detected for you, or you can set it.' },
      { h: 'Forgiving input', x: 'Middle dots, bullets and long dashes from other sites are read as dots and dashes.' },
      { h: 'Accents handled', x: 'Letters such as é are read as their base letter; anything without a Morse code is listed, not silently dropped.' },
    ],
    how: [
      { h: 'Type or paste into Morse Code Translator.', x: 'Plain text or Morse code.' },
      { h: 'Check the direction.', x: 'Leave it on Detect, or choose one.' },
      { h: 'Copy the result.', x: 'It updates as you type.' },
    ],
    faqs: [
      { q: 'How are words separated?', a: 'With a slash. When decoding, a slash, a vertical bar, three or more spaces or a new line all mark a new word.' },
      { q: 'What does a ? in the decoded text mean?', a: 'That group of dots and dashes is not a known Morse character.' },
      { q: 'Can it play the sound?', a: 'No. It translates text only.' },
    ],
    entities: ['Morse code', 'Samuel Morse', 'ITU', 'SOS', 'Telegraph'],
    keywords: ['morse code translator', 'text to morse', 'morse to text', 'morse decoder', 'morse code alphabet'],
    metaTitle: 'Morse Code Translator: Text to Morse and Back',
    metaDescription: 'Translate text to Morse code or decode Morse code to text, with letters, digits and punctuation. Detects the direction for you. Free and instant.',
  },
  {
    slug: 'rot13',
    answer:
      'ROT13 and Caesar Cipher shifts each letter of your text along the alphabet. ROT13 moves letters 13 places and undoes itself, and any shift from 1 to 25 gives a Caesar cipher. Digits, symbols and accented letters are left unchanged.',
    whatHeading: 'What is ROT13?',
    what: [
      {
        term: 'ROT13 and the Caesar cipher',
        definition:
          'A Caesar cipher replaces each letter with the one a fixed number of places later, wrapping from Z back to A. Julius Caesar is said to have used a shift of 3. ROT13 uses 13, half the alphabet, so applying it twice gives back the original.',
      },
    ],
    why: [
      { h: 'Hide spoilers and answers', x: 'ROT13 is the traditional way to hide a punchline or a puzzle answer so nobody reads it by accident.' },
      { h: 'Solve puzzles', x: 'Try different shifts to crack a Caesar cipher in a game or a geocache.' },
      { h: 'Case kept', x: 'Capitals stay capitals and lower case stays lower case.' },
    ],
    how: [
      { h: 'Type your text into ROT13 and Caesar Cipher.', x: 'Plain text or scrambled text.' },
      { h: 'Set the shift and direction.', x: 'Leave it at 13 for ROT13. For other shifts, choose encode or decode.' },
      { h: 'Copy the result.', x: 'It updates as you type.' },
    ],
    faqs: [
      { q: 'Is ROT13 secure?', a: 'Not at all. Anyone can reverse it in seconds. It hides text from a casual glance only. For real secrecy use [Encrypt Text](/tools/encrypt-text).' },
      { q: 'Are numbers shifted?', a: 'No. Only the 26 letters A to Z are shifted. Digits, punctuation and accented letters stay as they are.' },
      { q: 'How do I decode an unknown shift?', a: 'Try each shift from 1 to 25 until the text reads as words. There are only 25 possibilities.' },
    ],
    entities: ['ROT13', 'Caesar cipher', 'Substitution cipher', 'Julius Caesar', 'Cryptography'],
    keywords: ['rot13', 'rot13 decoder', 'caesar cipher', 'caesar cipher decoder', 'rot13 encoder'],
    metaTitle: 'ROT13 and Caesar Cipher Encoder and Decoder',
    metaDescription: 'Encode or decode ROT13, or shift letters by any amount for a Caesar cipher. Keeps case, leaves digits and symbols alone. Free and instant.',
  },
  {
    slug: 'text-to-binary',
    answer:
      'Text to Binary converts text into binary, hexadecimal or decimal byte values using UTF-8, and converts those codes back into text. Accents and emoji work because each character is turned into its real UTF-8 bytes first.',
    whatHeading: 'How is text stored as binary?',
    what: [
      {
        term: 'Bytes and UTF-8',
        definition:
          'Computers store text as bytes, each eight bits from 00000000 to 11111111. UTF-8 decides which bytes stand for which character: plain English letters take one byte, so H is 01001000, while accented letters take two and emoji four.',
      },
    ],
    why: [
      { h: 'Three formats', x: 'Binary, hexadecimal and decimal bytes, each separated by spaces.' },
      { h: 'Flexible decoding', x: 'Bytes can be separated by spaces or commas, or run together in groups of eight bits or two hex digits.' },
      { h: 'Clear errors', x: 'Incomplete bytes and invalid digits are pointed out instead of producing gibberish.' },
    ],
    how: [
      { h: 'Type text or codes into Text to Binary.', x: 'Words to encode, or binary or hex to decode.' },
      { h: 'Choose the direction and format.', x: 'Binary, hexadecimal or decimal.' },
      { h: 'Copy the result.', x: 'It updates as you type.' },
    ],
    faqs: [
      { q: 'Why is one emoji 32 bits?', a: 'Emoji take four bytes in UTF-8, and each byte is eight bits.' },
      { q: 'Is this the same as ASCII?', a: 'For plain English letters, digits and punctuation, UTF-8 and ASCII give identical bytes. UTF-8 also covers every other character.' },
      { q: 'Can it decode binary that is not text?', a: 'If the bytes are not valid UTF-8 text, it says so rather than showing broken characters.' },
    ],
    entities: ['Binary', 'UTF-8', 'ASCII', 'Hexadecimal', 'Byte'],
    keywords: ['text to binary', 'binary to text', 'binary translator', 'text to hex', 'hex to text'],
    metaTitle: 'Text to Binary Converter: Binary, Hex and Back',
    metaDescription: 'Convert text to binary, hexadecimal or decimal bytes with UTF-8, or decode binary and hex back to text. Handles accents and emoji. Free and private.',
  },
]
