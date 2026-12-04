import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { CATEGORY_LABEL, type ToolCategory, type ToolMeta } from '../../features/pdf/toolsMeta'
import type { ToolAlias } from '../../content/toolAliases'
import { MENU_PER_CATEGORY, menuColumns, pillName } from './menuLayout'

/**
 * The body of one tool menu: a column per category (heading with its count, the first few tools,
 * then a link to the rest) and a foot with popular searches and the site-wide links. A menu with a
 * single category spreads every one of its tools over the columns instead.
 */
export function MegaMenu({ categories, tools, aliases }: { categories: ToolCategory[]; tools: ToolMeta[]; aliases: ToolAlias[] }) {
  const groups = categories.map((c) => ({ c, list: tools.filter((t) => t.category === c) })).filter((g) => g.list.length)
  const single = groups.length === 1
  return (
    <>
      <div className={`mega-grid${single ? ' is-single' : ''}`} style={{ '--cols': menuColumns(groups.length) } as CSSProperties}>
        {groups.map(({ c, list }) => (
          <div className="mega-col" key={c}>
            <Link to={`/tools/category/${c}`} className="mega-head" aria-label={`${CATEGORY_LABEL[c]}, ${list.length} tools`}>
              <span>{CATEGORY_LABEL[c]}</span>
              <span className="mega-count" aria-hidden="true">{list.length}</span>
            </Link>
            <ul className="mega-list">
              {(single ? list : list.slice(0, MENU_PER_CATEGORY)).map((t) => (
                <li key={t.slug}>
                  <Link to={`/tools/${t.slug}`}>{t.name}</Link>
                </li>
              ))}
            </ul>
            {!single && list.length > MENU_PER_CATEGORY && (
              <Link to={`/tools/category/${c}`} className="menu-more">
                All {list.length} →
              </Link>
            )}
          </div>
        ))}
      </div>
      <div className="mega-foot">
        {aliases.length > 0 && (
          <div className="mega-popular">
            <span className="mega-label">Popular searches</span>
            <ul className="mega-pills">
              {aliases.map((alias) => (
                <li key={alias.slug}>
                  <Link to={`/tools/${alias.slug}`}>{pillName(alias.name)}</Link>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="mega-links">
          <Link to="/tools">All tools →</Link>
          <Link to="/blog">Guides</Link>
        </div>
      </div>
    </>
  )
}
