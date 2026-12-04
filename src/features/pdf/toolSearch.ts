import { CATEGORY_LABEL, type ToolMeta } from './toolsMeta'

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

/**
 * Ranks tools for a query. Every word of the query must appear somewhere (name, summary, tags,
 * category or description); matches in the name count most, then tags, then everything else.
 * "jpg pdf" finds JPG to PDF and PDF to JPG; "kindle" finds the ebook tools through their tags.
 */
export function searchTools(tools: ToolMeta[], query: string, limit = 50): ToolMeta[] {
  const words = norm(query).split(' ').filter(Boolean)
  if (!words.length) return []
  const scored: { t: ToolMeta; s: number }[] = []
  for (const t of tools) {
    const name = norm(t.name)
    const tags = norm((t.tags || []).join(' ') + ' ' + t.slug.replace(/-/g, ' '))
    const rest = norm(`${t.short} ${CATEGORY_LABEL[t.category]} ${t.description}`)
    let s = 0
    let ok = true
    for (const w of words) {
      const inName = name.split(' ').some((x) => x.startsWith(w))
      const inTags = tags.includes(w)
      const inRest = rest.includes(w)
      if (!inName && !inTags && !inRest && !name.includes(w)) {
        ok = false
        break
      }
      s += inName ? 10 : name.includes(w) ? 6 : inTags ? 4 : 1
    }
    if (!ok) continue
    if (name === norm(query)) s += 50
    else if (name.startsWith(norm(query))) s += 20
    scored.push({ t, s })
  }
  return scored
    .sort((a, b) => b.s - a.s || a.t.name.localeCompare(b.t.name))
    .slice(0, limit)
    .map((x) => x.t)
}
