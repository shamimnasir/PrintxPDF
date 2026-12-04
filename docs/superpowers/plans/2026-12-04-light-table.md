# Light Table Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the approved Light table design (`docs/design/light-table/`) into printxpdf.com.

**Architecture:** A fourth design preset, `table`, carries colour and type through the existing CSS tokens, so all prerendered pages change at once. New markup is limited to the home page, the tool workbench and the tools index. A dropped file travels between pages through a small in-memory handoff that the shared `Dropzone` picks up, so every tool accepts it without its own change.

**Tech Stack:** React 19, Vite, TypeScript, vitest (jsdom), Playwright, pdf.js, `@fontsource-variable/fraunces`, `@fontsource-variable/inter-tight`.

**Spec:** `docs/superpowers/specs/2026-12-04-light-table-design.md`

## Global Constraints

- No em dashes anywhere (`src/content/__tests__/no-em-dash.test.ts`).
- Never claim "nothing is uploaded" on a server tool.
- Numbers on screen come from `TOOLS`, never typed.
- Titles, descriptions, canonicals, JSON-LD and internal links unchanged on prerendered pages; only the home h1, lead and added home links may differ.
- Text contrast at least 4.5:1 on desk and paper, both lamp states.
- No horizontal scroll at 390px; respect `prefers-reduced-motion`.
- Keep these hooks, the audits use them: `.dropzone`, `.tabs`, `main button.btn-acid.btn-lg`, `#level` as a `<select>`, home `form` with a text input and submit button.
- Work on branch `redesign-light-table`. Commit per task. **Never push or merge without the owner asking: pushing `main` deploys production.**
- Run test commands on their own, never piped through `grep` in an `&&` chain.

## File Structure

| File | Responsibility |
| --- | --- |
| `scripts/seo-snapshot.mjs` (new) | Records what crawlers see in `dist/`; diffs two records |
| `src/design/presets.ts` | Adds the `table` preset |
| `src/design/table.css` (new) | All Light table styling |
| `src/lib/handoff.ts` (new) | Carries a File from one page to the next |
| `src/lib/deskActions.ts` (new) | Which tools to offer for a given file |
| `src/components/ui/Dropzone.tsx` | Picks up a handed-over file |
| `src/components/home/CleanDemo.tsx` (new) | Hero demo |
| `src/components/home/DeskDrop.tsx` (new) | Drop anywhere, tray with next actions |
| `src/components/ui/PageStrip.tsx` (new) | First pages of a PDF |
| `src/pages/Home.tsx`, `src/pages/ToolsIndex.tsx` | New layouts |
| `src/features/pdf/GenericTool.tsx` | Page strip, level cards |
| `src/components/ui/ResultList.tsx` | Next actions under a result |
| `scripts/audit-contrast.mjs` (new) | Real-browser contrast sweep |

---

### Task 1: Branch and SEO baseline

**Files:** Create `scripts/seo-snapshot.mjs`

**Interfaces:** Produces `node scripts/seo-snapshot.mjs write <file>` and `node scripts/seo-snapshot.mjs diff <a> <b>` (exit 1 on difference).

- [ ] **Step 1: Branch and keep the design documents**

```bash
git checkout -b redesign-light-table
git add docs/design docs/superpowers tasks/todo.md
git commit -m "Add the Light table mockups, spec and plan"
```

- [ ] **Step 2: Write the script**

```js
// What a crawler sees on every built page, so a redesign can prove it changed only the paint.
import { readFile, writeFile, readdir } from 'node:fs/promises'
import path from 'node:path'

const DIST = path.resolve(import.meta.dirname, '../dist')
const all = (re, s) => [...s.matchAll(re)].map((m) => m[1])
const text = (s) => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()

async function snapshot() {
  const files = (await readdir(DIST, { recursive: true })).filter((f) => f.endsWith('index.html')).sort()
  const out = {}
  for (const f of files) {
    const html = await readFile(path.join(DIST, f), 'utf8')
    out[f] = {
      title: all(/<title>([\s\S]*?)<\/title>/g, html),
      description: all(/<meta name="description" content="([^"]*)"/g, html),
      canonical: all(/<link rel="canonical" href="([^"]*)"/g, html),
      h1: all(/<h1[^>]*>([\s\S]*?)<\/h1>/g, html).map(text),
      schema: all(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g, html),
      links: [...new Set(all(/<a [^>]*href="(\/[^"#]*)"/g, html))].sort(),
    }
  }
  return out
}

const [cmd, a, b] = process.argv.slice(2)
if (cmd === 'write') {
  const s = await snapshot()
  await writeFile(a, JSON.stringify(s))
  console.log(`${Object.keys(s).length} pages recorded in ${a}`)
} else if (cmd === 'diff') {
  const x = JSON.parse(await readFile(a, 'utf8'))
  const y = JSON.parse(await readFile(b, 'utf8'))
  const problems = []
  for (const page of new Set([...Object.keys(x), ...Object.keys(y)])) {
    if (!x[page] || !y[page]) { problems.push(`${page}: ${x[page] ? 'removed' : 'added'}`); continue }
    for (const k of ['title', 'description', 'canonical', 'h1', 'schema']) {
      if (page === 'index.html' && k === 'h1') continue
      if (JSON.stringify(x[page][k]) !== JSON.stringify(y[page][k])) problems.push(`${page}: ${k} changed`)
    }
    const lost = x[page].links.filter((l) => !y[page].links.includes(l))
    if (lost.length) problems.push(`${page}: lost links ${lost.slice(0, 5).join(' ')}`)
  }
  console.log(problems.length ? problems.slice(0, 60).join('\n') + `\n${problems.length} differences` : 'No SEO differences')
  process.exit(problems.length ? 1 : 0)
} else {
  console.error('usage: seo-snapshot.mjs write <file> | diff <before> <after>')
  process.exit(2)
}
```

- [ ] **Step 3: Record the baseline from the untouched site**

Run: `npm run build`
Run: `mkdir -p audit && node scripts/seo-snapshot.mjs write audit/seo-before.json`
Expected: `NNNN pages recorded in audit/seo-before.json`. `audit/` is local output; do not commit it.

- [ ] **Step 4: Commit**

```bash
git add scripts/seo-snapshot.mjs
git commit -m "Add an SEO snapshot to guard the redesign"
```

---

### Task 2: The `table` preset, fonts and tokens

**Files:**
- Create: `src/design/table.css`, `src/design/__tests__/table.test.ts`
- Modify: `src/design/presets.ts`, `src/admin/config.ts:47,105`, `src/admin/sections.tsx:161`, `src/main.tsx:16-25`, `src/index.css` (one import line at the top), `public/site-config.json`, `package.json`

**Interfaces:** Produces `DesignId` including `'table'`; CSS variables `--sheet`, `--sheet-ink`, `--sheet-soft`, `--sheet-link`, `--desk`, `--on`, `--dim`, `--acid`, `--acid-fg`.

- [ ] **Step 1: Failing test**

