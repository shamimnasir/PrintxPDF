import type { ToolContent } from '../types'

export const CONTENT: ToolContent[] = [
  {
    slug: 'json-formatter',
    answer:
      'JSON Formatter turns cramped or messy JSON into neatly indented text with 2 spaces, 4 spaces or tabs, or minifies it onto one line. It can sort keys, keeps every number exactly as written, and points to the line and column of any error.',
    whatHeading: 'What does a JSON formatter do?',
    what: [
      { term: 'Beautify', definition: 'Adds line breaks and indentation so each key and value sits on its own line and nesting is easy to follow. The data itself does not change.' },
      { term: 'Minify', definition: 'Removes every space and line break that JSON does not need, which makes the text smaller for sending over a network or storing in a config field.' },
    ],
    why: [
      { h: 'Read API responses', x: 'A one-line response from a server becomes a structure you can scan by eye in a second.' },
      { h: 'Numbers stay exact', x: 'Long IDs such as 12345678901234567890 and values such as 1.50 come out exactly as they went in, which many formatters quietly round.' },
      { h: 'Private', x: 'Formatting happens in this tab, so tokens, customer records and config files are never uploaded.' },
    ],
    how: [
      { h: 'Paste your JSON into JSON Formatter.', x: 'Or press Try an example to see it work.' },
      { h: 'Choose a layout.', x: 'Pick 2 spaces, 4 spaces, tabs or minified, and tick Sort keys if you want them in A to Z order.' },
      { h: 'Copy or download.', x: 'The result updates as you type. If the JSON is broken, the message names the line and column to fix.' },
    ],
    faqs: [
      { q: 'Why does it say my JSON is invalid?', a: 'Common causes are a trailing comma after the last item, single quotes instead of double quotes, comments, or a missing comma between items. The error message shows where the first problem is.' },
      { q: 'Does sorting keys change my data?', a: 'No. Objects in JSON have no meaningful key order, so sorting only changes how it reads. Array order is never changed.' },
      { q: 'Is there a size limit?', a: 'No fixed limit. Several megabytes format quickly on a normal laptop because nothing is sent anywhere.' },
    ],
    entities: ['JSON', 'API response', 'Minification', 'Pretty printing', 'RFC 8259'],
    keywords: ['json formatter', 'json beautifier', 'pretty print json', 'json minifier', 'format json online'],
    metaTitle: 'JSON Formatter: Beautify, Minify and Sort Keys',
    metaDescription: 'Beautify JSON with 2 or 4 spaces or tabs, minify it, or sort keys. Numbers stay exact and errors show the line and column. Runs in your browser.',
  },
  {
    slug: 'json-validator',
    answer:
      'JSON Validator checks whether text is valid JSON. If it is not, it shows the line and column of the first problem, explains it in plain words, and prints the line with a marker under the exact spot. Nothing is uploaded.',
    whatHeading: 'What makes JSON invalid?',
    what: [
      { term: 'Strict syntax', definition: 'JSON allows only double-quoted strings, no trailing commas, no comments and no values such as undefined or NaN. Code that JavaScript happily accepts can still be invalid JSON.' },
      { term: 'Line and column', definition: 'The position of the first character the parser could not accept. Fixing that spot usually reveals whether anything else is wrong further on.' },
    ],
    why: [
      { h: 'Find the exact spot', x: 'Instead of "unexpected token", you see the line, the column and a caret under the problem.' },
      { h: 'Plain explanations', x: 'Messages such as "Trailing comma before ]" say what to change, not just that something failed.' },
      { h: 'Safe for secrets', x: 'Checking happens in your browser, so keys and personal data in the JSON stay on your computer.' },
    ],
    how: [
      { h: 'Paste the text into JSON Validator.', x: 'The example shows a common mistake: a comma after the last array item.' },
      { h: 'Read the verdict.', x: 'Valid JSON shows its top-level type, nesting depth and size. Invalid JSON shows where and why.' },
      { h: 'Fix and check again.', x: 'The verdict updates as you type, so you can correct problems one by one.' },
    ],
    faqs: [
      { q: 'Does it allow comments or trailing commas?', a: 'No. Those are features of JSON5 and JSONC, not standard JSON, and most APIs reject them. The validator reports them as errors.' },
      { q: 'Why does it only show one error?', a: 'After the first mistake a parser cannot know what was intended, so later "errors" are often false alarms. Fix the first one and check again.' },
      { q: 'Does it check against a schema?', a: 'No. It checks syntax only: whether the text is well-formed JSON, not whether particular fields are present.' },
    ],
    entities: ['JSON', 'JSON syntax', 'JSON5', 'Parser error', 'Linting'],
    keywords: ['json validator', 'json lint', 'validate json', 'json checker', 'json syntax error'],
    metaTitle: 'JSON Validator: Find the Line and Column of Errors',
    metaDescription: 'Check whether JSON is valid and see the exact line, column and spot where it breaks, with a plain explanation. Free and runs in your browser.',
  },
  {
    slug: 'json-to-csv',
    answer:
      'JSON to CSV turns an array of JSON objects into a table you can open in Excel or Google Sheets. Nested objects become dot-path columns such as address.city, and every key found in any row gets its own column.',
    whatHeading: 'How does JSON become a table?',
    what: [
      { term: 'One row per object', definition: 'Each object in the array becomes a row. Keys become column headings, gathered from all rows in the order they first appear.' },
      { term: 'Flattening', definition: 'A nested value such as {"address": {"city": "Lisbon"}} becomes a column named address.city. Array items get their position, as in tags.0 and tags.1.' },
    ],
    why: [
      { h: 'Open API data in a spreadsheet', x: 'Export results from an API or database as JSON and sort, filter and chart them in Excel.' },
      { h: 'Missing keys handled', x: 'If some objects lack a field, those cells are simply left empty instead of shifting columns.' },
      { h: 'Nothing uploaded', x: 'The conversion runs in your browser, so customer data stays on your machine.' },
    ],
    how: [
      { h: 'Paste a JSON array into JSON to CSV.', x: 'A single object also works and becomes one row.' },
      { h: 'Choose whether to flatten.', x: 'With flattening off, nested values are kept as JSON text in one cell.' },
      { h: 'Download the CSV.', x: 'Check the table preview, then use Download CSV or Copy CSV.' },
    ],
    faqs: [
      { q: 'Will Excel read the file correctly?', a: 'Yes. Values containing commas, quotes or line breaks are quoted the standard way, so Excel and Google Sheets keep each value in its own cell.' },
      { q: 'What happens to arrays inside objects?', a: 'With flattening on, each item gets a numbered column such as tags.0. With it off, the whole array is written as JSON text in one cell.' },
      { q: 'Can I convert back?', a: 'Yes, with [CSV to JSON](/tools/csv-to-json). Dot-path columns come back as flat keys, not nested objects.' },
    ],
    entities: ['JSON', 'CSV', 'Microsoft Excel', 'Google Sheets', 'Flattening'],
    keywords: ['json to csv', 'convert json to csv', 'json to excel', 'flatten json', 'json array to table'],
    metaTitle: 'JSON to CSV Converter: Flatten Nested JSON',
    metaDescription: 'Convert a JSON array of objects to CSV for Excel or Google Sheets. Nested fields become dot-path columns. Free, private and runs in your browser.',
  },
  {
    slug: 'csv-to-json',
    answer:
      'CSV to JSON converts comma, semicolon, tab or pipe separated data into a JSON array. It follows the CSV standard, so quoted fields, doubled quotes and line breaks inside cells are read correctly, and it can turn numbers and true or false into real JSON types.',
    whatHeading: 'What is a CSV file?',
    what: [
      { term: 'CSV', definition: 'Comma-separated values: plain text where each line is a row and a delimiter splits the cells. Fields containing the delimiter, quotes or line breaks are wrapped in double quotes, as RFC 4180 describes.' },
      { term: 'Typed values', definition: 'With typing on, 42 becomes a number, true becomes a boolean and an empty cell becomes null. Values with leading zeros such as 007, and very long digit strings, stay as text so nothing is lost.' },
    ],
    why: [
      { h: 'Reads real-world CSV', x: 'Exports from Excel, banks and databases often use semicolons, quotes and multi-line cells. The parser handles all of them.' },
      { h: 'Delimiter detected', x: 'Comma, semicolon, tab or pipe is picked automatically from the first rows, or you can choose it.' },
      { h: 'Private', x: 'Your data is converted in this tab and never uploaded.' },
    ],
    how: [
      { h: 'Paste your data into CSV to JSON.', x: 'Copy cells straight from a spreadsheet, which pastes as tab-separated text, or paste a CSV file.' },
      { h: 'Check the options.', x: 'Say whether the first row is a header, whether to type values, and pick objects or arrays.' },
      { h: 'Copy or download the JSON.', x: 'The output updates as you type and downloads as data.json.' },
    ],
    faqs: [
      { q: 'What if a header is blank or repeated?', a: 'Blank headings become column_1, column_2 and so on, and repeats get a suffix such as name_2, so no data overwrites other data.' },
      { q: 'Why are some numbers kept as strings?', a: 'Numbers with leading zeros, such as postcodes, and integers too long to store exactly, such as card numbers, stay as text to keep them intact.' },
      { q: 'Does it handle rows with missing cells?', a: 'Yes. Short rows are padded with empty values so every object has the same keys.' },
    ],
    entities: ['CSV', 'JSON', 'RFC 4180', 'TSV', 'Delimiter'],
    keywords: ['csv to json', 'convert csv to json', 'csv parser', 'tsv to json', 'csv to json array'],
    metaTitle: 'CSV to JSON Converter: Quotes, Types and Delimiters',
    metaDescription: 'Convert CSV, TSV or semicolon files to JSON. Handles quoted fields and line breaks, detects the delimiter and types numbers. Runs in your browser.',
  },
  {
    slug: 'csv-viewer',
    answer:
      'CSV Viewer shows comma, semicolon or tab separated data as a clean table, with counts of rows, columns, empty cells and duplicate rows, and a per-column summary that guesses each column type and counts distinct values. It runs in your browser.',
    whatHeading: 'What does the CSV viewer show?',
    what: [
      { term: 'Table view', definition: 'Every row in a scrollable table with the header on top. The first 500 rows are shown on screen; the download keeps them all.' },
      { term: 'Column summary', definition: 'For each column: what it looks like (numbers, dates, true or false, text), how many cells are filled or empty, and how many distinct values it holds.' },
    ],
    why: [
      { h: 'Check an export before importing it', x: 'Spot empty columns, ragged rows and duplicates before they cause trouble in a database or a mail tool.' },
      { h: 'No spreadsheet needed', x: 'Read a CSV on any computer without installing Excel or waiting for a big app to open.' },
      { h: 'Private', x: 'The data is read in this tab and never uploaded.' },
    ],
    how: [
      { h: 'Paste your CSV into CSV Viewer.', x: 'The delimiter is detected for you.' },
      { h: 'Pick a view.', x: 'Choose the table, the column summary or the overview with counts.' },
      { h: 'Copy or download.', x: 'Any view can be copied or downloaded as a CSV.' },
    ],
    faqs: [
      { q: 'Can I open a .csv file?', a: 'Open the file in any text editor, copy its contents and paste them here. The viewer reads pasted text.' },
      { q: 'What is a ragged row?', a: 'A row with more or fewer fields than the others, usually caused by an unquoted comma or a broken line. The overview counts them.' },
      { q: 'How does it guess column types?', a: 'A column is called whole numbers, numbers, dates (YYYY-MM-DD) or true or false only when every filled cell fits. Anything else is text.' },
    ],
    entities: ['CSV', 'Data quality', 'Spreadsheet', 'Delimiter', 'Duplicate rows'],
    keywords: ['csv viewer', 'csv reader online', 'view csv as table', 'open csv online', 'csv column summary'],
    metaTitle: 'CSV Viewer: See CSV as a Table with Column Stats',
    metaDescription: 'Paste CSV to see it as a table with row, column, empty-cell and duplicate counts and a summary of every column. Free and runs in your browser.',
  },
  {
    slug: 'excel-to-csv',
    answer:
      'Excel to CSV converts .xlsx, .xls and .ods spreadsheets to CSV files in your browser. Take the first sheet or every sheet as its own CSV, choose a comma, semicolon or tab, and keep accented characters readable in Excel with a byte order mark.',
    whatHeading: 'What changes when a spreadsheet becomes CSV?',
    what: [
      { term: 'Values only', definition: 'CSV is plain text, so it keeps the cell values. Formulas are saved as their last calculated result, and formatting, colours, charts and images are dropped.' },
      { term: 'One sheet per file', definition: 'A CSV file holds one table. A workbook with several sheets becomes several CSV files, named after each sheet.' },
    ],
    why: [
      { h: 'Import anywhere', x: 'Databases, mailing tools and accounting software accept CSV more reliably than Excel files.' },
      { h: 'Every sheet at once', x: 'Turn a whole workbook into a set of CSV files in one step.' },
      { h: 'Stays on your computer', x: 'The spreadsheet is read in your browser with a library loaded from this site. It is not uploaded.' },
    ],
    how: [
      { h: 'Drop the spreadsheet into Excel to CSV.', x: 'XLSX, XLSM, XLSB, XLS and ODS files all work.' },
      { h: 'Choose the sheets and delimiter.', x: 'Use a semicolon if your region uses a comma as the decimal mark.' },
      { h: 'Convert and download.', x: 'Press Convert to CSV and download each file, or all of them as a ZIP.' },
    ],
    faqs: [
      { q: 'Are formulas kept?', a: 'No. CSV cannot store formulas, so each cell gets the value Excel last calculated for it.' },
      { q: 'Can it open password-protected files?', a: 'No. Remove the password in Excel first, then convert.' },
      { q: 'Why add a byte order mark?', a: 'Excel uses it to recognise UTF-8. Without it, names such as José can look garbled when you open the CSV in Excel.' },
    ],
    entities: ['Microsoft Excel', 'XLSX', 'CSV', 'OpenDocument Spreadsheet', 'UTF-8'],
    keywords: ['excel to csv', 'xlsx to csv', 'xls to csv', 'convert excel to csv', 'ods to csv'],
    metaTitle: 'Excel to CSV: Convert XLSX, XLS and ODS Sheets',
    metaDescription: 'Convert Excel or OpenDocument spreadsheets to CSV, one sheet or all of them, with your choice of delimiter. Private: runs in your browser.',
  },
  {
    slug: 'csv-to-excel',
    answer:
      'CSV to Excel turns CSV text into a real .xlsx workbook. Numbers are stored as numbers, so sums, sorting and charts work straight away, and the delimiter is detected for you. The file is built in your browser and never uploaded.',
    whatHeading: 'Why convert CSV to XLSX?',
    what: [
      { term: 'XLSX', definition: 'The Excel workbook format. Unlike CSV it stores cell types, multiple sheets and formatting, and opens the same way on every computer.' },
      { term: 'Numbers as numbers', definition: 'With the option on, cells such as 42 or -3.5 are stored as numbers. Values with leading zeros, such as postcodes, stay as text so the zeros are kept.' },
    ],
    why: [
      { h: 'No import wizard', x: 'Opening a CSV in Excel can split columns wrongly or mangle dates and codes. An XLSX opens exactly as built.' },
      { h: 'Ready to share', x: 'Send a proper spreadsheet to someone who does not know what a CSV is.' },
      { h: 'Private', x: 'Your data stays in this tab.' },
    ],
    how: [
      { h: 'Paste your data into CSV to Excel.', x: 'Comma, semicolon, tab and pipe separated text all work.' },
      { h: 'Name the sheet and the file.', x: 'Sheet names are trimmed to the 31 characters Excel allows.' },
      { h: 'Make the Excel file.', x: 'Press the button and download the .xlsx.' },
    ],
    faqs: [
      { q: 'Are dates converted to Excel dates?', a: 'No, dates stay as text exactly as written, so nothing is reinterpreted in the wrong day and month order.' },
      { q: 'Will long numbers lose digits?', a: 'Numbers too long for Excel to store exactly, such as card or account numbers, are kept as text so every digit survives.' },
      { q: 'Does it work in Google Sheets and LibreOffice?', a: 'Yes. XLSX opens in Excel, Google Sheets, Numbers and LibreOffice.' },
    ],
    entities: ['CSV', 'XLSX', 'Microsoft Excel', 'Google Sheets', 'LibreOffice'],
    keywords: ['csv to excel', 'csv to xlsx', 'convert csv to excel', 'csv to spreadsheet', 'make xlsx from csv'],
    metaTitle: 'CSV to Excel: Make an XLSX File from CSV',
    metaDescription: 'Turn CSV text into a real Excel .xlsx file with numbers stored as numbers and the delimiter detected. Free, private and runs in your browser.',
  },
  {
    slug: 'excel-to-json',
    answer:
      'Excel to JSON converts the rows of an .xlsx, .xls or .ods spreadsheet into a JSON array, one object per row keyed by the header. Convert the first sheet or every sheet, keyed by sheet name. The file is read in your browser.',
    whatHeading: 'How do rows become JSON?',
    what: [
      { term: 'Row objects', definition: 'The first row gives the keys. Each following row becomes an object such as {"name": "Ana", "age": 31}, with numbers kept as numbers and dates written as ISO text.' },
      { term: 'Without a header', definition: 'Untick the header option to get an array of arrays, one per row, which suits sheets that have no titles.' },
    ],
    why: [
      { h: 'Feed spreadsheets to code', x: 'Turn a sheet kept by a colleague into data a web app, script or test can use.' },
      { h: 'Whole workbooks', x: 'Convert all sheets at once into one JSON object keyed by sheet name.' },
      { h: 'Nothing uploaded', x: 'The workbook is read in this tab with a library loaded from this site.' },
    ],
    how: [
      { h: 'Drop the spreadsheet into Excel to JSON.', x: 'XLSX, XLS, XLSB and ODS files work.' },
      { h: 'Choose sheets and options.', x: 'Pick one sheet or all, and whether empty cells become null.' },
      { h: 'Convert and copy.', x: 'Press Convert to JSON, then copy the result or download it.' },
    ],
    faqs: [
      { q: 'What happens to formulas?', a: 'Each formula cell gives the value Excel last calculated and saved, not the formula itself.' },
      { q: 'How are dates written?', a: 'As ISO 8601 text such as 2024-03-02T00:00:00.000Z. The time zone of your computer can shift a date-only value by hours, so check dates near midnight.' },
      { q: 'What about merged cells?', a: 'The value sits in the top-left cell of the merged area; the other cells come out empty.' },
    ],
    entities: ['Microsoft Excel', 'JSON', 'XLSX', 'OpenDocument', 'ISO 8601'],
    keywords: ['excel to json', 'xlsx to json', 'convert excel to json', 'spreadsheet to json', 'xls to json'],
    metaTitle: 'Excel to JSON: Convert Sheets to JSON Objects',
    metaDescription: 'Convert Excel or ODS sheets to JSON, one object per row keyed by the header, for one sheet or the whole workbook. Runs privately in your browser.',
  },
  {
    slug: 'json-to-yaml',
    answer:
      'JSON to YAML converts JSON into clean, readable YAML for config files such as Docker Compose, Kubernetes and GitHub Actions. Strings are quoted only where YAML needs it, so values like "yes", "012" and "1.0" stay strings, and multi-line text becomes a block.',
    whatHeading: 'What is YAML?',
    what: [
      { term: 'YAML', definition: 'A data format that uses indentation instead of braces. It holds the same maps, lists and values as JSON and is popular for configuration because people can read and edit it easily.' },
      { term: 'Safe quoting', definition: 'Some plain words mean something else in YAML: yes, no, on and off can become true or false, and 012 can become a number. Those strings are quoted so they come back exactly as they were.' },
    ],
    why: [
      { h: 'Write config by hand more easily', x: 'Start from JSON you already have and get YAML that is ready to drop into a config file.' },
      { h: 'No surprises', x: 'Quoting follows the cautious rules, so a country code NO or a version 1.10 is never read back as something else.' },
      { h: 'Private', x: 'Secrets in config files stay in your browser.' },
    ],
    how: [
      { h: 'Paste JSON into JSON to YAML.', x: 'Any valid JSON works, from one value to a large document.' },
      { h: 'Check the YAML.', x: 'It updates as you type. Errors in the JSON are shown with their line and column.' },
      { h: 'Copy or download.', x: 'Save it as data.yaml or paste it into your file.' },
    ],
    faqs: [
      { q: 'Can I convert it back?', a: 'Yes, with [YAML to JSON](/tools/yaml-to-json). The YAML this tool writes reads back to the same JSON.' },
      { q: 'How are multi-line strings written?', a: 'As a literal block starting with |, which keeps every line break. A string that ends without a line break uses |- so none is added.' },
      { q: 'Does it add anchors or comments?', a: 'No. JSON has neither, so the YAML holds just the data.' },
    ],
    entities: ['YAML', 'JSON', 'Kubernetes', 'Docker Compose', 'GitHub Actions'],
    keywords: ['json to yaml', 'convert json to yaml', 'json to yml', 'yaml converter', 'json yaml online'],
    metaTitle: 'JSON to YAML Converter with Safe Quoting',
    metaDescription: 'Convert JSON to clean YAML for config files. Quotes values like yes and 012 so they stay strings, and writes multi-line text as blocks. In-browser.',
  },
  {
    slug: 'yaml-to-json',
    answer:
      'YAML to JSON converts YAML config files into JSON. It reads maps, lists, nesting, comments, quoted strings, block text with | and >, and inline [lists] and {maps}. Problems and unsupported features such as anchors are reported with their line number.',
    whatHeading: 'Which YAML does it read?',
    what: [
      { term: 'The common subset', definition: 'Everything most config files use: key: value maps, - lists, indentation, comments, single and double quotes, block scalars and flow collections. Values follow the YAML 1.2 core rules.' },
      { term: 'Not supported', definition: 'Anchors (&), aliases (*), merge keys (<<), tags (!!) and files holding several documents. These stop with a clear message naming the line, rather than producing wrong JSON.' },
    ],
    why: [
      { h: 'Check what a config really says', x: 'See exactly which values are strings, numbers or booleans after YAML has read them.' },
      { h: 'Clear errors', x: 'Tabs in indentation, duplicate keys and unclosed quotes are reported with the line to fix.' },
      { h: 'Private', x: 'Configs with secrets are converted in your browser and never uploaded.' },
    ],
    how: [
      { h: 'Paste YAML into YAML to JSON.', x: 'Try the example to see comments, lists and a block of text converted.' },
      { h: 'Read the JSON.', x: 'It updates as you type. Choose 2 spaces, 4 spaces or minified.' },
      { h: 'Copy or download.', x: 'Save it as data.json or paste it where you need it.' },
    ],
    faqs: [
      { q: 'Is yes converted to true?', a: 'No. Under YAML 1.2, which modern tools follow, only true and false (in any common capitalisation) are booleans. yes and no stay strings.' },
      { q: 'Why is my file rejected?', a: 'Usually because of tabs used for indentation, a key that appears twice, or an anchor or alias. The message gives the line.' },
      { q: 'Does it support multiple documents separated by ---?', a: 'One document per conversion. A leading --- is fine; a second one is reported so you can convert each part separately.' },
    ],
    entities: ['YAML', 'JSON', 'YAML 1.2', 'Kubernetes', 'OpenAPI'],
    keywords: ['yaml to json', 'yml to json', 'convert yaml to json', 'yaml parser online', 'yaml validator'],
    metaTitle: 'YAML to JSON Converter with Line-Level Errors',
    metaDescription: 'Convert YAML to JSON: maps, lists, comments, quotes, block text and inline lists. Errors name the line. Free, private and runs in your browser.',
  },
  {
    slug: 'json-to-xml',
    answer:
      'JSON to XML converts JSON into indented, well-formed XML. Object keys become elements, arrays become repeated elements, keys under "@attr" become attributes and "#text" becomes the element text. Special characters are escaped and invalid names are made safe.',
    whatHeading: 'How does JSON map to XML?',
    what: [
      { term: 'Elements and arrays', definition: 'Each key becomes an element holding its value. An array such as "author": ["A", "B"] becomes two author elements side by side, which is how XML usually lists things.' },
      { term: 'Attributes and text', definition: 'An "@attr" object, such as {"@attr": {"id": "7"}}, becomes id="7" on the element. A "#text" value becomes the text inside an element that also has attributes or children.' },
    ],
    why: [
      { h: 'Talk to older systems', x: 'Many banking, publishing and government services still accept only XML.' },
      { h: 'Round trips', x: 'It uses the same "@attr" and "#text" convention as [XML to JSON](/tools/xml-to-json), so data can go back and forth.' },
      { h: 'Private', x: 'Conversion happens in this tab.' },
    ],
    how: [
      { h: 'Paste JSON into JSON to XML.', x: 'The example shows attributes, repeated elements and text together.' },
      { h: 'Set the root name if needed.', x: 'XML needs one root element. A JSON object with a single key uses that key; otherwise the root name you set wraps everything.' },
      { h: 'Copy or download the XML.', x: 'Save it as data.xml.' },
    ],
    faqs: [
      { q: 'What happens to keys that are not valid XML names?', a: 'Characters XML does not allow become underscores, and a name starting with a digit gets an underscore in front, so the output is always well-formed.' },
      { q: 'How are null and empty values written?', a: 'As an empty element such as <middleName/>.' },
      { q: 'Are special characters escaped?', a: 'Yes. &, <, > and quotes are written as entities, so text such as "A & B" is safe.' },
    ],
    entities: ['XML', 'JSON', 'XML attributes', 'Well-formed XML', 'SOAP'],
    keywords: ['json to xml', 'convert json to xml', 'json2xml', 'json xml converter', 'json to xml online'],
    metaTitle: 'JSON to XML Converter with Attributes',
    metaDescription: 'Convert JSON to well-formed, indented XML. Arrays become repeated elements and "@attr" keys become attributes. Free and runs in your browser.',
  },
  {
    slug: 'xml-to-json',
    answer:
      'XML to JSON converts XML into JSON using the browser\'s own XML parser. Attributes go under "@attr", element text under "#text", and elements that repeat become arrays. Badly formed XML is rejected with the parser\'s message instead of being guessed at.',
    whatHeading: 'How does XML map to JSON?',
    what: [
      { term: 'Elements', definition: 'Each child element becomes a key. An element with only text becomes a plain string, and one that appears several times becomes an array of values.' },
      { term: 'Attributes and text', definition: 'Attributes are collected in an "@attr" object. When an element has attributes or children as well as text, the text goes under "#text".' },
    ],
    why: [
      { h: 'Use XML feeds in modern code', x: 'Turn RSS feeds, SOAP responses or exported XML into JSON that JavaScript and most APIs handle easily.' },
      { h: 'Strict parsing', x: 'Unclosed tags and other mistakes are reported, so you never get JSON built from broken input.' },
      { h: 'Private', x: 'Nothing is uploaded.' },
    ],
    how: [
      { h: 'Paste XML into XML to JSON.', x: 'The example is a small book catalogue with attributes and repeated elements.' },
      { h: 'Choose whitespace handling.', x: 'By default runs of spaces and line breaks in text are collapsed to single spaces.' },
      { h: 'Copy or download the JSON.', x: 'It updates as you type.' },
    ],
    faqs: [
      { q: 'Are values converted to numbers?', a: 'No. XML text has no types, so every value stays a string. This keeps codes and leading zeros intact.' },
      { q: 'What about comments and CDATA?', a: 'Comments and processing instructions are dropped. CDATA sections are read as normal text.' },
      { q: 'What happens to namespaces?', a: 'Prefixed names such as dc:title are kept as written, and xmlns declarations appear with the other attributes.' },
    ],
    entities: ['XML', 'JSON', 'DOMParser', 'RSS', 'SOAP'],
    keywords: ['xml to json', 'convert xml to json', 'xml2json', 'xml parser online', 'xml json converter'],
    metaTitle: 'XML to JSON Converter: Attributes and Arrays',
    metaDescription: 'Convert XML to JSON with attributes under "@attr", text under "#text" and repeated elements as arrays. Strict, private and runs in your browser.',
  },
  {
    slug: 'csv-remove-duplicates',
    answer:
      'Remove Duplicate CSV Rows deletes repeated rows from a CSV, keeping the first of each. Compare whole rows, or one column such as email, and optionally ignore letter case and stray spaces so that "Ana@x.com " matches "ana@x.com".',
    whatHeading: 'What counts as a duplicate?',
    what: [
      { term: 'Whole row', definition: 'Two rows are duplicates when every cell matches. This removes exact repeats, such as a record exported twice.' },
      { term: 'By column', definition: 'Two rows are duplicates when one chosen column matches, such as the same email address with a different name spelling. The first row seen is kept.' },
    ],
    why: [
      { h: 'Clean a mailing list', x: 'Avoid sending the same person two emails by removing repeated addresses.' },
      { h: 'Merge exports safely', x: 'After joining several exports, drop the overlapping rows in one step.' },
      { h: 'Private', x: 'Contact lists are processed in this tab and never uploaded.' },
    ],
    how: [
      { h: 'Paste the CSV into Remove Duplicate CSV Rows.', x: 'The example contains one repeated row.' },
      { h: 'Choose how to compare.', x: 'Leave the column box empty for whole rows, or type a column name or number. Tick the option to ignore case and spaces.' },
      { h: 'Download the clean CSV.', x: 'The result keeps your header and the original order.' },
    ],
    faqs: [
      { q: 'Which copy is kept?', a: 'The first one, in the order of the file. Later copies are removed.' },
      { q: 'Does it change the remaining rows?', a: 'No. Ignoring case and spaces only affects the comparison; the kept rows are written exactly as they were.' },
      { q: 'What if my file has no header?', a: 'Untick the header option and refer to columns by number. The result keeps your original delimiter.' },
    ],
    entities: ['CSV', 'Deduplication', 'Mailing list', 'Data cleaning', 'Spreadsheet'],
    keywords: ['remove duplicates csv', 'dedupe csv', 'csv remove duplicate rows', 'unique rows csv', 'remove duplicate emails'],
    metaTitle: 'Remove Duplicate Rows from CSV by Row or Column',
    metaDescription: 'Remove duplicate rows from a CSV by whole row or by one column such as email, ignoring case and spaces if you like. Private, runs in your browser.',
  },
  {
    slug: 'csv-column-extractor',
    answer:
      'CSV Column Extractor keeps only the columns you list from a CSV, in the order you list them. Refer to columns by header name or by number, so you can drop, pick and rearrange columns in one step without opening a spreadsheet.',
    whatHeading: 'How do you choose columns?',
    what: [
      { term: 'By name', definition: 'Type header names separated by commas, such as email, name. Matching ignores letter case if there is no exact match.' },
      { term: 'By number', definition: 'Type positions such as 3, 1, where 1 is the first column. Useful when the file has no header row.' },
    ],
    why: [
      { h: 'Share only what is needed', x: 'Send a supplier the order numbers and addresses, not your customers\' phone numbers.' },
      { h: 'Match an import format', x: 'Rearrange columns into the exact order another system expects.' },
      { h: 'Private', x: 'Nothing leaves your browser.' },
    ],
    how: [
      { h: 'Paste the CSV into CSV Column Extractor.', x: 'The delimiter is detected for you.' },
      { h: 'List the columns to keep.', x: 'Names or numbers, separated by commas, in the order you want them.' },
      { h: 'Download the result.', x: 'The table updates as you type.' },
    ],
    faqs: [
      { q: 'Can I include a column twice?', a: 'Yes. List it twice and it appears twice.' },
      { q: 'What if a name matches no column?', a: 'You see a message listing every column with its number, so you can correct the name.' },
      { q: 'What if a header is itself a number?', a: 'Names are matched first, so a column headed 2024 is found by its name before the number is read as a position.' },
    ],
    entities: ['CSV', 'Columns', 'Data export', 'Spreadsheet', 'Data minimisation'],
    keywords: ['extract columns from csv', 'csv select columns', 'reorder csv columns', 'remove columns from csv', 'csv column extractor'],
    metaTitle: 'CSV Column Extractor: Pick and Reorder Columns',
    metaDescription: 'Keep only the CSV columns you need, chosen by name or number and in the order you list them. Free, quick and runs privately in your browser.',
  },
  {
    slug: 'csv-to-sql',
    answer:
      'CSV to SQL turns a CSV with a header row into SQL: a CREATE TABLE statement with column types worked out from the data, and INSERT statements with quotes escaped. Choose PostgreSQL and SQLite, MySQL or SQL Server style.',
    whatHeading: 'How are column types chosen?',
    what: [
      { term: 'Type inference', definition: 'A column becomes INTEGER (or BIGINT) if every filled cell is a whole number, DECIMAL with the right precision if they are decimals, BOOLEAN for true and false, DATE for YYYY-MM-DD, and VARCHAR or TEXT otherwise.' },
      { term: 'Safe values', definition: 'Single quotes in text are doubled, empty cells become NULL, and identifiers are quoted the way your database expects, so names with spaces work.' },
    ],
    why: [
      { h: 'Load a spreadsheet into a database', x: 'Get a script you can run in psql, the MySQL client, SQL Server Management Studio or a SQLite shell.' },
      { h: 'Escaping done right', x: 'Names such as O\'Neil, and backslashes in MySQL, are escaped so the script runs and the data arrives intact.' },
      { h: 'Private', x: 'Your data is turned into SQL in this tab.' },
    ],
    how: [
      { h: 'Paste the CSV into CSV to SQL.', x: 'The first row must be the column names.' },
      { h: 'Set the table name and database.', x: 'Choose how many rows go in each INSERT; more is faster to load.' },
      { h: 'Copy or download the script.', x: 'Review the CREATE TABLE types, then run it.' },
    ],
    faqs: [
      { q: 'Can I trust the inferred types?', a: 'They fit the data you pasted. If a column will later hold longer text or other values, widen the type in the CREATE TABLE before running it.' },
      { q: 'Is there a primary key?', a: 'No. Add one to the CREATE TABLE if your table needs it.' },
      { q: 'How many rows per INSERT should I use?', a: 'One is the most compatible. A few hundred loads much faster. SQL Server accepts at most 1000 rows in one VALUES list.' },
    ],
    entities: ['SQL', 'PostgreSQL', 'MySQL', 'SQLite', 'Microsoft SQL Server'],
    keywords: ['csv to sql', 'csv to sql insert', 'csv to mysql', 'csv to postgresql', 'generate insert statements from csv'],
    metaTitle: 'CSV to SQL: CREATE TABLE and INSERT Statements',
    metaDescription: 'Turn CSV into SQL with a CREATE TABLE using inferred types and safely escaped INSERTs for PostgreSQL, MySQL, SQLite or SQL Server. In your browser.',
  },
  {
    slug: 'csv-to-markdown-table',
    answer:
      'CSV to Markdown Table converts CSV or cells copied from a spreadsheet into a Markdown table for GitHub, GitLab, docs and notes. Columns are lined up so the source is readable, pipes are escaped, and numbers can be right-aligned automatically.',
    whatHeading: 'What is a Markdown table?',
    what: [
      { term: 'Markdown table', definition: 'Rows written with | between cells and a line of dashes under the header. Colons in that line set alignment: :--- left, :---: centre, ---: right.' },
      { term: 'Escaping', definition: 'A | inside a cell would split it, so it is written as \\|. Line breaks inside a cell become <br>, which GitHub renders as a new line.' },
    ],
    why: [
      { h: 'Paste straight from a spreadsheet', x: 'Copying cells from Excel or Google Sheets gives tab-separated text, which is detected automatically.' },
      { h: 'Readable source', x: 'Padded columns make the table easy to edit later in a plain text editor.' },
      { h: 'Private', x: 'Nothing is uploaded.' },
    ],
    how: [
      { h: 'Paste data into CSV to Markdown Table.', x: 'CSV, semicolon or tab separated text all work.' },
      { h: 'Choose the alignment.', x: 'Automatic puts numbers on the right and text on the left.' },
      { h: 'Copy the Markdown.', x: 'Paste it into a README, issue, wiki page or note.' },
    ],
    faqs: [
      { q: 'Does it work on GitHub?', a: 'Yes. The output uses the GitHub Flavored Markdown table syntax, which most Markdown editors and static site generators also support.' },
      { q: 'Why line up the columns?', a: 'It only affects how the source looks. Turn it off for shorter output; the rendered table is the same.' },
      { q: 'What if my data has no header?', a: 'Untick the header option and the columns are titled Column 1, Column 2 and so on, because Markdown tables need a header row.' },
    ],
    entities: ['Markdown', 'GitHub Flavored Markdown', 'CSV', 'README', 'Documentation'],
    keywords: ['csv to markdown table', 'markdown table generator', 'excel to markdown', 'csv to md', 'github markdown table'],
    metaTitle: 'CSV to Markdown Table Generator with Alignment',
    metaDescription: 'Convert CSV or spreadsheet cells into a neat Markdown table for GitHub and docs, with column alignment and escaped pipes. Runs in your browser.',
  },
  {
    slug: 'json-to-typescript',
    answer:
      'JSON to TypeScript generates TypeScript interfaces from a JSON example. Nested objects get their own named interfaces, items in arrays are merged into one shape, and a field missing from some items is marked optional. Paste a sample API response and copy the types.',
    whatHeading: 'How are types inferred?',
    what: [
      { term: 'Merging array items', definition: 'Every object in an array is looked at, not just the first. Fields that appear in some items but not others become optional (name?: string), and a field with mixed values becomes a union such as string | null.' },
      { term: 'Naming', definition: 'Interfaces are named after their key, in PascalCase and made singular for arrays, so "users": [...] gives interface User. Clashing names get a number.' },
    ],
    why: [
      { h: 'Type an API in seconds', x: 'Paste a real response and get a starting point for your client code.' },
      { h: 'Catches optional fields', x: 'Because all items are merged, rare fields are not missed and are correctly marked optional.' },
      { h: 'Private', x: 'Responses with real data stay in your browser.' },
    ],
    how: [
      { h: 'Paste a JSON sample into JSON to TypeScript.', x: 'The more varied the sample, the more accurate the types.' },
      { h: 'Name the root type.', x: 'Choose whether to add export.' },
      { h: 'Copy the interfaces.', x: 'Paste them into a .ts file and refine names or unions as needed.' },
    ],
    faqs: [
      { q: 'Why is a field typed null?', a: 'Every value seen for it was null, so its real type cannot be known from the sample. Replace null with the type you expect, such as string | null.' },
      { q: 'What does unknown[] mean?', a: 'The array was empty in every sample, so there was nothing to infer from.' },
      { q: 'Are date strings typed as Date?', a: 'No. JSON has no date type, so they are typed string, which is what the parsed JSON actually contains.' },
    ],
    entities: ['TypeScript', 'JSON', 'Interface', 'Type inference', 'REST API'],
    keywords: ['json to typescript', 'json to ts interface', 'typescript interface generator', 'json to type', 'generate types from json'],
    metaTitle: 'JSON to TypeScript Interface Generator',
    metaDescription: 'Generate TypeScript interfaces from JSON. Array items are merged and fields missing from some items become optional. Free and runs in your browser.',
  },
  {
    slug: 'mock-data-generator',
    answer:
      'Mock Data Generator makes realistic fake rows for testing and demos: names, emails, phone numbers, cities with matching countries, companies, job titles, dates, prices, true or false values and UUIDs. Get up to 10,000 rows as CSV or JSON, repeatable from a seed.',
    whatHeading: 'What is mock data?',
    what: [
      { term: 'Mock data', definition: 'Invented records shaped like real ones, used to fill a database, test an import or show a design without exposing real people\'s details.' },
      { term: 'Seed', definition: 'A number that fixes the random sequence. The same seed, row count and columns always give exactly the same rows, which keeps tests repeatable.' },
    ],
    why: [
      { h: 'Safe to share', x: 'Emails use the reserved example.com domains and phone numbers use the 555-01xx range set aside for fiction, so nothing reaches a real person.' },
      { h: 'Consistent rows', x: 'Each row is one person: the email matches the name, and the city matches the country.' },
      { h: 'Made in your browser', x: 'No sign-up and no server; the data is generated on your computer.' },
    ],
    how: [
      { h: 'Set the rows in Mock Data Generator.', x: 'Choose from 1 to 10,000.' },
      { h: 'Tick the columns you need.', x: 'Pick CSV or JSON, and tick Repeatable to set a seed.' },
      { h: 'Generate and download.', x: 'Press Generate data, then download the CSV or copy the JSON.' },
    ],
    faqs: [
      { q: 'Are the names and emails real?', a: 'No. Names are combined at random from a small built-in list, and every email address is on a domain reserved for examples.' },
      { q: 'Can I get the same data again?', a: 'Yes. Tick Repeatable and use the same seed, row count and columns.' },
      { q: 'What range do dates and prices use?', a: 'Dates fall between 1 January 2020 and 31 December 2025. Prices run from 0.99 to 999.99 with two decimals.' },
    ],
    entities: ['Test data', 'CSV', 'JSON', 'UUID', 'Seeded random number generator'],
    keywords: ['mock data generator', 'fake data generator', 'dummy data', 'test data generator', 'random csv data'],
    metaTitle: 'Mock Data Generator: Fake CSV and JSON Test Data',
    metaDescription: 'Generate realistic fake test data with names, emails, phones, cities, dates, prices and UUIDs as CSV or JSON. Repeatable seeds. In your browser.',
  },
  {
    slug: 'statistics-calculator',
    answer:
      'Statistics Calculator gives the descriptive statistics of a list of numbers: count, sum, mean, median, mode, minimum, maximum, range, variance and standard deviation for both population and sample, quartiles and the interquartile range. Paste numbers separated by commas, spaces or lines.',
    whatHeading: 'Population or sample?',
    what: [
      { term: 'Population statistics', definition: 'Use these when your numbers are the whole group you care about. Variance divides the squared differences from the mean by the count, n.' },
      { term: 'Sample statistics', definition: 'Use these when your numbers are a sample from a larger group. Variance divides by n - 1, which corrects the tendency of a sample to understate spread.' },
    ],
    why: [
      { h: 'Everything at once', x: 'All the common measures in one place, updated as you type or paste.' },
      { h: 'Matches Excel', x: 'Quartiles use linear interpolation, the same method as QUARTILE.INC, so results agree with your spreadsheet.' },
      { h: 'Forgiving input', x: 'Currency signs and percent signs are ignored, and anything that is not a number is skipped and listed.' },
    ],
    how: [
      { h: 'Paste your numbers into Statistics Calculator.', x: 'Separate them with commas, spaces, semicolons or new lines, or paste a spreadsheet column.' },
      { h: 'Say what a comma means.', x: 'If you write decimals as 1,5, switch the comma setting to decimal mark.' },
      { h: 'Read the results.', x: 'Each value has a copy button.' },
    ],
    faqs: [
      { q: 'Why is the sample standard deviation "not defined"?', a: 'With a single number there is no spread to estimate, because it divides by n - 1, which is zero.' },
      { q: 'What if there are several modes?', a: 'All values that share the highest count are listed. If every value appears once, there is no mode.' },
      { q: 'Can I paste numbers with thousands separators?', a: 'No. Remove separators such as 1,000 first, because the comma would be read as a break between two numbers.' },
    ],
    entities: ['Standard deviation', 'Variance', 'Median', 'Interquartile range', 'Microsoft Excel'],
    keywords: ['statistics calculator', 'standard deviation calculator', 'mean median mode calculator', 'variance calculator', 'quartile calculator'],
    metaTitle: 'Statistics Calculator: Mean, SD, Variance, Quartiles',
    metaDescription: 'Paste numbers to get mean, median, mode, range, population and sample variance and standard deviation, quartiles and IQR. Free, in your browser.',
  },
  {
    slug: 'json-diff',
    answer:
      'JSON Diff compares two JSON documents by structure, not by text, and lists every value that was added, removed or changed, with its path such as $.address.city and the old and new values. Key order and formatting differences are ignored.',
    whatHeading: 'What is a structural diff?',
    what: [
      { term: 'Structural comparison', definition: 'Both documents are parsed first, then compared value by value. Reordered keys or different indentation are not reported, only real changes in the data.' },
      { term: 'Paths', definition: 'Each change is located with a path like $.items[2].price, where $ is the top, .name is a key and [2] is the third item of an array.' },
    ],
    why: [
      { h: 'See what an API changed', x: 'Compare yesterday\'s response with today\'s and find the one field that moved.' },
      { h: 'Review config edits', x: 'Check exactly which settings differ between two environments.' },
      { h: 'Private', x: 'Both documents stay in your browser.' },
    ],
    how: [
      { h: 'Paste both documents into JSON Diff.', x: 'The original on the left, the changed one on the right.' },
      { h: 'Read the list of changes.', x: 'Each row says added, removed or changed, with the path and the values.' },
      { h: 'Download the report.', x: 'Save the list as a CSV to share or keep.' },
    ],
    faqs: [
      { q: 'How are arrays compared?', a: 'Item by item, by position. If an item is inserted at the start, the items after it are reported as changed, because their positions moved.' },
      { q: 'Is 1 the same as 1.0?', a: 'Yes. Both parse to the same number, so no change is reported.' },
      { q: 'What if one document is invalid?', a: 'The message says which one, and the line and column of the problem.' },
    ],
    entities: ['JSON', 'Diff', 'JSONPath', 'API testing', 'Configuration'],
    keywords: ['json diff', 'compare json', 'json compare online', 'json difference', 'diff two json files'],
    metaTitle: 'JSON Diff: Compare Two JSON Documents by Structure',
    metaDescription: 'Compare two JSON documents and list every added, removed and changed value with its path and old and new values. Private, runs in your browser.',
  },
]
