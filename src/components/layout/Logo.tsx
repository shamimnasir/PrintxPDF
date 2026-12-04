import logo from '../../design/logo.json'

const { width, height, markWidth, mark, word, slash, orange } = logo.lockup
/** Drawn height in CSS pixels; index.css makes it smaller in a phone header. */
const SIZE = 30

/** True when the admin has left the site name as PrintxPDF, in any letter case. */
function isOwnName(name: string) {
  return name.trim().toLowerCase() === 'printxpdf'
}

/**
 * The PX logo, shared by the header and footer. The letters take currentColor, so they read on
 * whatever surface they sit on; the slash is always the logo orange. When the admin renames the
 * site, the drawn word would be wrong, so the mark is followed by the name as text instead.
 */
export function Logo({ name }: { name: string }) {
  const label = name.trim() || 'PrintxPDF'
  if (isOwnName(label)) {
    return (
      <svg className="logo-lockup" viewBox={`0 0 ${width} ${height}`} width={Math.round((SIZE * width) / height)} height={SIZE} role="img" aria-label={label}>
        <path fill="currentColor" d={mark + word} />
        <path fill={orange} d={slash} />
      </svg>
    )
  }
  return (
    <>
      <svg className="logo-mark" viewBox={`0 0 ${markWidth} ${height}`} width={Math.round((SIZE * markWidth) / height)} height={SIZE} aria-hidden="true" focusable="false">
        <path fill="currentColor" d={mark} />
        <path fill={orange} d={slash} />
      </svg>
      <span>{label}</span>
    </>
  )
}