```ts
/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { DESIGNS, isDesignId, fontHref } from '../presets'

const css = readFileSync('src/design/table.css', 'utf8')

function tokens(selector: string) {
  const start = css.indexOf(selector + ' {')
  expect(start, selector).toBeGreaterThanOrEqual(0)
  const body = css.slice(start, css.indexOf('}', start))
  return Object.fromEntries([...body.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]))
}
function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m)
  return (x + 0.05) / (y + 0.05)
}

describe('table design', () => {
  it('is a registered preset that needs no font host', () => {
    expect(isDesignId('table')).toBe(true)
    expect(DESIGNS.table.theme.accent).toBe('#ff7a45')
    expect(fontHref('table')).toBeNull()
  })

  const desk = tokens("[data-design='table']")
  const day = { ...desk, ...tokens("[data-design='table'][data-theme='light']") }
  for (const [name, t] of [['desk', desk], ['daylight', day]] as const) {
    it(`${name}: every text pair reaches 4.5:1`, () => {
      const pairs = [['on', 'desk'], ['dim', 'desk'], ['desk-link', 'desk'], ['sheet-ink', 'sheet'], ['sheet-soft', 'sheet'], ['sheet-link', 'sheet'], ['acid-fg', 'acid']]
      for (const [fg, bg] of pairs) expect(contrast(t[fg], t[bg]), `${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5)
    })
  }
})
```

- [ ] **Step 2: Run it, expect failure**

Run: `npx vitest run src/design`
Expected: FAIL, `ENOENT ... src/design/table.css`

- [ ] **Step 3: Install the fonts**

```bash
npm install @fontsource-variable/fraunces @fontsource-variable/inter-tight
```

- [ ] **Step 4: Create `src/design/table.css`**

```css
/* Light table: a dark work desk with paper sheets on it. The desk is the default so the
   prerendered page paints correctly before any script; daylight is data-theme='light'. */
[data-design='table'] {
  --desk: #101c19;
  --desk-2: #172723;
  --desk-line: #2c3f39;
  --on: #f4f1ea;
  --dim: #a9b8b2;
  --desk-link: #ff9a70;
  --sheet: #fffdf8;
  --sheet-ink: #1c1b18;
  --sheet-soft: #6b675d;
  --sheet-rule: #e6e1d5;
  --sheet-link: #a63f15;
  --acid: #ff7a45;
  --acid-fg: #231007;
  --acid-2: #ff6a2e;
  --acid-dim: #ffb293;

  --bg: var(--desk);
  --bg-2: var(--desk-2);
  --bg-3: var(--desk-line);
  --fg: var(--on);
  --fg-muted: var(--dim);
  --line: var(--desk-line);
  --card: var(--sheet);
  --link: var(--desk-link);
  --grid: rgba(244, 241, 234, 0.045);

  --font-display: 'Fraunces Variable', Georgia, serif;
  --font-body: 'Inter Tight Variable', system-ui, -apple-system, 'Segoe UI', sans-serif;
  --fw-display: 600;
  --lh-display: 1.06;
  --tt-display: none;
  --tt-ui: none;
  --ls-display: -0.015em;
  --ls-ui: 0em;
  --ls-wide: 0.08em;

  --bw: 1px;
  --bw-thin: 1px;
  --radius: 6px;
  --radius-pill: 999px;
  --shadow: 0 1px 2px rgba(0, 0, 0, 0.25), 0 18px 40px -18px rgba(0, 0, 0, 0.55);
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.3);
  --shadow-acid: 0 12px 28px -12px rgba(255, 122, 69, 0.6);
  --shadow-hover: 0 2px 4px rgba(0, 0, 0, 0.3), 0 28px 50px -20px rgba(0, 0, 0, 0.65);
  --shadow-active: 0 1px 2px rgba(0, 0, 0, 0.3);
  --shadow-hover-sm: var(--shadow-sm);
  --shadow-active-sm: none;
  --shadow-card-hover: var(--shadow-hover);
  --focus-ring: 0 0 0 3px var(--acid);
  --press-hover: translateY(-2px);
  --press-active: translateY(0);
  --lift-card: translateY(-4px) rotate(-0.4deg);

  --footer-bg: var(--desk);
  --footer-fg: var(--on);
  --footer-muted: var(--dim);
  --footer-accent: var(--desk-link);
  --band-bg: var(--desk-2);
  --band-fg: var(--on);
  --mark-bg: transparent;
  --mark-fg: var(--desk-link);
  --mark-style: italic;
  color-scheme: dark;
}
[data-design='table'][data-theme='light'] {
  --desk: #e7e3d8;
  --desk-2: #dedacd;
  --desk-line: #c6c1b2;
  --on: #18201d;
  --dim: #45524d;
  --desk-link: #8f3510;
  --grid: rgba(24, 32, 29, 0.06);
  color-scheme: light;
}

/* the cutting mat */
[data-design='table'] body {
  background-image: linear-gradient(var(--grid) 1px, transparent 1px), linear-gradient(90deg, var(--grid) 1px, transparent 1px);
  background-size: 32px 32px;
}

/* anything made of paper re-declares the text tokens, so its contents read as ink on stock */
[data-design='table'] :is(.card:not(.card-ink):not(.card-acid), .sheet, .dropzone, .nav-menu, .tool-skeleton, .file-row, .result-row, .cmdk) {
  --fg: var(--sheet-ink);
  --fg-muted: var(--sheet-soft);
  --line: var(--sheet-rule);
  --link: var(--sheet-link);
  --bg: var(--sheet);
  --bg-2: #f6f2e8;
  --bg-3: var(--sheet-rule);
  --card: var(--sheet);
  --mark-fg: var(--sheet-link);
  background-color: var(--sheet);
  color: var(--sheet-ink);
  color-scheme: light;
}
[data-design='table'] .card-ink { background: var(--desk-2); color: var(--on); border-color: var(--desk-line); }
[data-design='table'] .card-acid { --fg: var(--acid-fg); --fg-muted: var(--acid-fg); --link: var(--acid-fg); background: var(--acid); color: var(--acid-fg); }

[data-design='table'] .header { background: color-mix(in srgb, var(--desk) 92%, transparent); border-bottom: 1px solid var(--desk-line); backdrop-filter: blur(8px); }
[data-design='table'] :is(.btn, .nav-btn, .tab, .badge, .search-trigger, .cat-chip) { border-radius: var(--radius-pill); }
[data-design='table'] .btn-acid { background: var(--acid); color: var(--acid-fg); border-color: var(--acid); font-weight: 700; }
[data-design='table'] .footer { border-top: 1px solid var(--desk-line); }
[data-design='table'] .acid-mark, [data-design='table'] h1 em { color: var(--desk-link); font-style: italic; background: none; }
[data-design='table'] :is(.dropzone:hover, .dropzone.over) { outline: 2px dashed var(--acid); outline-offset: -10px; }

