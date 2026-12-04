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
    // a page that moves by itself is unwelcome to someone who asked for less motion
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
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
      {/* the label says what the button will do next, so it is not also a pressed toggle */}
      <button type="button" className="btn btn-sm btn-acid" style={{ marginTop: '1rem' }} onClick={() => setClean((c) => !c)}>
        {clean ? 'Show the mess again' : 'Clean it'}
      </button>
    </div>
  )
}
