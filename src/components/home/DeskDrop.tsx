import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { deskActions, type DeskAction } from '../../lib/deskActions'
import { matchesAccept, putHandoff } from '../../lib/handoff'
import { formatBytes } from '../../lib/download'
import { toolBySlug } from '../../features/pdf/toolsMeta'
import { useVisibleTools } from '../../features/pdf/useTools'
import { PageStrip } from '../ui/PageStrip'

const hasFiles = (e: DragEvent) => !!e.dataTransfer?.types.includes('Files')

/** The whole window takes files; it then shows what can be done with them. */
export function DeskDrop() {
  const nav = useNavigate()
  const tools = useVisibleTools()
  const input = useRef<HTMLInputElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const [files, setFiles] = useState<File[]>([])
  const [over, setOver] = useState(false)
  const file = files[0]

  useEffect(() => {
    // dragenter and dragleave fire for every child the pointer crosses, and Safari sends no
    // relatedTarget, so count them: the veil goes only when the count is back to zero
    let depth = 0
    const enter = (e: DragEvent) => {
      if (!hasFiles(e)) return
      e.preventDefault()
      depth += 1
      setOver(true)
    }
    const overWindow = (e: DragEvent) => { if (hasFiles(e)) e.preventDefault() }
    const leave = (e: DragEvent) => {
      if (!hasFiles(e)) return
      depth = Math.max(0, depth - 1)
      if (depth === 0) setOver(false)
    }
    const drop = (e: DragEvent) => {
      if (!hasFiles(e)) return
      e.preventDefault()
      depth = 0
      setOver(false)
      const list = Array.from(e.dataTransfer?.files ?? [])
      if (list.length) setFiles(list)
    }
    window.addEventListener('dragenter', enter)
    window.addEventListener('dragover', overWindow)
    window.addEventListener('dragleave', leave)
    window.addEventListener('drop', drop)
    return () => {
      window.removeEventListener('dragenter', enter)
      window.removeEventListener('dragover', overWindow)
      window.removeEventListener('dragleave', leave)
      window.removeEventListener('drop', drop)
    }
  }, [])

  // the tray appears where the page already was; take the reader to it
  useEffect(() => {
    if (files.length) heading.current?.focus()
  }, [files])

  const actions = file ? deskActions(file, tools, 5, files.length > 1) : []
  const extra = files.length - 1

  // how many of the files a tool gets: all it can take if it takes several, else the first
  const taken = (a: DeskAction) => {
    if (!a.multiple) return [file]
    const accept = toolBySlug(a.slug)?.accept
    return files.filter((f) => matchesAccept(f, accept))
  }

  const open = (a: DeskAction) => {
    putHandoff(taken(a))
    nav(`/tools/${a.slug}`)
  }

  const status = !file
    ? ''
    : actions.length
      ? `${files.length > 1 ? `${files.length} files` : file.name} on the table. ${actions.length} things you can do with ${files.length > 1 ? 'them' : 'it'}.`
      : `${file.name} on the table. None of our tools takes this kind of file.`

  return (
    <div>
      {over && <div className="drop-veil">Let go. It goes on the table.</div>}
      <p className="muted" style={{ marginTop: '0.9rem' }}>
        or{' '}
        <button type="button" className="btn btn-sm" onClick={() => input.current?.click()}>choose files</button>
        , or drag them anywhere
      </p>
      <input ref={input} type="file" multiple hidden onChange={(e) => { setFiles(Array.from(e.target.files ?? [])); e.target.value = '' }} />
      {/* mounted from the start, so screen readers hear the change when a file arrives */}
      <p className="sr-only" role="status" aria-live="polite">{status}</p>
      {file && (
        <div className="sheet card tray">
          <PageStrip file={file} max={1} />
          <div>
            <h2 className="tray-title" ref={heading} tabIndex={-1}>
              {file.name} <span className="muted">{formatBytes(file.size)}</span>
            </h2>
            {extra > 0 && (
              <p className="muted tray-note">
                and {extra} more file{extra === 1 ? '' : 's'}. A tool that takes one file at a time gets only {file.name}; the other {extra} {extra === 1 ? 'is' : 'are'} left out.
              </p>
            )}
            {actions.length ? (
              <>
                <p className="muted">What should happen to {files.length > 1 ? 'them' : 'it'}?</p>
                <div className="tray-actions">
                  {actions.map((a) => {
                    const n = taken(a).length
                    return (
                      <button key={a.slug} type="button" className="btn btn-sm btn-acid" onClick={() => open(a)}>
                        {a.label}
                        {files.length > 1 && <span className="tray-count"> ({n} file{n === 1 ? '' : 's'})</span>}
                        {a.server && <span className="tray-server"> · uses our server</span>}
                      </button>
                    )
                  })}
                  <button type="button" className="btn btn-sm btn-ghost" onClick={() => setFiles([])}>Put it away</button>
                </div>
                {actions.some((a) => a.server) && (
                  <p className="muted tray-note">Tools marked "uses our server" send the file to our server, convert it and delete it. The others work in this tab.</p>
                )}
              </>
            ) : (
              <>
                <p>None of our tools takes this kind of file yet.</p>
                <div className="tray-actions">
                  <button type="button" className="btn btn-sm btn-ghost" onClick={() => setFiles([])}>Put it away</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
