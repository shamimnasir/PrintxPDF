import esPosts from './localized-posts/es.json'
import esBatch1 from './localized-posts/es-chatgpt-1.json'
import esBatch2 from './localized-posts/es-chatgpt-2.json'
import esBatch3 from './localized-posts/es-chatgpt-3.json'
import esBatch4 from './localized-posts/es-chatgpt-4.json'
import esBatch5 from './localized-posts/es-chatgpt-5.json'
import esBatch6 from './localized-posts/es-chatgpt-6.json'
import esBatch7 from './localized-posts/es-chatgpt-7.json'
import esBatch8 from './localized-posts/es-chatgpt-8.json'
import esBatch9 from './localized-posts/es-chatgpt-9.json'
import esBatch10 from './localized-posts/es-chatgpt-10.json'
import esBatch11 from './localized-posts/es-chatgpt-11.json'
import ptPosts from './localized-posts/pt-BR.json'
import hiPosts from './localized-posts/hi.json'
import hiBatch1 from './localized-posts/hi-chatgpt-1.json'
import hiBatch2 from './localized-posts/hi-chatgpt-2.json'
import hiBatch3 from './localized-posts/hi-chatgpt-3.json'
import hiBatch4 from './localized-posts/hi-chatgpt-4.json'
import hiBatch5 from './localized-posts/hi-chatgpt-5.json'
import hiBatch6 from './localized-posts/hi-chatgpt-6.json'
import hiBatch7 from './localized-posts/hi-chatgpt-7.json'
import hiBatch8 from './localized-posts/hi-chatgpt-8.json'
import arPosts from './localized-posts/ar.json'
import arBatch1 from './localized-posts/ar-chatgpt-1.json'
import arBatch2 from './localized-posts/ar-chatgpt-2.json'
import arBatch3 from './localized-posts/ar-chatgpt-3.json'
import arBatch4 from './localized-posts/ar-chatgpt-4.json'
import arBatch5 from './localized-posts/ar-chatgpt-5.json'
import arBatch6 from './localized-posts/ar-chatgpt-6.json'
import arBatch7 from './localized-posts/ar-chatgpt-7.json'
import arBatch8 from './localized-posts/ar-chatgpt-8.json'
import arBatch9 from './localized-posts/ar-chatgpt-9.json'
import arBatch10 from './localized-posts/ar-chatgpt-10.json'
import arBatch11 from './localized-posts/ar-chatgpt-11.json'
import bnPosts from './localized-posts/bn.json'
import bnBatch1 from './localized-posts/bn-chatgpt-1.json'
import bnBatch2 from './localized-posts/bn-chatgpt-2.json'
import bnBatch3 from './localized-posts/bn-chatgpt-3.json'
import bnBatch4 from './localized-posts/bn-chatgpt-4.json'
import bnBatch5 from './localized-posts/bn-chatgpt-5.json'
import bnBatch6 from './localized-posts/bn-chatgpt-6.json'
import bnBatch7 from './localized-posts/bn-chatgpt-7.json'
import bnBatch8 from './localized-posts/bn-chatgpt-8.json'
import bnBatch9 from './localized-posts/bn-chatgpt-9.json'
import bnBatch10 from './localized-posts/bn-chatgpt-10.json'
import bnBatch11 from './localized-posts/bn-chatgpt-11.json'
import viPosts from './localized-posts/vi.json'
import viBatch1 from './localized-posts/vi-chatgpt-1.json'
import viBatch2 from './localized-posts/vi-chatgpt-2.json'
import viBatch3 from './localized-posts/vi-chatgpt-3.json'
import viBatch4 from './localized-posts/vi-chatgpt-4.json'
import viBatch5 from './localized-posts/vi-chatgpt-5.json'
import viBatch6 from './localized-posts/vi-chatgpt-6.json'
import viBatch7 from './localized-posts/vi-chatgpt-7.json'
import viBatch8 from './localized-posts/vi-chatgpt-8.json'
import viBatch9 from './localized-posts/vi-chatgpt-9.json'
import viBatch10 from './localized-posts/vi-chatgpt-10.json'
import viBatch11 from './localized-posts/vi-chatgpt-11.json'
import zhPosts from './localized-posts/zh-CN.json'
import zhBatch1 from './localized-posts/zh-CN-chatgpt-1.json'
import zhBatch2 from './localized-posts/zh-CN-chatgpt-2.json'
import zhBatch3 from './localized-posts/zh-CN-chatgpt-3.json'
import zhBatch4 from './localized-posts/zh-CN-chatgpt-4.json'
import zhBatch5 from './localized-posts/zh-CN-chatgpt-5.json'
import zhBatch6 from './localized-posts/zh-CN-chatgpt-6.json'
import zhBatch7 from './localized-posts/zh-CN-chatgpt-7.json'
import zhBatch8 from './localized-posts/zh-CN-chatgpt-8.json'
import zhBatch9 from './localized-posts/zh-CN-chatgpt-9.json'
import zhBatch10 from './localized-posts/zh-CN-chatgpt-10.json'
import zhBatch11 from './localized-posts/zh-CN-chatgpt-11.json'
import rolling40 from './localized-posts/rolling-40.json'
import rolling41 from './localized-posts/rolling-41.json'
import rolling42 from './localized-posts/rolling-42.json'
import rolling43 from './localized-posts/rolling-43.json'
import rolling44 from './localized-posts/rolling-44.json'
import rolling45 from './localized-posts/rolling-45.json'
import rolling46 from './localized-posts/rolling-46.json'
import rolling47 from './localized-posts/rolling-47.json'
import rolling48 from './localized-posts/rolling-48.json'
import rolling49 from './localized-posts/rolling-49.json'
import rolling50 from './localized-posts/rolling-50.json'
import rolling51 from './localized-posts/rolling-51.json'
import rolling52 from './localized-posts/rolling-52.json'
import { LANGUAGE_PACKS as basePacks, guidePath, normalizeLocalizedGuides } from './localizedGuides'
import type { LanguagePack, LocalizedGuide } from './localizedGuides'
import type { Block } from './types'
export { guidePath } from './localizedGuides'

