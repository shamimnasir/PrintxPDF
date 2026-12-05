import { describe, expect, it } from 'vitest'
import * as d from '../specs/developer'
import catalog from '../catalog/developer'
import { KitError } from '../types'

const run = (slug: string, text: string, opts: Record<string, string | number | boolean> = {}) => d.SPECS.find((s) => s.slug === slug)!.run({ text, text2: '', files: [], opts })

describe('developer specs', () => {
  it('has a spec for every listed tool and a listing for every spec', () => {
    expect(d.SPECS.map((s) => s.slug).sort()).toEqual(catalog.map((t) => t.slug).sort())
    expect(catalog.every((t) => t.category === 'developer' && t.short.length <= 32)).toBe(true)
  })

  it('encodes and decodes Base64 with UTF-8 and the URL-safe alphabet', () => {
    expect(d.base64Encode('Hello')).toBe('SGVsbG8=')
    expect(d.base64Encode('é🚀')).toBe('w6nwn5qA')
    expect(d.base64Encode('??>', true)).toBe('Pz8-')
    expect(d.base64Decode('w6nwn5qA')).toBe('é🚀')
    expect(d.base64Decode('Pz8-')).toBe('??>')
    expect(d.base64Decode('SGVs\nbG8')).toBe('Hello')
    expect(() => d.base64Decode('*bad*')).toThrow(KitError)
    expect(() => d.base64Decode('/w==')).toThrow(/not readable text/)
  })

  it('URL-encodes values and whole URLs, and decodes', () => {
    expect(d.urlEncode('a b&c=d/é', 'component')).toBe('a%20b%26c%3Dd%2F%C3%A9')
    expect(d.urlEncode('https://x.io/a b?q=1&r=é', 'full')).toBe('https://x.io/a%20b?q=1&r=%C3%A9')
    expect(d.urlDecode('a+b%20c', true)).toBe('a b c')
    expect(d.urlDecode('a+b', false)).toBe('a+b')
    expect(() => d.urlDecode('100%')).toThrow(KitError)
  })

  it('encodes and decodes HTML entities', () => {
    expect(d.htmlEncode('<a href="x">Tom & Jerry</a>', 'minimal', 'named')).toBe('&lt;a href=&quot;x&quot;&gt;Tom &amp; Jerry&lt;/a&gt;')
    expect(d.htmlEncode('© é ☃', 'all', 'named')).toBe('&copy; &eacute; &#9731;')
    expect(d.htmlEncode('©', 'all', 'hex')).toBe('&#xA9;')
    expect(d.htmlDecode('&lt;b&gt;&amp;&copy;&#x41;&#66;&hellip;')).toBe('<b>&©AB…')
    expect(d.htmlDecode('<script>alert(1)</script>')).toBe('<script>alert(1)</script>')
  })

  it('decodes a JWT and reports expiry', () => {
    const tok = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkphbmUgRG9lIiwicm9sZSI6ImVkaXRvciIsImlhdCI6MTcwMDAwMDAwMCwiZXhwIjoxNzAwMDAzNjAwfQ.sig'
    const j = d.decodeJwt('Bearer ' + tok, 1700000000 * 1000)
    expect(j.header).toEqual({ alg: 'HS256', typ: 'JWT' })
    expect(j.payload.name).toBe('Jane Doe')
    expect(j.status).toBe('Not expired')
    expect(j.times[1][1]).toContain('2023-11-14T23:13:20Z (in 1 hour)')
    expect(d.decodeJwt(tok, 1800000000 * 1000).status).toBe('Expired')
    expect(() => d.decodeJwt('abc')).toThrow(/three parts/)
    expect(() => d.decodeJwt('a.b.c.d.e')).toThrow(/encrypted/)
  })

  it('makes valid v4 and ordered v7 UUIDs', () => {
    expect(d.uuidV4()).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
    const batch = d.uuidV7Batch(50, 1700000000123)
    for (const u of batch) expect(u).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
    expect(d.uuidV7Time(batch[0])).toBe(1700000000123)
    expect([...batch].sort()).toEqual(batch)
    expect(new Set(batch).size).toBe(50)
  })

  it('detects timestamp units', () => {
    expect(d.timestampToMs('1700000000', 'auto')).toEqual({ ms: 1700000000000, unit: 's' })
    expect(d.timestampToMs('1700000000123', 'auto')).toEqual({ ms: 1700000000123, unit: 'ms' })
    expect(d.timestampToMs('1700000000123456', 'auto').unit).toBe('us')
    expect(d.timestampToMs('1700000000123456789', 'auto').unit).toBe('ns')
    expect(d.timestampToMs('1700000000', 'ms').ms).toBe(1700000000)
    const rows = d.describeTime(0, 0)
    expect(rows.find(([k]) => k === 'ISO 8601')![1]).toBe('1970-01-01T00:00:00.000Z')
    expect(d.relative(-7200)).toBe('2 hours ago')
    expect(d.relative(86400)).toBe('in 1 day')
  })

  it('finds regex matches with groups and rejects bad patterns', () => {
    const r = d.findMatches('(?<user>\\w+)@(\\w+)\\.com', 'i', 'a@b.com, X@Y.COM')
    expect(r.matches.map((m) => [m.index, m.match, m.groups])).toEqual([
      [0, 'a@b.com', ['a', 'b']],
      [9, 'X@Y.COM', ['X', 'Y']],
    ])
    expect(r.matches[0].named).toEqual({ user: 'a' })
    expect(d.findMatches('x*', '', 'ab').matches.length).toBe(3)
    expect(d.findMatches('a', '', 'a'.repeat(1500)).truncated).toBe(true)
    expect(() => d.findMatches('(', '', 'x')).toThrow(KitError)
  })

  it('formats SQL', () => {
    expect(d.formatSql("select a, count(b) from t where x = 'it''s' and y > 2 order by a desc")).toBe(
      "SELECT\n  a,\n  COUNT(b)\nFROM t\nWHERE x = 'it''s'\n  AND y > 2\nORDER BY\n  a DESC",
    )
    expect(d.formatSql('select * from a where id in (select id from b)')).toBe('SELECT\n  *\nFROM a\nWHERE id IN (\n  SELECT\n    id\n  FROM b\n  )')
    expect(d.formatSql('SELECT 1; select 2', '  ', false)).toBe('SELECT\n  1;\n\nselect\n  2')
  })

  it('formats and minifies XML and reports errors with a line', () => {
    expect(d.formatXml('<?xml version="1.0"?><a x="1"><b>hi</b><c/><!--n--></a>', 'pretty')).toBe('<?xml version="1.0"?>\n<a x="1">\n  <b>hi</b>\n  <c/>\n  <!--n-->\n</a>')
    expect(d.formatXml('<a>\n  <b> x </b>\n  <!-- c -->\n</a>', 'minify')).toBe('<a><b> x </b></a>')
    expect(() => d.formatXml('<a>\n<b></a>', 'pretty')).toThrow(/line 2/)
  })

  it('beautifies and minifies HTML', () => {
    expect(d.formatHtml('<div><h1>Hi</h1><p>A <b>bold</b> word</p><pre>  x\n y</pre></div>', 'pretty')).toBe('<div>\n  <h1>Hi</h1>\n  <p>A <b>bold</b> word</p>\n  <pre>  x\n y</pre>\n</div>')
    expect(d.formatHtml('<div>\n  <p>Hi  <b>there</b> you</p>\n  <!-- c -->\n</div>', 'minify', '  ', false)).toBe('<div><p>Hi <b>there</b> you</p></div>')
    expect(d.formatHtml('<p>x</p><!-- keep -->', 'minify', '  ', true)).toBe('<p>x</p><!-- keep -->')
  })

  it('beautifies and minifies CSS without breaking calc, strings or selectors', () => {
    const css = '/* c */ .a > b, .c{color : red ;width:calc(1px + 2%)} @media (max-width:600px){a:hover{content:"x  y"}}'
    expect(d.minifyCss(css)).toBe('.a>b,.c{color:red;width:calc(1px + 2%)}@media (max-width:600px){a:hover{content:"x  y"}}')
    expect(d.minifyCss('/*! MIT */a{b:c}', true)).toBe('/*! MIT */a{b:c}')
    expect(d.beautifyCss(css)).toBe('.a > b,\n.c {\n  color: red;\n  width: calc(1px + 2%);\n}\n\n@media (max-width:600px) {\n  a:hover {\n    content: "x  y";\n  }\n}')
  })

  it('explains cron and finds the next runs', () => {
    expect(d.explainCron('30 9 * * 1-5')).toBe('At 09:30, on Monday through Friday.')
    expect(d.explainCron('*/15 * * * *')).toBe('Every 15 minutes.')
    expect(d.explainCron('@daily')).toBe('At 00:00.')
    expect(d.explainCron('0 0 1,15 * MON')).toBe('At 00:00, on day 1 and 15 of the month, or on Monday.')
    expect(d.explainCron('5 4 * jan-mar sun')).toBe('At 04:05, on Sunday, in January through March.')
    const runs = d.nextCronRuns('30 9 * * 1-5', new Date(2025, 0, 3, 10, 0), 3) // Friday 3 Jan 2025
    expect(runs.map((r) => [r.getDate(), r.getHours(), r.getMinutes()])).toEqual([
      [6, 9, 30],
      [7, 9, 30],
      [8, 9, 30],
    ])
    expect(d.nextCronRuns('0 0 30 2 *', new Date(2025, 0, 1), 1)).toEqual([])
    expect(() => d.parseCron('0 0 * *')).toThrow(/five fields/)
    expect(() => d.parseCron('61 * * * *')).toThrow(/out of range/)
    expect(() => d.parseCron('0 0 0 * * *')).toThrow(/six fields/)
  })

  it('filters HTTP status codes', () => {
    expect(d.filterStatus('404').map(([c]) => c)).toEqual([404])
    expect(d.filterStatus('3xx').every(([c]) => c >= 300 && c < 400)).toBe(true)
    expect(d.filterStatus('teapot')[0][0]).toBe(418)
    expect(d.filterStatus('').length).toBe(d.HTTP_CODES.length)
  })

  it('converts number bases exactly, including huge numbers', () => {
    expect(d.detectBase('0xff')).toEqual({ base: 16, digits: 'ff' })
    expect(d.detectBase('-0b101')).toEqual({ base: 2, digits: '-101' })
    expect(d.parseBigInt('ff', 16)).toBe(255n)
    expect(d.toBase(255n, 2)).toBe('11111111')
    expect(d.toBase(d.parseBigInt('zz', 36), 10)).toBe('1295')
    expect(d.toBase(d.parseBigInt('18446744073709551617', 10), 16)).toBe('10000000000000001')
    expect(() => d.parseBigInt('129', 8)).toThrow(/not a digit in base 8/)
  })

  it('calculates chmod both ways', () => {
    const b = d.chmodFromOctal('755')
    expect(d.chmodFromBits(b)).toEqual({ octal: '755', symbolic: 'rwxr-xr-x' })
    expect(d.chmodFromBits(d.chmodFromOctal('644')).symbolic).toBe('rw-r--r--')
    expect(d.chmodFromBits(d.chmodFromOctal('1777'))).toEqual({ octal: '1777', symbolic: 'rwxrwxrwt' })
    expect(d.chmodFromBits(d.chmodFromOctal('4644')).symbolic).toBe('rwSr--r--')
    expect(() => d.chmodFromOctal('789')).toThrow(KitError)
  })

  it('calculates IPv4 subnets', () => {
    expect(d.subnet('192.168.1.130/26')).toMatchObject({ network: '192.168.1.128', broadcast: '192.168.1.191', first: '192.168.1.129', last: '192.168.1.190', mask: '255.255.255.192', wildcard: '0.0.0.63', usable: 62, private: true })
    expect(d.subnet('10.1.2.3 255.0.0.0')).toMatchObject({ prefix: 8, network: '10.0.0.0', usable: 16777214 })
    expect(d.subnet('1.2.3.4/31')).toMatchObject({ usable: 2, first: '1.2.3.4', last: '1.2.3.5' })
    expect(d.subnet('1.2.3.4/32')).toMatchObject({ usable: 1, first: '1.2.3.4' })
    expect(d.subnet('0.0.0.0/0').total).toBe(4294967296)
    expect(() => d.subnet('300.1.1.1/24')).toThrow(KitError)
    expect(() => d.subnet('1.1.1.1 255.0.255.0')).toThrow(/ones must all come before/)
  })

  it('parses user agents', () => {
    expect(d.parseUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.2903.70')).toMatchObject({ browser: 'Microsoft Edge', version: '131.0.2903.70', os: 'Windows 10 or 11', device: 'Desktop or laptop', engine: 'Blink' })
    expect(d.parseUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1')).toMatchObject({ browser: 'Safari', os: 'iOS 17.4', device: 'Phone', engine: 'WebKit' })
    expect(d.parseUserAgent('Mozilla/5.0 (X11; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0')).toMatchObject({ browser: 'Firefox', version: '133.0', os: 'Linux', engine: 'Gecko' })
    expect(d.parseUserAgent('Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36').device).toBe('Tablet')
    expect(d.parseUserAgent('Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)')).toMatchObject({ device: 'Bot or crawler', bot: 'Googlebot' })
  })

  it('parses URLs into parts', () => {
    const { rows, assumed } = d.parseUrlParts('shop.example.com:8443/a%20b?x=1&x=2&q=caf%C3%A9#top')
    expect(assumed).toBe(true)
    const get = (k: string) => rows.filter(([n]) => n === k).map(([, v]) => v)
    expect(get('Host name')).toEqual(['shop.example.com'])
    expect(get('Port')).toEqual(['8443'])
    expect(get('Path')).toEqual(['/a b'])
    expect(get('Query: x')).toEqual(['1', '2'])
    expect(get('Query: q')).toEqual(['café'])
    expect(get('Fragment (hash)')).toEqual(['top'])
  })

  it('splits shell words and converts curl to fetch', () => {
    expect(d.shellWords(`curl 'a b' "c \\"d\\"" e\\ f $'g\\nh' \\\n -X`)).toEqual(['curl', 'a b', 'c "d"', 'e f', 'g\nh', '-X'])
    const js = d.curlToFetch(`curl -X POST 'https://api.example.com/v1/items' -H 'Content-Type: application/json' --data-raw '{"name":"Lamp"}'`)
    expect(js).toContain('await fetch("https://api.example.com/v1/items", {')
    expect(js).toContain('method: "POST"')
    expect(js).toContain('"Content-Type": "application/json"')
    expect(js).toContain('body: JSON.stringify({\n    "name": "Lamp"\n  })')
    const basic = d.curlToFetch('curl https://x.io -u bob:pw -d a=1 -d b=2')
    expect(basic).toContain('"Authorization": "Basic Ym9iOnB3"')
    expect(basic).toContain('body: "a=1&b=2"')
    expect(basic).toContain('"Content-Type": "application/x-www-form-urlencoded"')
    expect(d.curlToFetch('curl -G https://x.io/s -d q=1')).toBe('const response = await fetch("https://x.io/s?q=1")\n\nconst data = await response.text()\nconsole.log(response.status, data)')
    expect(() => d.curlToFetch('wget x')).toThrow(/does not start with curl/)
    expect(() => d.curlToFetch("curl 'oops")).toThrow(/never closed/)
  })

  it('builds a .gitignore', () => {
    const g = d.gitignore(['node', 'macos'])
    expect(g.startsWith('# Node.js\nnode_modules/')).toBe(true)
    expect(g).toContain('\n\n# macOS\n.DS_Store')
    expect(g.endsWith('\n')).toBe(true)
  })

  it('inspects Unicode characters', () => {
    expect(d.inspectChar('é')).toMatchObject({ code: 'U+00E9', cat: 'Lowercase letter', bytes: 'C3 A9', u16: '00E9' })
    expect(d.inspectChar('👍')).toMatchObject({ code: 'U+1F44D', bytes: 'F0 9F 91 8D', u16: 'D83D DC4D', cat: 'Emoji or pictograph' })
    expect(d.inspectChar('​')).toMatchObject({ char: '(invisible)', cat: 'ZERO WIDTH SPACE' })
  })

  it('translates Morse code both ways', () => {
    expect(d.toMorse('SOS help').out).toBe('... --- ... / .... . .-.. .--.')
    expect(d.toMorse('café #1')).toEqual({ out: '-.-. .- ..-. . / .----', skipped: ['#'] })
    expect(d.fromMorse('... --- ... / .... ..')).toBe('SOS HI')
    expect(d.fromMorse('••• ---')).toBe('SO')
    expect(d.fromMorse('........')).toBe('?')
    expect(() => d.fromMorse('abc')).toThrow(KitError)
  })

  it('rotates letters', () => {
    expect(d.rot('Hello, World!', 13)).toBe('Uryyb, Jbeyq!')
    expect(d.rot(d.rot('Zebra 9', 13), 13)).toBe('Zebra 9')
    expect(d.rot('abc', 3)).toBe('def')
    expect(d.rot('def', -3)).toBe('abc')
  })

  it('converts text to bytes and back', () => {
    expect(d.textToBytes('Hi', 'binary')).toBe('01001000 01101001')
    expect(d.textToBytes('é', 'hex')).toBe('C3 A9')
    expect(d.textToBytes('A', 'decimal')).toBe('65')
    expect(d.bytesToText('0100100001101001', 'binary')).toBe('Hi')
    expect(d.bytesToText('48 69', 'hex')).toBe('Hi')
    expect(d.bytesToText('0xc3a9', 'hex')).toBe('é')
    expect(d.bytesToText('72, 105', 'decimal')).toBe('Hi')
    expect(() => d.bytesToText('0101', 'binary')).toThrow(/8-bit/)
    expect(() => d.bytesToText('abc', 'hex')).toThrow(/odd number/)
    expect(() => d.bytesToText('300', 'decimal')).toThrow(/not a byte/)
  })

  it('runs specs end to end', async () => {
    const nb = await run('number-base-converter', '0xff', { from: 'auto', fromBase: 36, to: 36 })
    expect(nb.type === 'rows' && nb.rows[0]).toEqual(['Binary', '11111111'])
    const ts = await run('unix-timestamp-converter', '2025-01-01T00:00:00Z', { unit: 'auto' })
    expect(ts.type === 'rows' && ts.headline).toBe('Unix time 1735689600')
    const http = await run('http-status-codes', '', { q: '' })
    expect(http.type === 'table' && http.body.length).toBe(d.HTTP_CODES.length)
    const ch = await run('chmod-calculator', '', { mode: 'octal', octal: '750' })
    expect(ch.type === 'rows' && ch.rows[1]).toEqual(['Symbolic', 'rwxr-x---'])
    const uu = await run('uuid-generator', '', { version: 'v7', count: 3, upper: true, nohyphen: true })
    expect(uu.type === 'text' && uu.text.split('\n').every((u) => /^[0-9A-F]{32}$/.test(u))).toBe(true)
    const re = await run('regex-tester', 'a1 b2', { pattern: '([a-z])(\\d)', flags: '' })
    expect(re.type === 'table' && re.body).toEqual([
      ['1', '0', 'a1', 'a', '1'],
      ['2', '3', 'b2', 'b', '2'],
    ])
    await expect(Promise.resolve().then(() => run('regex-tester', 'x', { pattern: 'a', flags: 'q' }))).rejects.toThrow(/not a JavaScript regex flag/)
  })
})

describe('css beautify keeps data URIs whole', () => {
  it('does not add a space after the commas inside url(data:...)', () => {
    const out = d.beautifyCss('.a{background:url(data:image/png;base64,AAAA,BBBB)}')
    expect(out).toContain('url(data:image/png;base64,AAAA,BBBB)')
  })
})

describe('sql formatter on table definitions', () => {
  it('keeps the space before a column list after CREATE TABLE and upper-cases KEY', async () => {
    const spec = (await import('../specs/developer')).SPECS.find((s) => s.slug === 'sql-formatter')!
    const out = await spec.run({ text: 'create table z (id int primary key, name varchar(20))', text2: '', files: [], opts: { indent: '2', upper: true } })
    const text = out.type === 'text' ? out.text : ''
    expect(text).toMatch(/CREATE TABLE z \(/)
    expect(text).toMatch(/PRIMARY KEY/)
  })
})
