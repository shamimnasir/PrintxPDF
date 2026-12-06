import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { dragBox, drawEdited, FULL_BOX, isFullBox, presetBox, turnBox, unturnBox, withImage, type Box, type Handle, type ImageEdit } from '../imageEdit'

const SHAPES: [string, string, number | null][] = [
  ['free', 'Free', null],
  ['square', 'Square', 1],
  ['a4p', 'A4 portrait', 210 / 297],
  ['a4l', 'A4 landscape', 297 / 210],
  ['4x3', '4:3', 4 / 3],
  ['3x2', '3:2', 3 / 2],
]
const HANDLES: Handle[] = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w']
const ARROWS: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }

/** Draws a crop box over one picture, shown with its current turn. */
export function CropDialog({ file, edit, onApply, onClose }: { file: File; edit: ImageEdit; onApply: (edit: ImageEdit) => void; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const holder = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const drag = useRef<{ handle: Handle; x: number; y: number; box: Box } | null>(null)
  const [size, setSize] = useState<[number, number] | null>(null)
  const [shape, setShape] = useState('free')
  // the box is edited as seen on screen and converted back to the upright picture on apply
  const [box, setBox] = useState<Box>(() => (edit.crop ? turnBox(edit.crop, edit.rotate) : FULL_BOX))
  const [error, setError] = useState('')

  useEffect(() => {
    // showModal gives Escape, a focus trap and focus returned to the Crop button on close
    const d = dialog.current
    if (d && !d.open) d.showModal()
  }, [])

  useEffect(() => {
    let stale = false
    withImage(file, file.name, (img) => drawEdited(img, { rotate: edit.rotate }, 1400))
      .then((canvas) => {
        if (stale) return
        holder.current?.replaceChildren(canvas)
        setSize([canvas.width, canvas.height])
      })
      .catch((e: Error) => !stale && setError(e.message))
    return () => {
      stale = true
    }
  }, [file, edit.rotate])

  const ratio = SHAPES.find((s) => s[0] === shape)?.[2] ?? null
  // a ratio in pixels, restated in the box's own fractions
  const lock = ratio && size ? (ratio * size[1]) / size[0] : undefined

  const pick = (id: string) => {
    setShape(id)
    const r = SHAPES.find((s) => s[0] === id)?.[2]
    if (r && size) setBox(presetBox(r, size[0], size[1]))
  }

  const down = (handle: Handle) => (e: PointerEvent) => {
    e.preventDefault()
    e.stopPropagation()
    stage.current?.setPointerCapture(e.pointerId)
    drag.current = { handle, x: e.clientX, y: e.clientY, box }
  }
  const moved = (e: PointerEvent) => {
    const d = drag.current
    const r = stage.current?.getBoundingClientRect()
    if (!d || !r) return
    setBox(dragBox(d.box, d.handle, (e.clientX - d.x) / r.width, (e.clientY - d.y) / r.height, lock))
  }
  const up = () => {
    drag.current = null
  }

  const keys = (e: KeyboardEvent) => {
    const step = ARROWS[e.key]
    if (!step) return
    e.preventDefault()
    setBox((b) => dragBox(b, e.shiftKey ? 'se' : 'move', step[0] * 0.01, step[1] * 0.01, lock))
  }

  const place = { left: `${box.x * 100}%`, top: `${box.y * 100}%`, width: `${box.w * 100}%`, height: `${box.h * 100}%` }

  return (
    <dialog ref={dialog} className="crop-dialog" aria-labelledby="crop-title" onClose={onClose}>
      <h3 id="crop-title">Crop picture</h3>
      <p className="muted crop-name">{file.name}</p>
      <div className="crop-shapes" role="group" aria-label="Shape">
        {SHAPES.map(([id, label]) => (
          <button type="button" key={id} className={`btn btn-sm ${shape === id ? 'btn-acid' : ''}`} aria-pressed={shape === id} disabled={!size} onClick={() => pick(id)}>
            {label}
          </button>
        ))}
      </div>
      <div className="crop-scroll">
        <div className="crop-stage" ref={stage} onPointerMove={moved} onPointerUp={up} onPointerCancel={up}>
          <div ref={holder} />
          {size && (
            <div className="crop-clip" aria-hidden="true">
              <div style={place} />
            </div>
          )}
          {size && (
            <div
              className="crop-box"
              tabIndex={0}
              role="group"
              aria-label="Crop area. Arrow keys move it, Shift and arrow keys resize it."
              style={place}
              onPointerDown={down('move')}
              onKeyDown={keys}
            >
              {HANDLES.map((h) => (
                <span key={h} className={`crop-handle ${h}`} data-handle={h} onPointerDown={down(h)} />
              ))}
            </div>
          )}
        </div>
      </div>
      {error ? <p className="alarm">{error}</p> : <p className="muted crop-help">Drag the box to move it and its dots to resize it. Whatever is outside is left out of the PDF.</p>}
      <div className="crop-actions">
        <button type="button" className="btn" disabled={!size} onClick={() => { setShape('free'); setBox(FULL_BOX) }}>Reset</button>
        <span className="grow" />
        <button type="button" className="btn" onClick={onClose}>Cancel</button>
        <button type="button" className="btn btn-acid" disabled={!size} onClick={() => onApply({ rotate: edit.rotate, crop: isFullBox(box) ? undefined : unturnBox(box, edit.rotate) })}>
          Apply crop
        </button>
      </div>
    </dialog>
  )
}
