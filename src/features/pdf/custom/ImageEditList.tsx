import { useEffect, useRef, useState } from 'react'
import { addTurn, drawEdited, NO_EDIT, withImage, type ImageEdit } from '../imageEdit'
import { CropDialog } from './CropDialog'

const ids = new WeakMap<File, number>()
let nextId = 0
const idOf = (f: File) => ids.get(f) ?? (ids.set(f, ++nextId), nextId)

// one full-size decode at a time, so dropping two hundred phone photos does not exhaust the tab
let queue: Promise<unknown> = Promise.resolve()

function Thumb({ file, edit }: { file: File; edit: ImageEdit }) {
  const box = useRef<HTMLDivElement>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let stale = false
    queue = queue.then(async () => {
      if (stale) return
      try {
        const canvas = await withImage(file, file.name, (img) => drawEdited(img, edit, 360))
        if (stale) return
        canvas.setAttribute('role', 'img')
        canvas.setAttribute('aria-label', `Preview of ${file.name}`)
        box.current?.replaceChildren(canvas)
        setFailed(false)
      } catch {
        if (!stale) setFailed(true)
      }
    })
    return () => {
      stale = true
    }
  }, [file, edit])
  return (
    <>
      <div className="img-thumb" ref={box} hidden={failed} />
      {failed && <div className="img-thumb muted">No preview: your browser cannot read this file</div>}
    </>
  )
}

/** The chosen pictures as they will appear in the PDF, each with its own turn, crop and place. */
export function ImageEditList({
  files,
  edits,
  onEdit,
  onRemove,
  onMove,
}: {
  files: File[]
  edits: Map<File, ImageEdit>
  onEdit: (file: File, edit: ImageEdit) => void
  onRemove: (i: number) => void
  onMove: (from: number, to: number) => void
}) {
  const [cropping, setCropping] = useState<File | null>(null)
  if (!files.length) return null
  return (
    <>
      <ol className="img-grid" aria-label="Pictures in page order">
        {files.map((f, i) => {
          const edit = edits.get(f) ?? NO_EDIT
          const turn = (by: 90 | 270) => onEdit(f, { ...edit, rotate: addTurn(edit.rotate, by) })
          return (
            <li className="img-card" key={idOf(f)}>
              <Thumb file={f} edit={edit} />
              <div className="img-card-name">
                <span className="badge badge-ink">{i + 1}</span>
                <span className="name" title={f.name}>{f.name}</span>
                {edit.crop && <span className="img-tag">Cropped</span>}
              </div>
              <div className="img-card-tools">
                <button type="button" className="icon-btn" onClick={() => turn(270)} aria-label={`Rotate ${f.name} left`} title="Rotate left">↺</button>
                <button type="button" className="icon-btn" onClick={() => turn(90)} aria-label={`Rotate ${f.name} right`} title="Rotate right">↻</button>
                <button type="button" className="btn btn-sm" onClick={() => setCropping(f)} aria-label={`Crop ${f.name}`}>Crop</button>
                <button type="button" className="icon-btn" disabled={i === 0} onClick={() => onMove(i, i - 1)} aria-label={`Move ${f.name} earlier`} title="Move earlier">←</button>
                <button type="button" className="icon-btn" disabled={i === files.length - 1} onClick={() => onMove(i, i + 1)} aria-label={`Move ${f.name} later`} title="Move later">→</button>
                <button type="button" className="icon-btn" onClick={() => onRemove(i)} aria-label={`Remove ${f.name}`} title="Remove">×</button>
              </div>
            </li>
          )
        })}
      </ol>
      {cropping && (
        <CropDialog
          file={cropping}
          edit={edits.get(cropping) ?? NO_EDIT}
          onApply={(edit) => {
            onEdit(cropping, edit)
            setCropping(null)
          }}
          onClose={() => setCropping(null)}
        />
      )}
    </>
  )
}
