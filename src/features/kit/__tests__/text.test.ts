import { describe, expect, it } from 'vitest'
import {
  addLineNumbers,
  cleanText,
  convertCase,
  countText,
  diffLines,
  duration,
  extract,
  FANCY_STYLES,
  findReplace,
  htmlToMarkdown,
  lorem,
  markdownToHtml,
  removeDuplicateLines,
  repeatText,
  reverseText,
  slugify,
  smsInfo,
  sortLines,
  SPECS,
  stripHtml,
  withContext,
  wordFrequency,
  xLength,
} from '../specs/text'
import catalog from '../catalog/text'

const run = (slug: string, text: string, opts: Record<string, string | number | boolean> = {}, text2 = '') => SPECS.find((s) => s.slug === slug)!.run({ text, text2, files: [], opts })

describe('markdown reference links', () => {
  it('resolves [text][label], [text][] and [text] against definitions and drops the definition lines', async () => {
    const { markdownToHtml } = await import('../specs/text')
    const html = markdownToHtml('See [the guide][guide], [Pricing][], and [FAQ].\n\n[guide]: https://example.com/guide "Guide"\n[pricing]: https://example.com/pricing\n[faq]: https://example.com/faq')
    expect(html).toContain('<a href="https://example.com/guide" title="Guide">the guide</a>')
    expect(html).toContain('<a href="https://example.com/pricing">Pricing</a>')
    expect(html).toContain('<a href="https://example.com/faq">FAQ</a>')
    expect(html).not.toContain('[guide]:')
  })

  it('leaves brackets alone when no definition exists', async () => {
    const { markdownToHtml } = await import('../specs/text')
    expect(markdownToHtml('Array[0] and [note]')).toContain('Array[0] and [note]')
  })
})