/* ---------- home ---------- */
.desk-hero { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 3rem; align-items: center; padding-block: 3rem 2rem; }
.desk-hero h1 { max-width: 19ch; font-size: clamp(2.2rem, 4.4vw, 3.6rem); }
.desk-link-form { display: flex; gap: .4rem; padding: .4rem; border-radius: 999px; background: var(--sheet, var(--card)); max-width: 34rem; }
.desk-link-form input { flex: 1; min-width: 0; border: 0; background: transparent; padding: .7rem 1rem; font: inherit; color: var(--sheet-ink, var(--fg)); }
.demo { position: relative; min-height: 400px; padding: 1.75rem; }
.demo-label { font-size: .75rem; color: var(--fg-muted); margin: 0 0 .75rem; }
.demo-line { height: .6rem; margin: .55rem 0; background: var(--line); border-radius: 3px; }
.demo-junk { background: repeating-linear-gradient(45deg, #f3d9c8 0 10px, #f8e8de 10px 20px); border-radius: 4px; height: 52px; margin: .75rem 0; overflow: hidden; transition: height .5s ease, margin .5s ease, opacity .35s ease; font-size: .75rem; display: grid; place-items: center; color: #5c3a28; }
.demo.is-clean .demo-junk { height: 0; margin: 0; opacity: 0; }
.demo .crop { position: absolute; width: 22px; height: 22px; border: 2px solid var(--acid); opacity: 0; transition: opacity .4s ease .35s; }
.demo.is-clean .crop { opacity: 1; }
.crop.c1 { top: 12px; left: 12px; border-width: 2px 0 0 2px; }
.crop.c2 { top: 12px; right: 12px; border-width: 2px 2px 0 0; }
.crop.c3 { bottom: 70px; left: 12px; border-width: 0 0 2px 2px; }
.crop.c4 { bottom: 70px; right: 12px; border-width: 0 2px 2px 0; }
.job-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1.25rem; }
.job { display: block; padding: 1.1rem; text-decoration: none; min-height: 180px; }
.job h3 { margin: .75rem 0 .25rem; font-size: 1.2rem; }
.job p { margin: 0; font-size: .9rem; color: var(--fg-muted); }
.job-art { height: 62px; border-radius: 4px; background: repeating-linear-gradient(var(--line) 0 5px, transparent 5px 13px); position: relative; }
.job-art::after { content: ''; position: absolute; inset: 14px 30% 14px 8px; border-radius: 3px; background: var(--acid); opacity: .85; }
.job:nth-child(2) .job-art::after { inset: 8px 8px 30px 55%; }
.job:nth-child(3) .job-art::after { inset: 22px 12% 26px 20%; background: var(--sheet-ink, var(--fg)); }
.job:nth-child(4) .job-art::after { inset: 40px 40% 6px 8px; }
.job:nth-child(5) .job-art::after { inset: 6px 62% 6px 8px; }
.job:nth-child(6) .job-art::after { inset: 6px 8px 6px 62%; }
.job:nth-child(7) .job-art::after { inset: 30px 8px 12px 8px; }
.job:nth-child(8) .job-art::after { inset: 8px 25% 34px 25%; }
.drop-veil { position: fixed; inset: 0; z-index: 90; display: grid; place-items: center; background: rgba(10, 18, 16, .88); color: #f4f1ea; font: 600 clamp(1.6rem, 4vw, 2.6rem) var(--font-display); border: 3px dashed var(--acid); pointer-events: none; }
.tray { margin-top: 1.25rem; padding: 1.25rem; display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 1.25rem; align-items: start; }
.tray-actions { display: flex; flex-wrap: wrap; gap: .5rem; }
.page-strip { display: flex; gap: .75rem; overflow-x: auto; padding: .5rem 0; }
.page-strip canvas { width: 108px; height: auto; border-radius: 3px; box-shadow: 0 8px 18px -10px rgba(0, 0, 0, .6); background: #fff; }
.next-actions { margin-top: .75rem; display: flex; flex-wrap: wrap; gap: .5rem; align-items: center; }

/* ---------- choice cards ---------- */
.choice-cards { display: grid; gap: .5rem; }
.choice-cards label { display: flex; gap: .6rem; align-items: flex-start; padding: .7rem .8rem; border: 1px solid var(--line); border-radius: var(--radius); cursor: pointer; }
.choice-cards label:has(input:checked) { border-color: var(--acid); box-shadow: inset 0 0 0 1px var(--acid); }
.choice-cards small { display: block; color: var(--fg-muted); }

/* ---------- drawers ---------- */
.cat-chips.is-sticky { position: sticky; top: var(--header-h); z-index: 20; background: var(--bg); padding-block: .6rem; flex-wrap: nowrap; overflow-x: auto; }
.cat-chips.is-sticky .cat-chip { white-space: nowrap; }
.drawer { scroll-margin-top: calc(var(--header-h) + 64px); margin-bottom: 2.5rem; }
.drawer > .cat-head { display: inline-flex; gap: 1rem; align-items: baseline; padding: .7rem 1.2rem; border-radius: 10px 10px 0 0; background: var(--sheet, var(--card)); color: var(--sheet-ink, var(--fg)); }
.drawer > .cat-head a { color: var(--sheet-soft, var(--fg-muted)); }
.drawer-body { padding: 1.25rem; border-radius: 0 10px 10px 10px; background: var(--desk-2, var(--bg-2)); }

@media (max-width: 900px) {
  .desk-hero { grid-template-columns: minmax(0, 1fr); }
  .job-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 520px) {
  .job-grid, .tray { grid-template-columns: minmax(0, 1fr); }
  .desk-link-form { flex-direction: column; border-radius: 14px; }
}
@media (prefers-reduced-motion: reduce) {
  .demo-junk, .demo .crop { transition: none; }
}
```

- [ ] **Step 5: Import it.** In `src/index.css`, add as the first lines:

```css
@import '@fontsource-variable/fraunces';
@import '@fontsource-variable/inter-tight';
```

and in `src/main.tsx` and `src/entry-server.tsx` nothing changes for CSS; add after `import './index.css'` in `src/main.tsx`:

```ts
import './design/table.css'
```

It must come after `index.css` so its tokens win over `[data-theme='dark']`.

- [ ] **Step 6: Register the preset** in `src/design/presets.ts`:

```ts
export type DesignId = 'table' | 'blocks' | 'paper' | 'studio'
```

Add as the first entry of `DESIGNS`:

```ts
  table: {
    id: 'table',
    name: 'Light table',
    tagline: 'A dark work desk, bright paper sheets, one orange.',
    theme: { accent: '#ff7a45', accentFg: '#231007', ink: '#1c1b18', borderWidth: 1, radius: 6 },
    // self-hosted through @fontsource-variable, so no font host is asked for anything
    googleFamilies: [],
    swatch: { bg: '#101c19', card: '#fffdf8', ink: '#1c1b18', accent: '#ff7a45', fontDisplay: "'Fraunces Variable', Georgia, serif" },
  },
```

and `export const DESIGN_IDS: DesignId[] = ['table', 'blocks', 'paper', 'studio']`.

- [ ] **Step 7: Admin and config.** In `src/admin/config.ts` line 47 use `design: 'table' | 'blocks' | 'paper' | 'studio'`. Line 105 default theme becomes:

```ts
  theme: { accent: '#ff7a45', accentFg: '#231007', ink: '#1c1b18', paper: '#fffdf8', alarm: '#ff3b1f', defaultMode: 'dark', borderWidth: 1, radius: 6, design: 'table' },
```

Copy the same values into `theme` in `public/site-config.json`, and set `home.showMarquee` to `false` there. In `src/admin/sections.tsx:161` change the description to `"Four looks. Choosing one also sets its colours and shape below, which you can then adjust. To preview a design without publishing it, add ?design=table (or studio, paper, blocks) to any page URL."`.

- [ ] **Step 8: No daylight flash for new visitors.** In `src/main.tsx` replace the two `applyTheme` lines before the preview block with:

```ts
// a visitor who never chose gets the published default at once, not the operating system's guess
const hasChoice = () => localStorage.getItem('pxp:settings') !== null
const currentTheme = () => (hasChoice() ? store.getSettings().theme : getConfig().theme.defaultMode)
applyTheme(currentTheme())
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme(currentTheme()))
```

- [ ] **Step 9: Verify**

Run: `npx vitest run src/design`, expect PASS
Run: `npx tsc --noEmit -p tsconfig.app.json`, expect no output
Run: `npm test`, expect all pass

- [ ] **Step 10: Commit**

```bash
git add src public/site-config.json package.json package-lock.json
git commit -m "Add the Light table design preset"
```

---

### Task 3: Contrast sweep, then fix what it finds

**Files:** Create `scripts/audit-contrast.mjs`; modify `src/design/table.css` only.

**Interfaces:** Produces `node scripts/audit-contrast.mjs` (needs `dist/` served on 4175; exit 1 on failures).

- [ ] **Step 1: Write the sweep**

```js
// Every visible run of text against the colour actually behind it, desk and daylight.
import { chromium } from 'playwright'

const BASE = process.env.AUDIT_BASE || 'http://localhost:4175'
const ROUTES = ['/', '/tools', '/tools/category/pdf-organize', '/tools/compress-pdf', '/tools/sign-pdf', '/tools/merge-pdf', '/tools/word-counter', '/tools/ppt-to-pdf', '/print', '/print?sample=sourdough', '/donate', '/blog', '/blog/edit/how-to-edit-a-pdf', '/privacy', '/signin', '/api', '/wordpress', '/extensions/chrome', '/no-such-page']

const probe = () => {
  const parse = (c) => (c.match(/[\d.]+/g) || []).map(Number)
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b) }
  const behind = (el) => { for (; el; el = el.parentElement) { const s = getComputedStyle(el); if (s.backgroundImage !== 'none' && el !== document.body) return null; const c = parse(s.backgroundColor); if (c.length === 3 || c[3] > 0.9) return c } return parse(getComputedStyle(document.body).backgroundColor) }
  const bad = []
  for (const el of document.querySelectorAll('body *')) {
    const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1)
    if (!own || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || el.closest('[aria-hidden="true"], :disabled, .nav-menu')) continue
    const s = getComputedStyle(el); const bg = behind(el); const fg = parse(s.color)
    if (!bg || !/^rgb/.test(s.color)) continue
    const [a, b] = [lum(fg), lum(bg)].sort((m, n) => n - m); const ratio = (a + 0.05) / (b + 0.05)
    const large = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.66 && Number(s.fontWeight) >= 700)
    if (ratio < (large ? 3 : 4.5)) bad.push(`${ratio.toFixed(2)} ${el.tagName.toLowerCase()}.${el.className} "${el.textContent.trim().slice(0, 40)}"`)
  }
  return [...new Set(bad)].slice(0, 12)
}

