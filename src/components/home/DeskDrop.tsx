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
