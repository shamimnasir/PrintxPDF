import { describe, expect, it } from 'vitest'
import {
  csvField,
  csvToSql,
  dedupeRows,
  detectDelimiter,
  flatten,
  fmtNum,
  formatJsonText,
  inferSqlType,
  jsonDiff,
  jsonToTable,
  jsonToTs,
  jsonToXml,
  lineCol,
  locateJsonError,
  markdownTable,
  mockRows,
  parseCsv,
  parseJson,
  parseNumbers,
  parseYaml,
  pickColumns,
  quantile,
  readTable,
  singular,
  SPECS,
  sqlLiteral,
  stats,
  toCsv,
  toYaml,
  typedValue,
  uniqueHeaders,
  xmlToJson,
  yamlNeedsQuotes,
} from '../specs/data'
import catalog from '../catalog/data'

const run = (slug: string, ctx: Partial<{ text: string; text2: string; opts: Record<string, string | number | boolean> }>) => {
  const spec = SPECS.find((s) => s.slug === slug)!
  const defaults = Object.fromEntries((spec.fields || []).map((f) => [f.key, f.default]))
  return spec.run({ text: ctx.text ?? '', text2: ctx.text2 ?? '', files: [], opts: { ...defaults, ...ctx.opts } })
}

describe('data specs', () => {
  it('has a spec for every listed tool and a listing for every spec', () => {
    expect(SPECS.map((s) => s.slug).sort()).toEqual(catalog.map((t) => t.slug).sort())
    for (const t of catalog) expect(t.category).toBe('data')
  })

  it('locates JSON errors by line and column', () => {
    const bad = '{\n  "a": 1,\n  "b": [1, 2,],\n}'
    const e = locateJsonError(bad)!
    expect(lineCol(bad, e.pos)).toEqual({ line: 3, col: 14 })
    expect(e.message).toMatch(/Trailing comma/)
    expect(locateJsonError('{"a":1}')).toBeNull()
    expect(locateJsonError("{'a':1}")!.message).toMatch(/double quotes/)
    expect(locateJsonError('[1] x')!.message).toMatch(/after the end/)
    expect(locateJsonError('{"a": 01}')!.message).toMatch(/Invalid number/)
    expect(() => parseJson('{"a":}')).toThrow(/Line 1, column 6/)
  })

  it('formats JSON and keeps numbers exactly as written', () => {
    expect(formatJsonText('{"b":1,"a":[1,2]}', '2', true)).toBe('{\n  "a": [\n    1,\n    2\n  ],\n  "b": 1\n}')
    expect(formatJsonText('{ "a" : 1 }', 'min')).toBe('{"a":1}')
    expect(formatJsonText('{"id":12345678901234567890,"p":1.50,"e":1E5,"s":"x: 1, 2"}', 'min')).toBe('{"id":12345678901234567890,"p":1.50,"e":1E5,"s":"x: 1, 2"}')
    expect(formatJsonText('[1]', 'tab')).toBe('[\n\t1\n]')
    expect(() => formatJsonText('{"a": 1,}', '2')).toThrow(/Line 1/)
  })

  it('parses CSV per RFC 4180', () => {
    expect(parseCsv('a,b\r\n"x, y","he said ""hi"""\n"multi\nline",2\n')).toEqual([
      ['a', 'b'],
      ['x, y', 'he said "hi"'],
      ['multi\nline', '2'],
    ])
    expect(parseCsv('a,,c\n\n1,2,')).toEqual([
      ['a', '', 'c'],
      ['1', '2', ''],
    ])
    expect(parseCsv('\ufeffa;b', ';')).toEqual([['a', 'b']])
    expect(() => parseCsv('a,"b\nc')).toThrow(/line 1/)
  })

  it('detects the delimiter', () => {
    expect(detectDelimiter('a;b;c\n1;2,5;3')).toBe(';')
    expect(detectDelimiter('a\tb\n1\t2')).toBe('\t')
    expect(detectDelimiter('a|b|c\n1|2|3')).toBe('|')
    expect(detectDelimiter('a,b\n"1;2",3')).toBe(',')
  })

  it('writes CSV fields and headers safely', () => {
    expect(csvField('a,b')).toBe('"a,b"')
    expect(csvField('say "x"')).toBe('"say ""x"""')
    expect(csvField('plain')).toBe('plain')
    expect(toCsv([['a', 'b;c']], ';')).toBe('a;"b;c"')
    expect(uniqueHeaders(['a', '', 'a', 'a_2'])).toEqual(['a', 'column_2', 'a_2', 'a_2_2'])
  })

  it('types CSV values carefully', () => {
    expect(typedValue('42')).toBe(42)
    expect(typedValue('-1.5')).toBe(-1.5)
    expect(typedValue('007')).toBe('007')
    expect(typedValue('12345678901234567890')).toBe('12345678901234567890')
    expect(typedValue('TRUE')).toBe(true)
    expect(typedValue('')).toBeNull()
    expect(typedValue('1,5')).toBe('1,5')
  })

  it('converts CSV to JSON objects end to end', async () => {
    const out = await run('csv-to-json', { text: 'name,age,ok\nAna,31,true\n"Lee, J",,false' })
    expect(out.type === 'text' && JSON.parse(out.text)).toEqual([
      { name: 'Ana', age: 31, ok: true },
      { name: 'Lee, J', age: null, ok: false },
    ])
  })

  it('flattens JSON into table rows', () => {
    expect(flatten({ a: { b: 1, c: [true, null] }, d: {} })).toEqual({ 'a.b': '1', 'a.c.0': 'true', 'a.c.1': '', d: '{}' })
    const t = jsonToTable([{ id: 1, x: { y: 2 } }, { id: 2, z: 'q' }])
    expect(t.head).toEqual(['id', 'x.y', 'z'])
    expect(t.body).toEqual([
      ['1', '2', ''],
      ['2', '', 'q'],
    ])
    expect(jsonToTable([1, 'a']).head).toEqual(['value'])
  })

  it('writes YAML that reads back the same', () => {
    const v = { name: 'x', n: 1, yes: 'yes', num: '012', empty: '', list: [1, { a: 'b', c: [] }], nested: { deep: { k: null } }, text: 'line 1\nline 2\n', colon: 'a: b', hash: 'a #b', lead: ' sp' }
    const y = toYaml(v)
    expect(y).toContain('"yes": "yes"')
    expect(y).toContain('num: "012"')
    expect(y).toContain('text: |\n  line 1\n  line 2')
    expect(y).toContain('- a: b\n    c: []')
    expect(parseYaml(y)).toEqual(v)
    expect(yamlNeedsQuotes('true')).toBe(true)
    expect(yamlNeedsQuotes('1.5')).toBe(true)
    expect(yamlNeedsQuotes('- x')).toBe(true)
    expect(yamlNeedsQuotes('hello world')).toBe(false)
    expect(toYaml([[1, 2], []])).toBe('- - 1\n  - 2\n- []\n')
  })

  it('reads the common YAML subset', () => {
    const y = `# comment
name: billing   # trailing comment
version: 2.4.1
count: 3
ratio: 0.5
on: true
nothing: ~
quoted: "a \\"b\\" \\n c"
single: 'it''s'
url: http://example.com:8080/x
ports: [8080, 9090]
map: {a: 1, b: [x, y]}
owner:
  team: payments
list:
- a
- b
env:
  - name: X
    value: "1"
  - name: Y
lit: |
  one
  two

fold: >-
  folded
  text

  para
`
    expect(parseYaml(y)).toEqual({
      name: 'billing',
      version: '2.4.1',
      count: 3,
      ratio: 0.5,
      on: true,
      nothing: null,
      quoted: 'a "b" \n c',
      single: "it's",
      url: 'http://example.com:8080/x',
      ports: [8080, 9090],
      map: { a: 1, b: ['x', 'y'] },
      owner: { team: 'payments' },
      list: ['a', 'b'],
      env: [{ name: 'X', value: '1' }, { name: 'Y' }],
      lit: 'one\ntwo\n',
      fold: 'folded text\npara',
    })
    expect(parseYaml('- - 1\n  - 2\n- x')).toEqual([[1, 2], 'x'])
    expect(parseYaml('')).toBeNull()
    expect(parseYaml('---\na: 1\n...')).toEqual({ a: 1 })
    expect(parseYaml('a: [1,\n  2]\n')).toEqual({ a: [1, 2] })
    expect(parseYaml('a: one\n  two\n')).toEqual({ a: 'one two' })
  })

  it('reads real-world YAML shapes', () => {
  const k8s = `apiVersion: apps/v1\r\nkind: Deployment\r\nmetadata:\r\n  name: web\r\n  labels: {app: web}\r\nspec:\r\n  template:\r\n    spec:\r\n      containers:\r\n      - name: web\r\n        image: "nginx:1.25"\r\n        args:\r\n        - --port=80\r\n        # a comment between items\r\n        - --verbose\r\n        env:\r\n          - {name: A, value: "1"}\r\n      - name: side\r\n        ports: []\r\n`
  expect(parseYaml(k8s)).toEqual({ apiVersion: 'apps/v1', kind: 'Deployment', metadata: { name: 'web', labels: { app: 'web' } }, spec: { template: { spec: { containers: [ { name: 'web', image: 'nginx:1.25', args: ['--port=80', '--verbose'], env: [{ name: 'A', value: '1' }] }, { name: 'side', ports: [] } ] } } } })
  expect(parseYaml('"a: b": 1\n\'c\': [ ]\nd:\ne: x')).toEqual({ 'a: b': 1, c: [], d: null, e: 'x' })
  expect(parseYaml('a:\n  - |\n    x\n    y\n  - z')).toEqual({ a: ['x\ny\n', 'z'] })
  expect(parseYaml('key: value with # not comment#x')).toEqual({ key: 'value with' })
  expect(parseYaml("msg: don't stop")).toEqual({ msg: "don't stop" })
  expect(parseYaml('t: 12:30\nneg: -5\nhex: 0x1F\nf: 1e3')).toEqual({ t: '12:30', neg: -5, hex: 31, f: 1000 })
  const round = { a: [{ b: [1, { c: 'multi\nline' }] }, 'x'], 'key with: colon': ['- dash', '#hash', '', null] }
  expect(parseYaml(toYaml(round))).toEqual(round)
  expect(parseYaml('just a string')).toBe('just a string')
  expect(parseYaml('[1, 2]')).toEqual([1, 2])
  })

  it('refuses unsupported YAML with the line number', () => {
    expect(() => parseYaml('a: 1\nb: &x 2')).toThrow(/Line 2: anchors/)
    expect(() => parseYaml('a: *x')).toThrow(/aliases/)
    expect(() => parseYaml('a: 1\na: 2')).toThrow(/Line 2: the key "a" appears twice/)
    expect(() => parseYaml('a: 1\n---\nb: 2')).toThrow(/more than one YAML document/)
    expect(() => parseYaml('a:\n\tb: 1')).toThrow(/tabs/)
    expect(() => parseYaml('a: 1\n  b: 2')).toThrow(/Line 2/)
    expect(() => parseYaml('a: "open')).toThrow(/not closed/)
  })

  it('converts JSON to XML and back', () => {
    const xml = jsonToXml({ book: { '@attr': { id: 'b1' }, title: 'A & B', author: ['X', 'Y'], price: { '@attr': { cur: 'USD' }, '#text': 5 } } })
    expect(xml).toBe('<?xml version="1.0" encoding="UTF-8"?>\n<book id="b1">\n  <title>A &amp; B</title>\n  <author>X</author>\n  <author>Y</author>\n  <price cur="USD">5</price>\n</book>\n')
    expect(xmlToJson(xml)).toEqual({ book: { '@attr': { id: 'b1' }, title: 'A & B', author: ['X', 'Y'], price: { '@attr': { cur: 'USD' }, '#text': '5' } } })
    expect(jsonToXml([1, 2], 'list', 'n', false)).toBe('<list>\n  <n>1</n>\n  <n>2</n>\n</list>\n')
    expect(jsonToXml({ '1 bad key': '' }, 'r', 'i', false)).toBe('<_1_bad_key/>\n')
    expect(() => xmlToJson('<a><b></a>')).toThrow(/not well-formed/)
  })

  it('removes duplicate rows by row or column', () => {
    const head = ['id', 'email']
    const body = [
      ['1', 'a@x.com'],
      ['2', 'A@x.com '],
      ['1', 'a@x.com'],
    ]
    expect(dedupeRows(head, body, '', false).removed).toBe(1)
    expect(dedupeRows(head, body, 'email', true).kept).toEqual([['1', 'a@x.com']])
    expect(dedupeRows(head, body, '1', false).removed).toBe(1)
    expect(() => dedupeRows(head, body, 'nope', false)).toThrow(/no column/)
  })

  it('picks and reorders columns', () => {
    expect(pickColumns(['a', 'b', 'c'], 'c, 1, B')).toEqual([2, 0, 1])
    expect(() => pickColumns(['a'], 'z')).toThrow(/no column/)
  })

  it('builds SQL with inferred types and escaping', () => {
    expect(inferSqlType(['1', '2', '']).sql('ansi')).toBe('INTEGER')
    expect(inferSqlType(['1.25', '10.5']).sql('ansi')).toBe('DECIMAL(4, 2)')
    expect(inferSqlType(['true', 'FALSE']).sql('mssql')).toBe('BIT')
    expect(inferSqlType(['2024-01-02']).sql('ansi')).toBe('DATE')
    expect(inferSqlType(['x']).sql('ansi')).toBe('VARCHAR(50)')
    expect(sqlLiteral("O'Brien \\ x", 'text', 'mysql')).toBe("'O''Brien \\\\ x'")
    const sql = csvToSql(['id', 'name'], [['1', "O'Neil"], ['2', '']], 'people', 'ansi', 1, true)
    expect(sql).toBe('CREATE TABLE "people" (\n  "id" INTEGER,\n  "name" VARCHAR(50)\n);\n\nINSERT INTO "people" ("id", "name") VALUES (1, \'O\'\'Neil\');\nINSERT INTO "people" ("id", "name") VALUES (2, NULL);\n')
    expect(csvToSql(['a'], [['1'], ['2']], 't', 'mysql', 10, false)).toBe('INSERT INTO `t` (`a`) VALUES\n  (1),\n  (2);\n')
  })

  it('builds Markdown tables', () => {
    expect(markdownTable(['Name', 'Qty'], [['Pen | blue', '3'], ['Ink', '12']], 'auto')).toBe('| Name        | Qty |\n| :---------- | --: |\n| Pen \\| blue |   3 |\n| Ink         |  12 |\n')
    expect(markdownTable(['a'], [['b']], 'none', false)).toBe('| a |\n| --- |\n| b |\n')
  })

  it('infers TypeScript interfaces', () => {
    const ts = jsonToTs({ id: 1, tags: ['a'], users: [{ name: 'A', age: 3 }, { name: 'B', email: null }], 'bad-key': true }, 'Root')
    expect(ts).toBe(
      'export interface Root {\n  id: number\n  tags: string[]\n  users: User[]\n  "bad-key": boolean\n}\n\nexport interface User {\n  name: string\n  age?: number\n  email?: null\n}\n',
    )
    expect(jsonToTs([1, 'a'], 'List', false)).toBe('type List = (string | number)[]\n')
    expect(jsonToTs([], 'X')).toBe('export type X = unknown[]\n')
    expect(singular('categories')).toBe('category')
    expect(singular('boxes')).toBe('box')
    expect(singular('status')).toBe('status')
  })

  it('generates repeatable mock data', () => {
    const a = mockRows(5, ['id', 'full_name', 'email', 'phone', 'uuid', 'date', 'price'], 7)
    expect(mockRows(5, ['id', 'full_name', 'email', 'phone', 'uuid', 'date', 'price'], 7)).toEqual(a)
    expect(mockRows(5, ['id', 'full_name'], 8)).not.toEqual(mockRows(5, ['id', 'full_name'], 7))
    expect(a[4].id).toBe(5)
    for (const r of a) {
      expect(String(r.email)).toMatch(/^[a-z]+\.[a-z]+\d+@example\.(com|org|net)$/)
      expect(String(r.phone)).toMatch(/^\(\d{3}\) 555-01\d\d$/)
      expect(String(r.uuid)).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
      expect(String(r.date)).toMatch(/^202[0-5]-\d\d-\d\d$/)
    }
  })

  it('computes statistics', () => {
    const s = stats([2, 4, 4, 4, 5, 5, 7, 9])
    expect(s.mean).toBe(5)
    expect(s.median).toBe(4.5)
    expect(s.mode).toEqual([4])
    expect(s.popSd).toBe(2)
    expect(fmtNum(s.sampleVariance)).toBe('4.57142857143')
    expect(s.q1).toBe(4)
    expect(s.q3).toBe(5.5)
    expect(s.iqr).toBe(1.5)
    expect(quantile([1, 2, 3, 4], 0.25)).toBe(1.75)
    expect(stats([3]).sampleSd).toBeNaN()
    expect(parseNumbers('1, 2; x 3\n$4 5%')).toEqual({ nums: [1, 2, 3, 4, 5], bad: ['x'] })
    expect(parseNumbers('1,5 2,25', true).nums).toEqual([1.5, 2.25])
  })

  it('diffs JSON structurally', () => {
    expect(jsonDiff({ a: 1, b: { c: [1, 2] }, d: 'x' }, { a: 2, b: { c: [1] }, e: true, 'f g': 1 })).toEqual([
      { kind: 'changed', path: '$.a', before: 1, after: 2 },
      { kind: 'removed', path: '$.b.c[1]', before: 2 },
      { kind: 'removed', path: '$.d', before: 'x' },
      { kind: 'added', path: '$.e', after: true },
      { kind: 'added', path: '$["f g"]', after: 1 },
    ])
    expect(jsonDiff([1], [1])).toEqual([])
    expect(jsonDiff({ a: [1] }, { a: { 0: 1 } })[0].kind).toBe('changed')
  })

  it('reads tables with and without a header', () => {
    const t = readTable('a;b\n1;2;3', { delimiter: 'auto', header: true })
    expect(t.head).toEqual(['a', 'b', 'column_3'])
    expect(t.body).toEqual([['1', '2', '3']])
    expect(readTable('1,2', { delimiter: ',', header: false }).head).toEqual(['Column 1', 'Column 2'])
  })

  it('round-trips CSV through a real .xlsx file', async () => {
    const made = await run('csv-to-excel', { text: 'name;qty;code\nPen;3;007\nInk;12;010', opts: { name: 'stock' } })
    expect(made.type).toBe('files')
    if (made.type !== 'files') return
    expect(made.files[0].name).toBe('stock.xlsx')
    const file = new File([await made.files[0].blob.arrayBuffer()], 'stock.xlsx')
    const spec = (slug: string) => SPECS.find((x) => x.slug === slug)!
    const csv = await spec('excel-to-csv').run({ text: '', text2: '', files: [file], opts: { sheets: 'first', delimiter: ',', bom: false } })
    expect(csv.type === 'files' && (await csv.files[0].blob.text())).toBe('name,qty,code\nPen,3,007\nInk,12,010')
    const json = await spec('excel-to-json').run({ text: '', text2: '', files: [file], opts: { sheets: 'first', header: true, blank: true } })
    expect(json.type === 'text' && JSON.parse(json.text)).toEqual([
      { name: 'Pen', qty: 3, code: '007' },
      { name: 'Ink', qty: 12, code: '010' },
    ])
    await expect(spec('excel-to-csv').run({ text: '', text2: '', files: [new File([new Uint8Array([1, 2, 3])], 'x.xlsx')], opts: { sheets: 'first' } })).rejects.toThrow(/not a valid XLSX/)
  })

  it('runs every live text spec on its own sample without failing', async () => {
    for (const spec of SPECS) {
      if (spec.input.kind === 'text' && spec.input.sample) await run(spec.slug, { text: spec.input.sample })
      if (spec.input.kind === 'two-texts' && spec.input.samples) await run(spec.slug, { text: spec.input.samples[0], text2: spec.input.samples[1] })
    }
    const v = await run('json-validator', { text: '{"a": [1,]}' })
    expect(v.type === 'text' && v.text).toMatch(/Line 1, column 10/)
  })
})
