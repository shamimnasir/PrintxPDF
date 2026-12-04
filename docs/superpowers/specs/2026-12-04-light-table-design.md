# Light table: design spec

Approved mockups: `docs/design/light-table/` (`home.html`, `tool.html`, `tools.html`).
Approved by the owner on 2026-12-04.

## Idea

The site is a work table. A dark green-black desk, bright paper sheets on it, one orange for the
thing to press. Serif headlines (Fraunces), plain sans for everything else (Inter Tight). The home
page shows the product working instead of describing it. Tool pages are quiet.

## Scope

| Area | Change |
| --- | --- |
| Theme | New design preset `table`, set as the site design. Desk is the default; daylight is the light theme. |
| Fonts | Fraunces and Inter Tight, self-hosted through `@fontsource-variable`. No request to a font host. |
| Header and footer | Menus reorganized into full-width panels with category columns, accordion on phones (owner's request). Every menu link, the language menu, account links and search stay. |
| Home | New hero with a clean-up demo and a paste-link form, drop anywhere, file tray with next actions, eight job cards, category drawers, where-your-file-goes, donation row. |
| Tool pages | Quiet workbench: first pages of a dropped PDF shown, compress levels as choice cards, next actions under a result. |
| Tools index | Category sections as paper drawers with sticky category tabs. |
| Everything else | Takes the new look through tokens. No markup change. |

## Where the build differs from the mockups

- The header keeps its menus. They are hundreds of internal links on every page; dropping them
  would cost search ranking for a tidier bar.
- The existing home sections that the admin panel toggles (how it works, products, privacy) stay,
  restyled. The marquee is switched off in `site-config.json`; the switch still works.
- Tool page editorial content (answer, steps, FAQ, guides) stays exactly as it is.
- The older presets (`blocks`, `paper`, `studio`) remain selectable as colour skins. They get the
  new page layouts, since there is one set of markup.

## Rules that must hold

- No em dashes anywhere.
- No claim that nothing is uploaded on a server tool.
- Every number on screen is computed from `TOOLS`, never typed.
- The demo on the home page is labelled as an example. It is not a real cleaned page.
- Titles, meta descriptions, canonicals, structured data and internal links are unchanged on every
  prerendered page. Intended differences: the home page h1 and lead, and the added home links.
- Text contrast at least 4.5:1 on both desk and paper, in both lamp states.
- No horizontal scroll at 390px. Motion respects `prefers-reduced-motion`.

## Not in scope

New tools, pricing, the Worker, the admin panel beyond listing the new preset, translated pages'
content.

## Rollback

Setting `theme.design` back to `studio` restores the old colours and type. The old layouts come
back only by reverting the merge.
