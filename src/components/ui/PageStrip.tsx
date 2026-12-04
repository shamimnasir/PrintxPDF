import { useEffect, useRef, useState } from 'react'

/** The first pages of a PDF, drawn in the tab. Renders nothing for other files or a locked one. */
export function PageStrip({ file, max = 3 }: { file: File; max?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [total, setTotal] = useState(0)
  const isPdf = /\.pdf$/i.test(file.name)

  useEffect(() => {
    if (!isPdf) return
    let stale = false
    let task: { destroy: () => Promise<void> } | null = null
    const box = ref.current
    ;(async () => {
      try {
        // loaded only when someone actually adds a PDF
        const { loadPdf, renderPageToCanvas } = await import('../../lib/pdfjs')
        const pdf = await loadPdf(await file.arrayBuffer())
        task = pdf.loadingTask
        // the cleanup may already have run while the file loaded
        if (stale) return void task.destroy()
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
      // frees the worker's copy of the file and its page caches
      void task?.destroy()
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
