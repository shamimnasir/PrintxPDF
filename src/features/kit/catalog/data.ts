import type { ToolMeta } from '../../pdf/toolsMeta'

// Listing only. Logic lives in specs/data.ts.
const t = (slug: string, name: string, short: string, description: string, icon: string, tags: string[], accept = ''): ToolMeta => ({
  slug,
  name,
  short,
  description,
  icon,
  category: 'data',
  status: 'real',
  accept,
  custom: 'kit',
  tags,
})

const SHEETS = '.xlsx,.xls,.xlsm,.xlsb,.ods,.csv'

const TOOLS: ToolMeta[] = [
  t('json-formatter', 'JSON Formatter', 'Beautify or minify JSON', 'Pretty-print JSON with 2 spaces, 4 spaces or tabs, or squeeze it onto one line. Sort keys if you like. Errors point to the exact line and column.', '{}', ['json beautifier', 'pretty print json', 'json minifier', 'format json', 'json prettifier']),
  t('json-validator', 'JSON Validator', 'Check JSON and find the error', 'Check whether JSON is valid. If it is not, see the line, the column and the exact spot where it breaks, with a plain explanation.', '✓', ['json lint', 'jsonlint', 'validate json', 'json checker', 'json syntax error']),
  t('json-to-csv', 'JSON to CSV', 'Turn a JSON array into a table', 'Convert an array of JSON objects into a CSV table. Nested fields become dot-path columns such as address.city.', '⇢', ['json to excel', 'json to table', 'convert json to csv', 'flatten json']),
  t('csv-to-json', 'CSV to JSON', 'Turn a CSV into JSON objects', 'Convert CSV to JSON, with quoted fields, line breaks in cells and the delimiter detected for you. Numbers and true/false can become real JSON types.', '⇠', ['convert csv to json', 'csv parser', 'csv to array', 'tsv to json']),
  t('csv-viewer', 'CSV Viewer', 'See a CSV as a table', 'Paste CSV and see it as a clean table, with counts of rows, columns, empty cells and duplicates, and a summary of every column.', '▦', ['csv reader', 'open csv online', 'view csv file', 'csv table viewer']),
  t('excel-to-csv', 'Excel to CSV', 'Save sheets as CSV files', 'Convert an Excel or OpenDocument spreadsheet to CSV. Take the first sheet, or every sheet as its own CSV file.', 'X→', ['xlsx to csv', 'xls to csv', 'ods to csv', 'convert excel to csv'], SHEETS),
  t('csv-to-excel', 'CSV to Excel', 'Make an .xlsx from CSV', 'Turn CSV text into a real Excel .xlsx file, with numbers stored as numbers so formulas and sorting work.', '→X', ['csv to xlsx', 'convert csv to excel', 'csv to spreadsheet']),
  t('excel-to-json', 'Excel to JSON', 'Spreadsheet rows as JSON', 'Convert Excel or OpenDocument sheets into JSON, one object per row keyed by the header, for one sheet or all of them.', 'X{', ['xlsx to json', 'xls to json', 'spreadsheet to json', 'convert excel to json'], SHEETS),
  t('json-to-yaml', 'JSON to YAML', 'Convert JSON to YAML', 'Convert JSON to clean YAML. Strings are quoted only where YAML needs it, and multi-line text becomes a readable block.', 'Y', ['convert json to yaml', 'json to yml', 'yaml generator']),
  t('yaml-to-json', 'YAML to JSON', 'Convert YAML to JSON', 'Convert YAML to JSON: maps, lists, nesting, comments, quoted strings, block text and inline [lists] and {maps}. Problems are reported by line.', '{Y', ['yml to json', 'convert yaml to json', 'yaml parser', 'yaml validator']),
  t('json-to-xml', 'JSON to XML', 'Convert JSON to XML', 'Convert JSON to indented XML. Keys under "@attr" become attributes and "#text" becomes element text.', '<>', ['convert json to xml', 'json2xml']),
  t('xml-to-json', 'XML to JSON', 'Convert XML to JSON', 'Convert XML to JSON. Attributes go under "@attr", text under "#text", and repeated elements become arrays.', '{<', ['convert xml to json', 'xml2json', 'xml parser']),
  t('csv-remove-duplicates', 'Remove Duplicate CSV Rows', 'Drop repeated rows from a CSV', 'Remove duplicate rows from a CSV, comparing whole rows or one column such as email. Optionally ignore case and stray spaces.', '≠', ['dedupe csv', 'remove duplicates', 'unique rows', 'csv deduplicate']),
  t('csv-column-extractor', 'CSV Column Extractor', 'Keep and reorder columns', 'Pull chosen columns out of a CSV by name or number, in the order you list them.', '⫴', ['extract columns', 'csv select columns', 'reorder csv columns', 'remove csv columns']),
  t('csv-to-sql', 'CSV to SQL', 'CREATE TABLE and INSERTs', 'Turn CSV into SQL: a CREATE TABLE with column types worked out from the data, and INSERT statements with quotes escaped safely.', 'SQL', ['csv to sql insert', 'csv to mysql', 'csv to postgres', 'csv to sqlite', 'generate insert statements']),
  t('csv-to-markdown-table', 'CSV to Markdown Table', 'Make a Markdown table', 'Convert CSV or spreadsheet rows into a neat Markdown table for GitHub, docs and notes, with column alignment.', 'M|', ['markdown table generator', 'csv to md', 'github table', 'excel to markdown']),
  t('json-to-typescript', 'JSON to TypeScript', 'Interfaces from a JSON sample', 'Generate TypeScript interfaces from a JSON example. Array items are merged, and fields missing from some items are marked optional.', 'TS', ['json to ts', 'json to interface', 'typescript type generator', 'quicktype']),
  t('mock-data-generator', 'Mock Data Generator', 'Fake test data as CSV or JSON', 'Generate realistic fake rows for testing: names, emails, phones, cities, companies, dates, prices and UUIDs, as CSV or JSON. Can repeat exactly from a seed.', '🎲', ['fake data generator', 'test data', 'dummy data', 'sample csv', 'random data generator']),
  t('statistics-calculator', 'Statistics Calculator', 'Mean, median, SD and quartiles', 'Paste a list of numbers to get the count, sum, mean, median, mode, range, variance, standard deviation, quartiles and IQR.', 'σ', ['standard deviation calculator', 'mean median mode', 'variance calculator', 'quartile calculator', 'descriptive statistics']),
  t('json-diff', 'JSON Diff', 'Compare two JSON documents', 'Compare two JSON documents by structure and list every added, removed and changed value with its path.', '±', ['compare json', 'json compare', 'json difference', 'diff json online']),
]

export default TOOLS
