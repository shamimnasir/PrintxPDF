import { describe, expect, it } from 'vitest'
import { BLANK, buildUtm, cleanUrl, cleanUrlsInText, fitFont, fitRect, formatHashtags, IMAGE_PRESETS, instagramBreaks, platformCounts, SPECS, splitThread, wrapText } from '../specs/social'
import { xLength } from '../specs/text'
import catalog from '../catalog/social'

const glen = (s: string) => [...s].length

describe('social specs', () => {
  it('has a spec for every listed tool and a listing for every spec', () => {
    expect(SPECS.map((s) => s.slug).sort()).toEqual(catalog.map((t) => t.slug).sort())
    expect(catalog.every((t) => t.category === 'social' && t.short.length <= 32)).toBe(true)
  })

  it('counts a post against every platform, X with links at 23', () => {
    const text = `Read this https://example.com/${'x'.repeat(100)}`
    const c = platformCounts(text)
    expect(c.find((p) => p.label === 'X post')!.used).toBe(10 + 23)
    expect(c.find((p) => p.label === 'LinkedIn post')).toMatchObject({ used: 130, limit: 3000 })
    expect(c.map((p) => p.limit)).toEqual([280, 500, 2200, 3000, 63206, 4000, 100, 5000, 160])
  })

  it('keeps blank lines for Instagram', () => {
    expect(instagramBreaks('Hi   \n\nthere\n\n\nend\n\n')).toBe(`Hi\n${BLANK}\nthere\n${BLANK}\n${BLANK}\nend`)
    expect(instagramBreaks('\n\na\n\nb', '.')).toBe('a\n.\nb')
  })

  it('splits a thread at sentence ends and numbers it', () => {
    const s = 'One two three four five. Six seven eight nine ten. Eleven twelve.'
    const posts = splitThread(s, 30, 'end-slash', glen)
    expect(posts).toEqual(['One two three four five. 1/3', 'Six seven eight nine ten. 2/3', 'Eleven twelve. 3/3'])
    posts.forEach((p) => expect(glen(p)).toBeLessThanOrEqual(30))
    expect(splitThread('Short one.', 280, 'end-slash')).toEqual(['Short one. 1/1'])
    expect(splitThread('   ', 280, 'none')).toEqual([])
  })

  it('splits long words and keeps every post within the limit, numbering width included', () => {
    const long = Array.from({ length: 60 }, (_, i) => `Word${i}`).join(' ') + ' ' + 'x'.repeat(70)
    const posts = splitThread(long, 40, 'end-paren', glen)
    posts.forEach((p) => expect(glen(p)).toBeLessThanOrEqual(40))
    expect(posts[posts.length - 1]).toMatch(new RegExp(`\\(${posts.length}/${posts.length}\\)$`))
    const joined = posts.map((p) => p.replace(/ \(\d+\/\d+\)$/, '')).join(' ')
    expect(joined.replace(/\s+/g, '')).toBe(long.replace(/\s+/g, ''))
  })

  it('keeps paragraphs and line breaks inside a post', () => {
    expect(splitThread('Para one.\n\nPara two\nline two.', 280, 'none')).toEqual(['Para one.\n\nPara two\nline two.'])
  })

  it('counts thread posts the X way when asked', () => {
    const posts = splitThread(`Look https://example.com/${'a'.repeat(300)} now.`, 280, 'end-slash', xLength)
    expect(posts).toHaveLength(1)
    expect(xLength(posts[0])).toBeLessThanOrEqual(280)
  })

  it('formats hashtags', () => {
    expect(formatHashtags('social media marketing\n#Small Business, content tips\nsocial media marketing\n2025\ncafé life', { camel: true }).tags).toEqual(['#SocialMediaMarketing', '#SmallBusiness', '#ContentTips', '#CaféLife'])
    expect(formatHashtags('Big Day, big day', { lower: true }).tags).toEqual(['#bigday'])
    expect(formatHashtags('#coffee #tea\n#Local Shop', {}).tags).toEqual(['#coffee', '#tea', '#LocalShop'])
    expect(formatHashtags('one two three', { splitSpaces: true, max: 2 })).toEqual({ tags: ['#one', '#two'], dropped: 1 })
    expect(formatHashtags("rock'n'roll!", {}).tags).toEqual(['#rocknroll'])
  })

  it('removes tracking parameters and nothing else', () => {
    expect(cleanUrl('https://x.com/p?utm_source=a&id=42&fbclid=b&UTM_Medium=c#top')).toEqual({ url: 'https://x.com/p?id=42#top', removed: ['utm_source', 'fbclid', 'UTM_Medium'] })
    expect(cleanUrl('https://example.org/?gclid=1&mc_eid=2&mc_cid=3').url).toBe('https://example.org/')
    expect(cleanUrl('https://youtu.be/abc?si=xyz&t=42').url).toBe('https://youtu.be/abc?t=42')
    expect(cleanUrl('https://example.com/?si=keep').url).toBe('https://example.com/?si=keep')
    expect(cleanUrl('https://www.amazon.com/dp/B000/ref=sr_1_1?crid=2&keywords=pen').url).toBe('https://www.amazon.com/dp/B000?keywords=pen')
    expect(cleanUrl('https://example.com/a%20b?q=a+b&utm_x=1').url).toBe('https://example.com/a%20b?q=a+b')
    const r = cleanUrlsInText('Go to https://a.com/?utm_source=x. Then www.b.com/?gclid=1&p=2!')
    expect(r).toEqual({ text: 'Go to https://a.com/. Then www.b.com/?p=2!', links: 2, params: 2 })
  })

  it('builds UTM links', () => {
    expect(buildUtm('example.com/sale', { source: 'Newsletter', medium: 'email', campaign: 'Spring Sale' }, { lower: true, spaces: 'underscore' })).toBe('https://example.com/sale?utm_source=newsletter&utm_medium=email&utm_campaign=spring_sale')
    expect(buildUtm('https://example.com/p?id=1&utm_source=old#buy', { source: 'ig', medium: '', campaign: 'a b' }, { spaces: 'keep' })).toBe('https://example.com/p?id=1&utm_source=ig&utm_campaign=a%20b#buy')
    expect(() => buildUtm('', { source: 'a', medium: '', campaign: '' })).toThrow()
    expect(() => buildUtm('ftp://example.com', { source: 'a', medium: '', campaign: '' })).toThrow(/http/)
  })

  it('fits an image by cover or contain', () => {
    expect(fitRect(2000, 1000, 1080, 1080, 'cover')).toEqual({ x: -540, y: 0, w: 2160, h: 1080 })
    expect(fitRect(2000, 1000, 1080, 1080, 'contain')).toEqual({ x: 0, y: 270, w: 1080, h: 540 })
    expect(IMAGE_PRESETS.find((p) => p[0] === 'og')!.slice(2)).toEqual([1200, 630])
    expect(IMAGE_PRESETS).toHaveLength(12)
  })

  it('wraps text and picks the largest font that fits', () => {
    const m = (s: string) => s.length * 10
    expect(wrapText('the quick brown fox', 100, m)).toEqual(['the quick', 'brown fox'])
    expect(wrapText('abcdefghijklmno', 50, m)).toEqual(['abcde', 'fghij', 'klmno'])
    expect(wrapText('a\nb', 100, m)).toEqual(['a', 'b'])
    const at = (size: number) => (s: string) => s.length * size
    expect(fitFont('one two three four', 100, 2, [20, 10, 5], at).size).toBe(10)
    const tight = fitFont('one two three four five six', 30, 1, [10], at)
    expect(tight.lines).toHaveLength(1)
    expect(tight.lines[0].endsWith('…')).toBe(true)
  })

  it('asks for a title before drawing a link preview', async () => {
    const spec = SPECS.find((s) => s.slug === 'og-image-maker')!
    await expect(spec.run({ text: '', text2: '', files: [], opts: { title: '  ' } })).rejects.toThrow(/title/)
  })
})