const browser = await chromium.launch()
let failures = 0
for (const theme of ['dark', 'light']) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' })
  await ctx.addInitScript((t) => localStorage.setItem('pxp:settings', JSON.stringify({ theme: t, defaultTextSize: 'M', defaultImageSize: 'large', defaultPageSize: 'A4' })), theme)
  const page = await ctx.newPage()
  for (const route of ROUTES) {
    await page.goto(BASE + route, { waitUntil: 'networkidle' })
    const bad = await page.evaluate(probe)
    if (bad.length) { failures += bad.length; console.log(`\n${theme} ${route}\n  ${bad.join('\n  ')}`) }
  }
  await ctx.close()
}
await browser.close()
console.log(failures ? `\n${failures} low-contrast items` : 'Contrast is fine')
process.exit(failures ? 1 : 0)
```

- [ ] **Step 2: Run it**

Run: `npm run build`
Start the server in the background: `npx serve dist -l 4175`
Run: `node scripts/audit-contrast.mjs`
Expected on first run: a list of failures, mostly paper components not yet in the paper selector.

- [ ] **Step 3: Fix each item in `table.css`.** The fix is almost always adding the component's class to the paper `:is(...)` list, or replacing a hard-coded colour with a token under `[data-design='table']`. Rebuild and rerun until it prints `Contrast is fine`.

- [ ] **Step 4: Look at it.** Open `/`, `/tools/compress-pdf`, `/tools/sign-pdf`, `/tools/edit-pdf`, `/print?sample=sourdough` and `/admin` at 1280 and 390 in the browser pane, both lamp states. The printed page preview in `/print` must still be white paper with black text.

- [ ] **Step 5: Commit**

```bash
git add scripts/audit-contrast.mjs src/design/table.css
git commit -m "Hold contrast on every page of the new design"
```

---

### Task 4: Carry a file from page to page

**Files:** Create `src/lib/handoff.ts`, `src/lib/deskActions.ts`, `src/lib/__tests__/handoff.test.ts`; modify `src/components/ui/Dropzone.tsx`.

**Interfaces:** Produces
`putHandoff(files: File[]): void`, `takeHandoff(accept?: string): File[]`, `matchesAccept(file: File, accept?: string): boolean`,
`deskActions(file: File): { slug: string; label: string }[]`.

- [ ] **Step 1: Failing test**

```ts
import { describe, expect, it } from 'vitest'
import { matchesAccept, putHandoff, takeHandoff } from '../handoff'
import { deskActions } from '../deskActions'
import { toolBySlug } from '../../features/pdf/toolsMeta'

const f = (name: string, type = '') => new File(['x'], name, { type })