describe('text specs', () => {
  it('has a spec for every listed tool and a listing for every spec', () => {
    expect(SPECS.map((s) => s.slug).sort()).toEqual(catalog.map((t) => t.slug).sort())
    expect(catalog.every((t) => t.category === 'text' && t.short.length <= 32)).toBe(true)
  })

  it('counts words, sentences and paragraphs', () => {
    const c = countText('One two three. Four five!\n\nSix.')
    expect(c).toMatchObject({ words: 6, sentences: 3, paragraphs: 2 })
    expect(countText('   ')).toMatchObject({ words: 0, sentences: 0, paragraphs: 0 })
    expect(countText('– ...').words).toBe(0)
  })

  it('formats durations', () => {
    expect(duration(0)).toBe('under 1 s')
    expect(duration(0.5)).toBe('30 s')
    expect(duration(2.5)).toBe('2 min 30 s')
  })

  it('converts case', () => {
    expect(convertCase('the lord of the rings', 'title')).toBe('The Lord of the Rings')
    expect(convertCase('parseHTTPResponse v2', 'snake')).toBe('parse_http_response_v2')
    expect(convertCase('hello world', 'camel')).toBe('helloWorld')
    expect(convertCase('Hello World', 'kebab')).toBe('hello-world')
    expect(convertCase('HELLO. WORLD', 'sentence')).toBe('Hello. World')
  })

  it('runs the word counter spec end to end', async () => {
    const out = await run('word-counter', 'a b c', { wpm: 238, spm: 140 })
    expect(out.type).toBe('rows')
    if (out.type === 'rows') expect(out.headline).toBe('3 words')
  })

  it('counts like X: links are 23, emoji and CJK are 2', () => {
    expect(xLength('hello')).toBe(5)
    expect(xLength('see https://example.com/a/very/long/path/that/goes/on?and=on')).toBe(4 + 23)
    expect(xLength('visit example.com now')).toBe(6 + 23 + 4)
    expect(xLength('mail ana@example.com')).toBe(20)
    expect(xLength('😀')).toBe(2)
    expect(xLength('👍🏽')).toBe(2)
    expect(xLength('日本')).toBe(4)
    expect(xLength('café')).toBe(4)
  })

  it('splits SMS messages by encoding', () => {
    expect(smsInfo('a'.repeat(160))).toMatchObject({ encoding: 'GSM-7', segments: 1 })
    expect(smsInfo('a'.repeat(161))).toMatchObject({ encoding: 'GSM-7', segments: 2 })
    expect(smsInfo('€'.repeat(80))).toMatchObject({ encoding: 'GSM-7', units: 160, segments: 1 })
    expect(smsInfo('hi 😀')).toMatchObject({ encoding: 'Unicode', units: 5, segments: 1 })
    expect(smsInfo('ü'.repeat(10) + 'ç').encoding).toBe('Unicode')
    expect(smsInfo('x'.repeat(70) + 'ł')).toMatchObject({ encoding: 'Unicode', segments: 2 })
  })

  it('removes duplicate lines', () => {
    expect(removeDuplicateLines('a\nA\n b\nb\n\nc', { ignoreCase: true, trim: true, removeEmpty: true, keepOrder: true })).toEqual({ text: 'a\nb\nc', removed: 3, kept: 3 })
    expect(removeDuplicateLines('b\na\nb', { keepOrder: false }).text).toBe('a\nb')
    expect(removeDuplicateLines('a\nA', {}).text).toBe('a\nA')
  })

  it('sorts lines', () => {
    expect(sortLines('item 10\nitem 2\nitem 1', 'natural')).toBe('item 1\nitem 2\nitem 10')
    expect(sortLines('b\nA\nc', 'az', { ignoreCase: true })).toBe('A\nb\nc')
    expect(sortLines('b\nA\nc', 'za', { ignoreCase: true })).toBe('c\nb\nA')
    expect(sortLines('ccc\na\nbb', 'length')).toBe('a\nbb\nccc')
    expect(sortLines('1\n2\n3', 'reverse')).toBe('3\n2\n1')
    expect(sortLines('a\n\nb', 'az', { removeEmpty: true })).toBe('a\nb')
    const shuffled = sortLines('1\n2\n3\n4\n5', 'shuffle', { random: () => 0 })
    expect(shuffled.split('\n').sort()).toEqual(['1', '2', '3', '4', '5'])
    expect(shuffled).toBe('2\n3\n4\n5\n1')
  })

  it('cleans text', () => {
    expect(cleanText('  a   b  \n\n\n  c ', { trim: true, spaces: true, empty: true })).toBe('a b\nc')
    expect(cleanText('“hi” it’s', { quotes: true })).toBe('"hi" it\'s')
    expect(cleanText('a​b c', { invisible: true })).toBe('ab c')
    expect(cleanText('one\ntwo\n\nthree', { lineBreaks: true })).toBe('one two three')
    expect(cleanText('<p>Hi <b>there</b></p>', { stripHtml: true })).toBe('Hi there')
  })

  it('finds and replaces', () => {
    expect(findReplace('Cat cat CAT', 'cat', 'dog', {})).toEqual({ text: 'dog dog dog', count: 3 })
    expect(findReplace('Cat cat CAT', 'cat', 'dog', { caseSensitive: true })).toEqual({ text: 'Cat dog CAT', count: 1 })
    expect(findReplace('cat category', 'cat', 'dog', { wholeWord: true })).toEqual({ text: 'dog category', count: 1 })
    expect(findReplace('a.b.c', '.', '-', {})).toEqual({ text: 'a-b-c', count: 2 })
    expect(findReplace('cost $5', '$5', '$10', {}).text).toBe('cost $10')
    expect(findReplace('2024-01-31', '(\\d+)-(\\d+)-(\\d+)', '$3/$2/$1', { regex: true })).toEqual({ text: '31/01/2024', count: 1 })
    expect(findReplace('a,b', ',', '\\n', { regex: true }).text).toBe('a\nb')
    expect(findReplace('abc', '', 'x', {})).toEqual({ text: 'abc', count: 0 })
    expect(() => findReplace('abc', '(', 'x', { regex: true })).toThrow(/not a valid regular expression/)
  })

  it('diffs lines with the longest common subsequence', () => {
    const d = diffLines(['a', 'b', 'c', 'd'], ['a', 'x', 'c', 'd', 'e'])
    expect(d.map((l) => l.op + l.text)).toEqual([' a', '-b', '+x', ' c', ' d', '+e'])
    expect(diffLines([], ['a']).map((l) => l.op + l.text)).toEqual(['+a'])
    expect(diffLines(['a'], []).map((l) => l.op + l.text)).toEqual(['-a'])
    expect(diffLines(['A'], ['a'], (x, y) => x.toLowerCase() === y.toLowerCase()).map((l) => l.op)).toEqual([' '])
    // the unchanged lines are exactly an LCS of both sides
    const a = 'the quick brown fox jumps over the lazy dog'.split(' ')
    const b = 'the slow brown cat jumps over a lazy dog today'.split(' ')
    const r = diffLines(a, b)
    expect(r.filter((l) => l.op !== '+').map((l) => l.text)).toEqual(a)
    expect(r.filter((l) => l.op !== '-').map((l) => l.text)).toEqual(b)
    expect(r.filter((l) => l.op === ' ').length).toBe(6)
  })

  it('trims a diff to changes with context', () => {
    const d = diffLines('1 2 3 4 5 6 7 8 9'.split(' '), '1 2 3 4 X 6 7 8 9'.split(' '))
    expect(withContext(d, 1).map((l) => (l ? l.op + l.text : null))).toEqual([' 4', '-5', '+X', ' 6'])
  })

  it('reports a diff summary', async () => {
    const out = await run('text-diff', 'a\nb', { all: true }, 'a\nc\nd')
    expect(out.type).toBe('html')
    if (out.type === 'html') expect(out.html).toContain('2 lines added, 1 removed, 1 unchanged')
  })

  it('generates lorem ipsum', () => {
    let i = 0
    const rnd = () => (i++ % 10) / 10
    expect(lorem('words', 5, true, rnd)).toBe('Lorem ipsum dolor sit amet.')
    expect(lorem('sentences', 2, true, rnd).startsWith('Lorem ipsum dolor sit amet, consectetur adipiscing elit')).toBe(true)
    expect(lorem('paragraphs', 3, false, rnd).split('\n\n')).toHaveLength(3)
    expect(lorem('words', 7, false, rnd).replace(/\.$/, '').split(' ')).toHaveLength(7)
  })

  it('reverses text', () => {
    expect(reverseText('abc 👍🏽', 'chars')).toBe('👍🏽 cba')
    expect(reverseText('one two three\nfour five', 'words')).toBe('three two one\nfive four')
    expect(reverseText('hello world', 'each-word')).toBe('olleh dlrow')
    expect(reverseText('1\n2\n3', 'lines')).toBe('3\n2\n1')
  })

  it('numbers lines', () => {
    expect(addLineNumbers('a\n\nb', { start: 1, sep: '. ', skipEmpty: true })).toBe('1. a\n\n2. b')
    expect(addLineNumbers('a\nb', { start: 9, sep: ': ', pad: true })).toBe(' 9: a\n10: b')
    expect(addLineNumbers('a\n\nb', { start: 1, sep: ' ' })).toBe('1 a\n2 \n3 b')
  })

  it('extracts emails, links and numbers', () => {
    expect(extract('Mail ana@example.com, ANA@example.com or bo.li+x@mail.example.org.', 'emails', { dedupe: true })).toEqual(['ana@example.com', 'bo.li+x@mail.example.org'])
    expect(extract('See https://a.com/x?y=1. Or (www.b.org/p) and https://en.wikipedia.org/wiki/Foo_(bar).', 'urls')).toEqual(['https://a.com/x?y=1', 'www.b.org/p', 'https://en.wikipedia.org/wiki/Foo_(bar)'])
    expect(extract('Total 1,250.50, down -15 from 3e2; COVID-19 and 7', 'numbers')).toEqual(['1,250.50', '-15', '3e2', '19', '7'])
    expect(extract('1,000 and 1,000', 'numbers', { dedupe: true, plainNumbers: true })).toEqual(['1000'])
  })

  it('counts word frequency', () => {
    const r = wordFrequency('The cat and the hat. The cat!', { stopWords: true })
    expect(r.total).toBe(7)
    expect(r.rows).toEqual([
      ['cat', 2],
      ['hat', 1],
    ])
    expect(wordFrequency('It’s it\'s', {}).rows).toEqual([["it's", 2]])
    expect(wordFrequency('a bb ccc', { minLength: 2 }).rows.map((r) => r[0])).toEqual(['bb', 'ccc'])
  })

  it('converts markdown to HTML', () => {
    expect(markdownToHtml('# Title\n\nSome **bold** and *italic* and `code`.')).toBe('<h1>Title</h1>\n<p>Some <strong>bold</strong> and <em>italic</em> and <code>code</code>.</p>')
    expect(markdownToHtml('- a\n- b\n  - c')).toBe('<ul>\n<li>a</li>\n<li>b\n<ul>\n<li>c</li>\n</ul></li>\n</ul>')
    expect(markdownToHtml('3. x\n4. y')).toBe('<ol start="3">\n<li>x</li>\n<li>y</li>\n</ol>')
    expect(markdownToHtml('[a](https://x.com "T") ![i](p.png)')).toBe('<p><a href="https://x.com" title="T">a</a> <img src="p.png" alt="i"></p>')
    expect(markdownToHtml('```js\n<b>\n```')).toBe('<pre><code class="language-js">&lt;b&gt;</code></pre>')
    expect(markdownToHtml('> quote')).toBe('<blockquote>\n<p>quote</p>\n</blockquote>')
    expect(markdownToHtml('| a | b |\n| :-- | --: |\n| 1 | 2 |')).toContain('<td style="text-align:right">2</td>')
    expect(markdownToHtml('Title\n===')).toBe('<h1>Title</h1>')
    expect(markdownToHtml('---')).toBe('<hr>')
    expect(markdownToHtml('<script>x</script>')).toBe('<p>&lt;script&gt;x&lt;/script&gt;</p>')
    expect(markdownToHtml('[x](javascript:alert(1))')).not.toContain('javascript:')
    expect(markdownToHtml('snake_case_name and \\*literal\\*')).toBe('<p>snake_case_name and *literal*</p>')
    expect(markdownToHtml('line one  \nline two')).toBe('<p>line one<br>\nline two</p>')
    expect(markdownToHtml('go to https://x.com/a.')).toBe('<p>go to <a href="https://x.com/a">https://x.com/a</a>.</p>')
  })

  it('converts HTML to markdown', () => {
    expect(htmlToMarkdown('<h2>Hi</h2><p>A <strong>b</strong> <em>c</em> <a href="https://x.com">d</a></p>')).toBe('## Hi\n\nA **b** *c* [d](https://x.com)')
    expect(htmlToMarkdown('<ul><li>one</li><li>two<ul><li>three</li></ul></li></ul>')).toBe('- one\n- two\n  - three')
    expect(htmlToMarkdown('<ol start="2"><li>a</li><li>b</li></ol>')).toBe('2. a\n3. b')
    expect(htmlToMarkdown('<pre><code class="language-py">x = 1\n\n\n\ny = 2</code></pre>')).toBe('```py\nx = 1\n\n\n\ny = 2\n```')
    expect(htmlToMarkdown('<table><tr><th>A</th><th>B</th></tr><tr><td>1</td><td>2</td></tr></table>')).toBe('| A | B |\n| --- | --- |\n| 1 | 2 |')
    expect(htmlToMarkdown('<p>a<br>b</p><script>bad()</script>')).toBe('a  \nb')
    expect(htmlToMarkdown('<p>2 * 3 = 6_x</p>')).toBe('2 \\* 3 = 6\\_x')
    expect(htmlToMarkdown('<blockquote><p>q</p></blockquote>')).toBe('> q')
  })

  it('strips HTML tags', () => {
    expect(stripHtml('<div><h1>Hi &amp; bye</h1><p>One <a href="#">two</a></p><script>x()</script><ul><li>a</li><li>b</li></ul></div>')).toBe('Hi & bye\n\nOne two\n\na\nb')
    expect(stripHtml('<p>a</p><p>b</p>', { keepBreaks: false })).toBe('ab')
    expect(stripHtml('&lt;b&gt;', { decode: false })).toBe('&lt;b&gt;')
    expect(stripHtml('3 < 4 and 5 > 2')).toBe('3 < 4 and 5 > 2')
  })

  it('makes slugs', () => {
    expect(slugify('10 Tips for Café Owners & Baristas!')).toBe('10-tips-for-cafe-owners-and-baristas')
    expect(slugify('Straße Ærø Łódź')).toBe('strasse-aero-lodz')
    expect(slugify("Don't Stop", { sep: '_' })).toBe('dont_stop')
    expect(slugify('Привет мир', { translit: false })).toBe('привет-мир')
    expect(slugify('one two three four', { maxLength: 9 })).toBe('one-two')
  })

  it('makes fancy text', () => {
    const style = (l: string) => FANCY_STYLES.find(([n]) => n === l)![1]
    expect(style('Bold')('Ab1')).toBe('𝐀𝐛𝟏')
    expect(style('Italic')('h')).toBe('ℎ')
    expect(style('Script')('Be')).toBe('ℬℯ')
    expect(style('Fraktur')('Ca')).toBe('ℭ𝔞')
    expect(style('Double-struck')('R1')).toBe('ℝ𝟙')
    expect(style('Monospace')('a')).toBe('𝚊')
    expect(style('Small caps')('Hey')).toBe('Hᴇʏ')
    expect(style('Circled')('a1 0')).toBe('ⓐ① ⓪')
    expect(style('Squared')('ab')).toBe('🄰🄱')
    expect(style('Upside down')('abc!')).toBe('¡ɔqɐ')
    expect(style('Strikethrough')('ab c')).toBe('a̶b̶ c̶')
    expect(FANCY_STYLES).toHaveLength(12)
  })

  it('repeats text within limits', () => {
    expect(repeatText('ab', 3, '-')).toBe('ab-ab-ab')
    expect(() => repeatText('a', 0, '')).toThrow()
    expect(() => repeatText('x'.repeat(1000), 100000, '')).toThrow(/20 million/)
  })

  it('shows replacement and removal counts', async () => {
    const fr = await run('find-and-replace', 'a a a', { find: 'a', replace: 'b' })
    if (fr.type === 'html') {
      expect(fr.text).toBe('b b b')
      expect(fr.html).toContain('3 replacements')
    } else throw new Error('expected html')
    const rd = await run('remove-duplicate-lines', 'x\nx\ny', { trim: true, keepOrder: true })
    if (rd.type === 'html') expect(rd.html).toContain('2 lines kept, 1 removed')
    else throw new Error('expected html')
  })
})

describe('fixes from the tool audit', () => {
  it('counts a sentence only where a full stop is followed by a space or the end', async () => {
    const { countText } = await import('../specs/text')
    expect(countText('Version 3.14 is out. It is fast.').sentences).toBe(2)
    expect(countText('Visit example.com today.').sentences).toBe(1)
    expect(countText('Costs 1.5 and 2.5 each.').sentences).toBe(1)
    expect(countText('Done! Really? Yes.').sentences).toBe(3)
  })

  it('finds numbers that follow a comma or a full stop', async () => {
    const { extract } = await import('../specs/text')
    expect(extract('90,85,77.5', 'numbers')).toEqual(['90', '85', '77.5'])
    expect(extract('1,2,3', 'numbers')).toEqual(['1', '2', '3'])
    expect(extract("pay .75 now", "numbers")).toEqual([".75"])
    expect(extract('Total 1,250.50 and -15', 'numbers')).toEqual(['1,250.50', '-15'])
  })
})