const translations: { locale: string; guides: LocalizedGuide[] }[] = [esPosts, esBatch1, esBatch2, ptPosts, { ...hiPosts, guides: [...hiPosts.guides, ...hiBatch1.guides, ...hiBatch2.guides, ...hiBatch3.guides, ...hiBatch4.guides, ...hiBatch5.guides, ...hiBatch6.guides, ...hiBatch7.guides, ...hiBatch8.guides] }, { ...arPosts, guides: [...arPosts.guides, ...arBatch1.guides, ...arBatch2.guides, ...arBatch3.guides, ...arBatch4.guides, ...arBatch5.guides, ...arBatch6.guides, ...arBatch7.guides, ...arBatch8.guides, ...arBatch9.guides, ...arBatch10.guides, ...arBatch11.guides] }, { ...bnPosts, guides: [...bnPosts.guides, ...bnBatch1.guides, ...bnBatch2.guides, ...bnBatch3.guides, ...bnBatch4.guides, ...bnBatch5.guides, ...bnBatch6.guides, ...bnBatch7.guides, ...bnBatch8.guides, ...bnBatch9.guides, ...bnBatch10.guides, ...bnBatch11.guides] }, { ...viPosts, guides: [...viPosts.guides, ...viBatch1.guides, ...viBatch2.guides, ...viBatch3.guides, ...viBatch4.guides, ...viBatch5.guides, ...viBatch6.guides, ...viBatch7.guides, ...viBatch8.guides, ...viBatch9.guides, ...viBatch10.guides] }, zhPosts]
  .map((entry) => ({ ...entry, guides: normalizeLocalizedGuides(entry.guides as (Partial<LocalizedGuide> & { description?: string })[]) }))