describe('handoff', () => {
  it('gives a file once', () => {
    putHandoff([f('a.pdf', 'application/pdf')])
    expect(takeHandoff('.pdf').map((x) => x.name)).toEqual(['a.pdf'])
    expect(takeHandoff('.pdf')).toEqual([])
  })
  it('keeps a file for a page that can take it', () => {
    putHandoff([f('a.pdf', 'application/pdf')])
    expect(takeHandoff('image/*')).toEqual([])
    expect(takeHandoff('application/pdf')).toHaveLength(1)
  })
  it('reads the accept attribute the way a file picker does', () => {
    expect(matchesAccept(f('p.PNG', 'image/png'), 'image/*')).toBe(true)
    expect(matchesAccept(f('d.docx'), '.doc,.docx')).toBe(true)
    expect(matchesAccept(f('d.docx'), '.pdf')).toBe(false)
    expect(matchesAccept(f('anything'), undefined)).toBe(true)
  })
})

describe('deskActions', () => {
  it('only offers tools that exist', () => {
    for (const name of ['a.pdf', 'a.docx', 'a.xlsx', 'a.csv', 'a.html', 'a.jpg', 'a.unknown']) {
      const actions = deskActions(f(name))
      expect(actions.length).toBeGreaterThan(0)
      for (const a of actions) expect(toolBySlug(a.slug), a.slug).toBeTruthy()
    }
  })
  it('offers the five PDF jobs', () => {
    expect(deskActions(f('a.pdf')).map((a) => a.slug)).toEqual(['compress-pdf', 'sign-pdf', 'redact-pdf', 'split-pdf', 'pdf-to-word'])
  })
})
```

- [ ] **Step 2:** Run `npx vitest run src/lib/__tests__/handoff.test.ts`, expect FAIL (cannot resolve `../handoff`).

- [ ] **Step 3: `src/lib/handoff.ts`**

```ts
// A file dropped on one page, used on the next. Held in memory only: nothing is written to
// storage, and a reload forgets it.
let pending: File[] = []

export function matchesAccept(file: File, accept?: string): boolean {
  if (!accept?.trim()) return true
  const name = file.name.toLowerCase()
  return accept.split(',').map((a) => a.trim().toLowerCase()).some((a) =>
    a.startsWith('.') ? name.endsWith(a) : a.endsWith('/*') ? file.type.startsWith(a.slice(0, -1)) : file.type === a,
  )
}

export function putHandoff(files: File[]) {
  pending = files
}

export function takeHandoff(accept?: string): File[] {
  const taken = pending.filter((f) => matchesAccept(f, accept))
  if (taken.length) pending = []
  return taken
}
```

- [ ] **Step 4: `src/lib/deskActions.ts`**

```ts
export type DeskAction = { slug: string; label: string }

const PDF: DeskAction[] = [
  { slug: 'compress-pdf', label: 'Compress' },
  { slug: 'sign-pdf', label: 'Sign' },
  { slug: 'redact-pdf', label: 'Black out' },
  { slug: 'split-pdf', label: 'Split' },
  { slug: 'pdf-to-word', label: 'To Word' },
]

export function deskActions(file: File): DeskAction[] {
  const ext = file.name.split('.').pop()?.toLowerCase() || ''
  if (ext === 'pdf') return PDF
  if (ext === 'docx') return [{ slug: 'word-to-pdf', label: 'Make a PDF' }]
  if (ext === 'xlsx' || ext === 'csv') return [{ slug: 'excel-to-pdf', label: 'Make a PDF' }]
  if (ext === 'html') return [{ slug: 'html-to-pdf', label: 'Make a PDF' }]
  return [{ slug: 'jpg-to-pdf', label: 'Make a PDF' }]
}
```

- [ ] **Step 5:** Run the test, expect PASS. If a slug fails `toolBySlug`, take the right slug from `src/features/pdf/toolsMeta.ts`.

- [ ] **Step 6: Dropzone picks it up.** In `Dropzone.tsx` import `useEffect` and `takeHandoff`, and after `handle` add:

```tsx
  // a file carried over from the home page or the previous result lands here once
  const latest = useRef(handle)
  useEffect(() => {
    latest.current = handle
  })
  useEffect(() => {
    const files = takeHandoff(accept)
    if (files.length) latest.current(files)
  }, [accept])
```

and change `handle`'s signature to `(list: FileList | File[] | null)`.

- [ ] **Step 7:** Run `npm test`, `npx tsc --noEmit -p tsconfig.app.json`, `npm run lint`. Expect clean.

- [ ] **Step 8: Commit**

```bash
git add src/lib src/components/ui/Dropzone.tsx
git commit -m "Carry a dropped file to the next tool"
```

---

### Task 5: Home page

**Files:** Create `src/components/home/CleanDemo.tsx`, `src/components/home/DeskDrop.tsx`, `src/components/ui/PageStrip.tsx`; modify `src/pages/Home.tsx`, `public/site-config.json` (`home`), `src/admin/config.ts` (same defaults).

**Interfaces:** Consumes `putHandoff`, `deskActions`. Produces `<PageStrip file={File} max={number} />`, `<CleanDemo />`, `<DeskDrop />`.

- [ ] **Step 1: `PageStrip.tsx`**

```tsx
import { useEffect, useRef, useState } from 'react'

/** The first pages of a PDF, drawn in the tab. Renders nothing for other files or a locked one. */
export function PageStrip({ file, max = 3 }: { file: File; max?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [total, setTotal] = useState(0)
  const isPdf = /\.pdf$/i.test(file.name)

  useEffect(() => {
    if (!isPdf) return
    let stale = false
    const box = ref.current
    ;(async () => {
      try {
        // loaded only when someone actually adds a PDF
        const { loadPdf, renderPageToCanvas } = await import('../../lib/pdfjs')
        const pdf = await loadPdf(await file.arrayBuffer())
        if (stale) return
        setTotal(pdf.numPages)
        for (let i = 1; i <= Math.min(max, pdf.numPages); i++) {
          const canvas = await renderPageToCanvas(pdf, i, 0.35)
          if (stale) return
          canvas.setAttribute('role', 'img')
          canvas.setAttribute('aria-label', `Page ${i} of ${file.name}`)
          box?.appendChild(canvas)
        }
      } catch {
        // password protected or damaged: the tool itself says so when run
      }
    })()
    return () => {
      stale = true
      box?.replaceChildren()
    }
  }, [file, max, isPdf])

  if (!isPdf) return null
  return (
    <div>
      <div className="page-strip" ref={ref} />
      {total > max && <p className="muted" style={{ margin: 0, fontSize: '0.8rem' }}>First {max} of {total} pages</p>}
    </div>
  )
}
```

- [ ] **Step 2: `CleanDemo.tsx`**

```tsx
import { useEffect, useState } from 'react'

const Lines = ({ widths }: { widths: number[] }) => (
  <>
    {widths.map((w, i) => (
      <div key={i} className="demo-line" style={{ width: `${w}%` }} />
    ))}
  </>
)

/** An illustration of the page cleaner, labelled as one. */
export function CleanDemo() {
  const [clean, setClean] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setClean(true), 1800)
    return () => clearTimeout(t)
  }, [])
  return (
    <div className={`sheet card demo${clean ? ' is-clean' : ''}`}>
      <p className="demo-label">Example: a recipe page</p>
      <strong style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem' }}>Weeknight tomato soup</strong>
      <div aria-hidden="true">
        <div className="demo-junk">Advertisement</div>
        <Lines widths={[96, 88, 92]} />
        <div className="demo-junk">Subscribe to our newsletter</div>
        <Lines widths={[90, 70]} />
        <div className="demo-junk">You may also like</div>
        <Lines widths={[94, 82, 60]} />
        <span className="crop c1" /><span className="crop c2" /><span className="crop c3" /><span className="crop c4" />
      </div>
      <button type="button" className="btn btn-sm btn-acid" style={{ marginTop: '1rem' }} aria-pressed={clean} onClick={() => setClean((c) => !c)}>
        {clean ? 'Show the mess again' : 'Clean it'}
      </button>
    </div>
  )
}
```

- [ ] **Step 3: `DeskDrop.tsx`**

```tsx
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { deskActions } from '../../lib/deskActions'
import { putHandoff } from '../../lib/handoff'
import { formatBytes } from '../../lib/download'
import { PageStrip } from '../ui/PageStrip'