translations.push({ locale: 'es', guides: normalizeLocalizedGuides(esBatch2.guides as (Partial<LocalizedGuide> & { description?: string })[]) })
translations.push({ locale: 'es', guides: normalizeLocalizedGuides(esBatch3.guides as (Partial<LocalizedGuide> & { description?: string })[]) })
translations.push({ locale: 'es', guides: normalizeLocalizedGuides(esBatch4.guides as (Partial<LocalizedGuide> & { description?: string })[]) })
translations.push({ locale: 'es', guides: normalizeLocalizedGuides(esBatch5.guides as (Partial<LocalizedGuide> & { description?: string })[]) })
translations.push({ locale: 'es', guides: normalizeLocalizedGuides(esBatch6.guides as (Partial<LocalizedGuide> & { description?: string })[]) })
translations.push({ locale: 'es', guides: normalizeLocalizedGuides(esBatch7.guides as (Partial<LocalizedGuide> & { description?: string })[]) })
translations.push({ locale: 'es', guides: normalizeLocalizedGuides(esBatch8.guides as (Partial<LocalizedGuide> & { description?: string })[]) })
translations.push({ locale: 'es', guides: normalizeLocalizedGuides(esBatch9.guides as (Partial<LocalizedGuide> & { description?: string })[]) })
translations.push({ locale: 'es', guides: normalizeLocalizedGuides(esBatch10.guides as (Partial<LocalizedGuide> & { description?: string })[]) })
translations.push({ locale: 'es', guides: normalizeLocalizedGuides(esBatch11.guides as (Partial<LocalizedGuide> & { description?: string })[]) })
translations.push({ locale: 'vi', guides: normalizeLocalizedGuides(viBatch11.guides as (Partial<LocalizedGuide> & { description?: string })[]) })
translations.push({ locale: 'zh-CN', guides: normalizeLocalizedGuides(zhBatch1.guides as (Partial<LocalizedGuide> & { description?: string })[]) })
translations.push({ locale: 'zh-CN', guides: normalizeLocalizedGuides(zhBatch2.guides as (Partial<LocalizedGuide> & { description?: string })[]) })
translations.push({ locale: 'zh-CN', guides: normalizeLocalizedGuides(zhBatch3.guides as (Partial<LocalizedGuide> & { description?: string })[]) })
translations.push({ locale: 'zh-CN', guides: normalizeLocalizedGuides(zhBatch4.guides as (Partial<LocalizedGuide> & { description?: string })[]) })
translations.push({ locale: 'zh-CN', guides: normalizeLocalizedGuides(zhBatch5.guides as (Partial<LocalizedGuide> & { description?: string })[]) })
translations.push({ locale: 'zh-CN', guides: normalizeLocalizedGuides(zhBatch6.guides as (Partial<LocalizedGuide> & { description?: string })[]) })
translations.push({ locale: 'zh-CN', guides: normalizeLocalizedGuides(zhBatch7.guides as (Partial<LocalizedGuide> & { description?: string })[]) })
translations.push({ locale: 'zh-CN', guides: normalizeLocalizedGuides(zhBatch8.guides as (Partial<LocalizedGuide> & { description?: string })[]) })
translations.push({ locale: 'zh-CN', guides: normalizeLocalizedGuides(zhBatch9.guides as (Partial<LocalizedGuide> & { description?: string })[]) })
translations.push({ locale: 'zh-CN', guides: normalizeLocalizedGuides(zhBatch10.guides as (Partial<LocalizedGuide> & { description?: string })[]) })
translations.push({ locale: 'zh-CN', guides: normalizeLocalizedGuides(zhBatch11.guides as (Partial<LocalizedGuide> & { description?: string })[]) })
translations.push(...rolling40.map((entry) => ({ locale: entry.locale, guides: normalizeLocalizedGuides(entry.guides as (Partial<LocalizedGuide> & { description?: string })[]) })))
translations.push(...rolling41.map((entry) => ({ locale: entry.locale, guides: normalizeLocalizedGuides(entry.guides as (Partial<LocalizedGuide> & { description?: string })[]) })))
translations.push(...rolling42.map((entry) => ({ locale: entry.locale, guides: normalizeLocalizedGuides(entry.guides as (Partial<LocalizedGuide> & { description?: string })[]) })))
translations.push(...rolling43.map((entry) => ({ locale: entry.locale, guides: normalizeLocalizedGuides(entry.guides as (Partial<LocalizedGuide> & { description?: string })[]) })))
translations.push(...rolling44.map((entry) => ({ locale: entry.locale, guides: normalizeLocalizedGuides(entry.guides as (Partial<LocalizedGuide> & { description?: string })[]) })))
translations.push(...rolling45.map((entry) => ({ locale: entry.locale, guides: normalizeLocalizedGuides(entry.guides as (Partial<LocalizedGuide> & { description?: string })[]) })))
translations.push(...rolling46.map((entry) => ({ locale: entry.locale, guides: normalizeLocalizedGuides(entry.guides as (Partial<LocalizedGuide> & { description?: string })[]) })))
translations.push(...rolling47.map((entry) => ({ locale: entry.locale, guides: normalizeLocalizedGuides(entry.guides as (Partial<LocalizedGuide> & { description?: string })[]) })))
translations.push(...rolling48.map((entry) => ({ locale: entry.locale, guides: normalizeLocalizedGuides(entry.guides as (Partial<LocalizedGuide> & { description?: string })[]) })))
translations.push(...rolling49.map((entry) => ({ locale: entry.locale, guides: normalizeLocalizedGuides(entry.guides as (Partial<LocalizedGuide> & { description?: string })[]) })))
translations.push(...rolling50.map((entry) => ({ locale: entry.locale, guides: normalizeLocalizedGuides(entry.guides as (Partial<LocalizedGuide> & { description?: string })[]) })))
translations.push(...rolling51.map((entry) => ({ locale: entry.locale, guides: normalizeLocalizedGuides(entry.guides as (Partial<LocalizedGuide> & { description?: string })[]) })))
translations.push(...rolling52.map((entry) => ({ locale: entry.locale, guides: normalizeLocalizedGuides(entry.guides as (Partial<LocalizedGuide> & { description?: string })[]) })))

export const LANGUAGE_PACKS: LanguagePack[] = basePacks.map((pack) => {
  const guides = new Map(pack.guides.map((guide) => [guide.topic, guide]))
  translations.filter((entry) => entry.locale === pack.locale).forEach((entry) => {
    entry.guides.forEach((guide) => guides.set(guide.topic, guide))
  })
  return { ...pack, guides: [...guides.values()] }
})

export function languagePack(locale: string, hub: string): LanguagePack | undefined {
  return LANGUAGE_PACKS.find((pack) => pack.locale.toLowerCase() === locale.toLowerCase() && pack.hub === hub)
}

/** A block of the wrong shape renders as an empty page: one bad table cell loses the whole guide. */
function hasRenderableText(block: Block): boolean {
  const text = (value: unknown) => typeof value === 'string'
  switch (block.t) {
    case 'ul':
    case 'ol': return block.items.every(text)
    case 'steps': return block.items.every((item) => text(item.h) && text(item.x))
    case 'table': return block.head.every(text) && block.rows.every((row) => row.every(text))
    default: return text(block.x)
  }
}

export function localizedContentIssues(): string[] {
  const issues: string[] = []
  const locales = new Set<string>()
  const urls = new Set<string>()
  for (const pack of LANGUAGE_PACKS) {
    if (locales.has(pack.locale.toLowerCase())) issues.push(`duplicate locale ${pack.locale}`)
    locales.add(pack.locale.toLowerCase())
    if (!pack.guides.length) issues.push(`${pack.locale} has no guides`)
    for (const guide of pack.guides) {
      const route = guidePath(pack, guide.slug)
      if (urls.has(route)) issues.push(`duplicate URL ${route}`)
      urls.add(route)
      if (!guide.title || !guide.answer || !guide.metaDescription) issues.push(`${route} is missing SEO or answer copy`)
      if (guide.metaTitle.length > 90) issues.push(`${route} meta title exceeds 90 characters`)
      const cjk = /[\u3400-\u9fff]/u.test(`${guide.title} ${guide.answer}`)
      const descriptionMin = cjk ? 45 : 100
      const descriptionMax = cjk ? 180 : 220
      if (guide.metaDescription.length < descriptionMin || guide.metaDescription.length > descriptionMax) issues.push(`${route} meta description must be ${descriptionMin} to ${descriptionMax} characters`)
      if (guide.faqs.length < 3) issues.push(`${route} needs at least three visible FAQs`)
      const body = guide.body
        ? JSON.stringify(guide.body)
        : (guide.sections || []).flatMap((section) => [section.heading, ...section.paragraphs, ...(section.steps || []).flatMap((step) => [step.heading, step.text])]).join(' ')
      const hasCjk = /[\u3400-\u9fff]/u.test(body)
      const words = body.trim().split(/\s+/).filter(Boolean).length
      const cjkCharacters = [...body.replace(/\s/g, '')].length
      if (hasCjk ? cjkCharacters < 800 : words < 250) issues.push(`${route} has ${hasCjk ? `${cjkCharacters} CJK characters` : `${words} body words`}, needs ${hasCjk ? 'at least 800 CJK characters' : 'at least 250 words'}`)
      for (const block of guide.body || []) {
        if (!hasRenderableText(block)) issues.push(`${route} has a malformed ${block.t} block`)
      }
      if (!guide.tool || !guide.ctaLabel) issues.push(`${route} needs a real tool and localized CTA`)
      for (const prose of [guide.title, guide.answer, body, ...guide.faqs.flatMap((faq) => [faq.q, faq.a])]) {
        if (prose.includes(String.fromCharCode(0x2014))) issues.push(`${route} contains an em dash`)
      }
    }
  }
  const topics = [...new Set(LANGUAGE_PACKS.flatMap((pack) => pack.guides.map((guide) => guide.topic)))]
  for (const topic of topics) {
    const present = LANGUAGE_PACKS.filter((pack) => pack.guides.some((guide) => guide.topic === topic)).length
    if (present !== LANGUAGE_PACKS.length) issues.push(`${topic} is translated in ${present}/${LANGUAGE_PACKS.length} locales`)
  }
  return issues
}