const hasFiles = (e: DragEvent) => !!e.dataTransfer?.types.includes('Files')

/** The whole window takes a file; it then shows what can be done with it. */
export function DeskDrop() {
  const nav = useNavigate()
  const input = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [over, setOver] = useState(false)

  useEffect(() => {
    const enter = (e: DragEvent) => { if (hasFiles(e)) { e.preventDefault(); setOver(true) } }
    const leave = (e: DragEvent) => { if (!e.relatedTarget) setOver(false) }
    const drop = (e: DragEvent) => {
      if (!hasFiles(e)) return
      e.preventDefault()
      setOver(false)
      const first = e.dataTransfer?.files[0]
      if (first) setFile(first)
    }
    window.addEventListener('dragover', enter)
    window.addEventListener('dragleave', leave)
    window.addEventListener('drop', drop)
    return () => {
      window.removeEventListener('dragover', enter)
      window.removeEventListener('dragleave', leave)
      window.removeEventListener('drop', drop)
    }
  }, [])

  const open = (slug: string) => {
    if (!file) return
    putHandoff([file])
    nav(`/tools/${slug}`)
  }

  return (
    <div>
      {over && <div className="drop-veil">Let go. It goes on the table.</div>}
      <p className="muted" style={{ marginTop: '0.9rem' }}>
        or{' '}
        <button type="button" className="btn btn-sm" onClick={() => input.current?.click()}>choose a file</button>
        , or drag one anywhere
      </p>
      <input ref={input} type="file" hidden onChange={(e) => { setFile(e.target.files?.[0] ?? null); e.target.value = '' }} />
      {file && (
        <div className="sheet card tray" aria-live="polite">
          <PageStrip file={file} max={1} />
          <div>
            <strong>{file.name}</strong> <span className="muted">{formatBytes(file.size)}</span>
            <p className="muted">What should happen to it?</p>
            <div className="tray-actions">
              {deskActions(file).map((a) => (
                <button key={a.slug} type="button" className="btn btn-sm btn-acid" onClick={() => open(a.slug)}>{a.label}</button>
              ))}
              <button type="button" className="btn btn-sm btn-ghost" onClick={() => setFile(null)}>Put it away</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 4: `Home.tsx`.** Delete `onFile`, the `drag` state and `lastWord`. Keep `useSeo` untouched. Replace the first `<section>`, the PDF editor section and the "Popular PDF tools" header with the following; keep the 12 `ToolCard`s, the category grid, marquee, how-it-works, products and privacy blocks as they are.

```tsx
      <section className="container desk-hero">
        <div>
          <span className="eyebrow">{cfg.home.eyebrow.replace('{count}', String(tools.length))}</span>
          <h1>
            {cfg.home.headline1} <em>{cfg.home.headline2}</em>
          </h1>
          <p className="lead">{cfg.home.lead}</p>
          {/* a plain GET form, so it works before the JavaScript has loaded */}
          <form className="desk-link-form" action="/print" method="get" onSubmit={go}>
            <input type="text" name="url" inputMode="url" placeholder="Paste a link to any article or recipe" value={url} onChange={(e) => setUrl(e.target.value)} aria-label={cfg.home.urlCardTitle} />
            <button type="submit" className="btn btn-acid">Clean it</button>
          </form>
          <DeskDrop />
          <p className="muted" style={{ fontSize: '0.85rem' }}>
            Or try a <Link to="/print?sample=sourdough">sample page</Link>, or the <Link to="/extensions/chrome">extension</Link>.
          </p>
        </div>
        <CleanDemo />
      </section>

      <section className="section-tight">
        <div className="container">
          <h2>Pick up a sheet</h2>
          <div className="job-grid">
            {JOBS.map(([slug, title, text]) => (
              <Link key={slug} to={`/tools/${slug}`} className="card card-hover job">
                <span className="job-art" aria-hidden="true" style={{ display: 'block' }} />
                <h3>{title}</h3>
                <p>{text}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="container grid grid-2">
          <div className="card">
            <h3>{tools.length - serverCount} tools run in this tab</h3>
            <p>Your file stays on your computer. Close the tab and it is gone.</p>
          </div>
          <div className="card">
            <h3>{serverCount} tools use our server</h3>
            <p>They say so before you start. The file is sent securely, converted and deleted, with a fair-use limit of {PLAN_QUOTA.free} conversions a month.</p>
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="container card card-ink row between" style={{ gap: '1.5rem', flexWrap: 'wrap' }}>
          <div>
            <h2 style={{ margin: 0 }}>Free because people chip in.</h2>
            <p style={{ margin: '0.4rem 0 0' }}>No plans, no trials, no watermark. A donation unlocks nothing and pays for the server.</p>
          </div>
          <Link to="/donate" className="btn btn-acid">♥ Donate</Link>
        </div>
      </section>
```

Add above the component, with imports for `CleanDemo`, `DeskDrop` and `PLAN_QUOTA` (from `../lib/api`):

```tsx
const JOBS: [string, string, string][] = [
  ['compress-pdf', 'Make it smaller', 'Shrink a PDF that is too big to send.'],
  ['merge-pdf', 'Put them together', 'Several files, one PDF, in your order.'],
  ['redact-pdf', 'Black it out', 'Remove private details for good.'],
  ['sign-pdf', 'Sign it', 'Draw or type, place it, download.'],
  ['split-pdf', 'Take pages out', 'Split by range or every few pages.'],
  ['pdf-to-word', 'Get the words back', 'Turn a PDF into a Word document.'],
  ['ocr-pdf', 'Read a scan', 'Make scanned pages searchable.'],
  ['jpg-to-pdf', 'Photos to PDF', 'Pictures in, one tidy document out.'],
]
```

inside the component: `const serverCount = tools.filter((t) => t.status === 'server').length`. Render a job only when its slug is in `tools`, so hidden tools stay hidden: `JOBS.filter(([s]) => tools.some((t) => t.slug === s))`. Move the editor link into the products block by adding `['PDF editor', 'Add text, highlights, signatures and fields, and reorder pages. Your file stays in your browser.', '/tools/edit-pdf', 'Open the PDF editor']` as its first entry, and add `<Link to="/blog/edit/how-to-edit-a-pdf">How to edit a PDF</Link>` inside that card so the link is not lost. Above the 12 tool cards keep `<h2>Popular tools</h2>` and the "All N tools" link.

- [ ] **Step 5: Copy.** In `public/site-config.json` and the defaults in `src/admin/config.ts`: `headline1` = `"Drop anything on the table."`, `headline2` = `"Keep only what matters."`. Leave `site.tagline`, `site.description` and the lead unchanged.

- [ ] **Step 6: Journey check.** Build, serve, then in the browser pane at `/`: drop or choose a PDF, the tray shows page 1 and five buttons; press Compress; the compress page already lists the file. Repeat for Sign, Black out, Split, To Word. Type a link in the form and submit, land on `/print?url=…`. At 390px nothing scrolls sideways. Console has no errors.

- [ ] **Step 7:** `npm test`, `npx tsc --noEmit -p tsconfig.app.json`, `npm run lint`, then commit:

```bash
git add src public/site-config.json
git commit -m "Rebuild the home page as the work table"
```

---

### Task 6: Quiet tool pages

**Files:** Modify `src/features/pdf/GenericTool.tsx`, `src/components/ui/ResultList.tsx`.

**Interfaces:** Consumes `PageStrip`, `putHandoff`, `deskActions`.

- [ ] **Step 1: Show the pages.** In `GenericTool.tsx`, directly after `<FileList … />`:

```tsx
        {files[0] && <PageStrip file={files[0]} max={tool.multiple ? 1 : 3} />}
```

- [ ] **Step 2: Choice cards for compress level.** The `#level` select stays in the DOM for keyboard fallback and `audit:tools`. Wrap the select branch so that for compress the cards sit above it:

```tsx
            {tool.slug === 'compress-pdf' && fd.key === 'level' && fd.type === 'select' && (
              <div className="choice-cards" role="radiogroup" aria-label={fd.label}>
                {fd.options.map(([v, l]) => {
                  const [title, detail] = l.split(' · ')
                  return (
                    <label key={v}>
                      <input type="radio" name="level-card" checked={opts.level === v} onChange={() => setOpts({ ...opts, level: v })} />
                      <span><strong>{title}</strong><small>{detail}</small></span>
                    </label>
                  )
                })}
              </div>
            )}
```

and give the select `className={tool.slug === 'compress-pdf' && fd.key === 'level' ? 'select sr-only' : 'select'}` plus `tabIndex={tool.slug === 'compress-pdf' && fd.key === 'level' ? -1 : undefined}`. `.sr-only` already exists in `src/index.css`.

- [ ] **Step 3: Next actions under a result.** In `ResultList.tsx`, import `useNavigate`, `useLocation`, `putHandoff`, `deskActions`. Call both hooks before the early return, then render after the "Open in a new tab" button:

```tsx
      {pdf && (
        <div className="next-actions">
          <span className="muted">Keep it on the table:</span>
          {deskActions(new File([], pdf.name))
            .filter((a) => `/tools/${a.slug}` !== pathname.replace(/\/$/, ''))
            .map((a) => (
              <button key={a.slug} type="button" className="btn btn-sm" onClick={() => { putHandoff([new File([pdf.blob], pdf.name, { type: 'application/pdf' })]); nav(`/tools/${a.slug}`) }}>
                {a.label}
              </button>
            ))}
        </div>
      )}
```

- [ ] **Step 4: Check.** Build, serve. Compress a PDF: three page pictures, four choice cards, Custom reveals the two sliders, Light hides the black-and-white option. Run it, press Sign under the result, the sign tool opens with that file. Keyboard only: Tab reaches the cards, arrows change level.

- [ ] **Step 5:** `npm test`, `tsc`, `npm run lint`, then `npm run audit:tools` (about 6 minutes). Expect 44 of 44 as before. A failure on a selector means a hook in Global Constraints was broken; fix the markup, not the audit.

- [ ] **Step 6: Commit**

```bash
git add src
git commit -m "Quiet the tool pages and keep the file on the table"
```

---

### Task 7: Tools index as drawers

**Files:** Modify `src/pages/ToolsIndex.tsx`.

- [ ] **Step 1:** Change the chips nav class to `"cat-chips is-sticky"`. Replace each category `<section>` body with:

```tsx
              <section key={c} id={c} className="drawer">
                <div className="cat-head">
                  <h2 style={{ fontSize: '1.4rem', margin: 0 }}>{CATEGORY_LABEL[c]}</h2>
                  {!category && (
                    <Link to={`/tools/category/${c}`}>{list.length} tools →</Link>
                  )}
                </div>
                <div className="drawer-body">
                  {!category && <p className="muted" style={{ marginTop: 0 }}>{CATEGORY_BLURB[c]}</p>}
                  <div className="grid grid-3">
                    {list.map((t) => (
                      <ToolCard key={t.slug} tool={t} showStatus />
                    ))}
                  </div>
                </div>
              </section>
```

Leave every heading's text unchanged, including the `/tools` h1 `'Every tool, free'`: only the home h1 may differ for search engines.

- [ ] **Step 2: Check** `/tools`, `/tools?q=merge`, `/tools/category/text`, at 1280 and 390: chips stick under the header and scroll sideways without moving the page; `/` opens search.

- [ ] **Step 3:** `npm test`, `tsc`, then commit:

```bash
git add src/pages/ToolsIndex.tsx
git commit -m "File the tools into drawers"
```

---

### Task 8: Full verification and record

- [ ] **Step 1:** `npm test`
- [ ] **Step 2:** `npx tsc --noEmit -p tsconfig.app.json`
- [ ] **Step 3:** `npm run lint`
- [ ] **Step 4:** `npm run build`
- [ ] **Step 5:** `node scripts/seo-snapshot.mjs write audit/seo-after.json`
- [ ] **Step 6:** `node scripts/seo-snapshot.mjs diff audit/seo-before.json audit/seo-after.json`. Expected: `No SEO differences`.
- [ ] **Step 7:** With `dist/` served on 4175: `npm run audit:site`, `node scripts/audit-contrast.mjs`
- [ ] **Step 8:** `npm run audit:layout`, then `npm run audit:tools`
- [ ] **Step 9:** `AUDIT_BASE=http://localhost:4175 npm run audit:features`. Cleaner steps that need the production proxy may fail locally; list them, do not hide them.
- [ ] **Step 10:** `npm run audit:tools` writes new tool screenshots. Look at five; commit them with the work.
- [ ] **Step 11:** Add a review section to `tasks/todo.md`, add any lessons to `tasks/lessons.md`, update the audit list in `AGENTS.md` with `audit-contrast.mjs` and `seo-snapshot.mjs`, commit.
- [ ] **Step 12:** Show the owner screenshots of home, a tool page and the tools index, desk and daylight, desktop and phone. Ask before pushing. After an approved release: `npm run audit:features` against production, then `npm run indexnow`.

---

### Task 9: Organized header menu (runs after Task 2, before Task 3)

Owner's request, 2026-12-04: keep the menus because removing them might harm SEO, but make them more organized, beautiful and not cluttered.

**Files:** Modify `src/components/layout/Header.tsx`, `src/design/table.css`, `src/index.css` (header section) if a rule there must change. Splitting the menu panel into `src/components/layout/MegaMenu.tsx` is welcome.

**Interfaces:** Consumes the tokens from Task 2 (`--sheet`, `--sheet-ink`, `--sheet-soft`, `--sheet-link`, `--acid`, `--acid-fg`, `--desk`, `--on`).

**Must not change**
- Every link that is in the header today stays in the prerendered HTML (menus hidden with CSS, never rendered on demand). Adding links is allowed, losing one is not. `node scripts/seo-snapshot.mjs diff audit/seo-before.json <new snapshot>` must report no lost links on any page.
- Class names `.nav-item`, `.nav-btn`, `.nav-menu`, ids/labels: `#main-nav`, buttons labelled `PDF Tools`, `Convert`, `Images & Files`, `More tools`, `Website Tools`; the `Toggle dark mode`, `Search tools` and `Menu` aria labels. `scripts/audit-features.mjs` uses them.
- Language menu behaviour, account links, announcement bar, `--header-h` sync.
- No em dashes. No new dependency.

**Design**
- Desktop (above 1100px): each of the four tool menus opens one full-width paper panel under the header bar (same left and right edge as `.container`), not a narrow box under its button. No gap the pointer can fall into: the nav item covers the header's height.
- Panel body: a grid of category columns (4 across; 3 or 2 where the panel is narrower). Each column: a category heading that links to `/tools/category/<id>` with the tool count, then the first 6 tools, then `All N` when there are more. A menu with a single category (Convert) spreads its list over the columns. Tool names only, no descriptions or emoji, one line each, comfortable spacing, a quiet hover (soft tint, not a solid orange block).
- Panel foot, separated by a rule: "Popular searches" as small wrapped pill links, and `All tools` and `Guides` on the right.
- Panel never taller than the window: `max-height: calc(100vh - var(--header-h) - 16px); overflow: auto`.
- Website Tools and language stay small dropdowns, restyled to match.
- Top bar: calmer. Logo, menu buttons, then on the right: search (compact: icon plus shortcut, label only where there is room), theme, Donate, account. One orange action only. Nothing wraps to a second line at 1101px, 1280px or 1440px, signed out.
- Opening: hover for a mouse, click or Enter for keyboard and touch. A mouse click on a menu already opened by hover must not close it. Use pointer events so a tap does not open and immediately close. Escape closes and returns focus to the button; focus leaving the menu closes it; a route change closes it.
- Phone and tablet (1100px and below): the burger opens a scrollable sheet no taller than the window. The menus are an accordion, closed at first, one open at a time; inside, categories in two columns above 520px and one below. Tap targets at least 40px. No horizontal scroll at 390px.
- Motion: a short fade and rise, none under `prefers-reduced-motion`.
- Style lives in `table.css` under `[data-design='table']` where it is only about looks. Structural rules (grid, accordion) apply to every preset, and the older presets must still look right.

**Check**
- Build, serve `dist/`, take the snapshot and diff as above.
- In a real browser (a Playwright script in a temporary directory is fine) at 1101, 1280, 1440 and 390: open each menu, screenshot it, confirm the panel is inside the window and nothing scrolls sideways; press Tab, Enter, Escape.
- `npm test`, `npx tsc --noEmit -p tsconfig.app.json`, `npm run lint`.
- Commit: `git commit -m "Organize the header menus into panels"`

---

### Task 10: New logo everywhere (runs after Task 2, before Task 9)

Owner, 2026-12-05: "the current logo looks amature. Use the new logo attached everywhere on the site."

Source art supplied by the owner (copy both into docs/design/logo/ and commit them):
- docs/design/logo/logo-lockup.webp : horizontal lockup, "PX" monogram with an orange slash, then the word "PrintXPDF", dark on white.
- docs/design/logo/logo-appicon.webp : app icon, white PX with the orange slash on a near-black rounded square.

**Vectorize faithfully.** Redraw both as SVG paths that match the art, do not substitute a font or "improve" the design. No <text> elements in any logo file. Verify by rendering your SVG at the source size in a real browser (Playwright) and comparing against the source: produce an overlay or difference image, look at it, and refine until edges agree to within a few pixels. Sample the exact dark and orange colours from the art. You may use a tracing library from a temporary directory outside the repo only if it is already available; install nothing into the project.

**Where it goes**
- Site header and footer: the full lockup as inline SVG, letters in currentColor (light on the dark desk, dark in daylight and on paper), the slash always the logo orange. Replaces src/components/layout/BrandMark.tsx and Wordmark.tsx output. The admin panel can change site.name: when the name is not PrintxPDF (compare case-insensitively), show the mark followed by the name as text. Keep the link's aria-label and every link. Must fit the header at 390px and 1101px.
- public/favicon.svg (app icon), public/favicon.ico (16, 32, 48), public/favicon-48.png, public/apple-touch-icon.png (180, full-bleed background, since the OS rounds it), plus 192 and 512 PNG icons listed in public/site.webmanifest, whose theme and background colours should suit the new design. The JSON-LD logo URL in scripts/prerender.mjs stays the same URL.
- Chrome extension: extension/icons (16, 32, 48, 128), the popup header, promo tiles (scripts/build-promo-tiles.mjs), then rebuild public/downloads/printxpdf-chrome-extension.zip with the repo's build script.
- WordPress plugin: wordpress-plugin/assets icons and banners, any icon inside wordpress-plugin/printxpdf/assets that shows the old mark, then rebuild public/downloads/printxpdf-wordpress-plugin.zip.
- Anywhere else the old mark or old wordmark appears: search for BrandMark, Wordmark, the old colours #2b5bff and #ff3b1f used as logo parts, inline copies of the old mark's path "M18 10h22l10 10v34H18z" (also in worker/, extension/, wordpress-plugin/, src/admin, print or PDF output, the website button). List in your report anything you decided to leave and why. Store screenshots that need a live capture may be left, but list them.

**Do not change** the text name "PrintxPDF" in copy, titles, descriptions, schema or alt text. Remove CSS that only served the old mark.

**Check:** npm test, npx tsc --noEmit -p tsconfig.app.json, npm run lint, npm run build, then
node scripts/seo-snapshot.mjs write audit/seo-after.json && node scripts/seo-snapshot.mjs diff audit/seo-before.json audit/seo-after.json
(expect no differences). Screenshot header and footer, desk and daylight, at 1280 and 390, and the favicon at 16 and 32; save them under docs/design/logo/logo-shots/ and name them in the report.

**Commit:** "Use the new PX logo everywhere"
