import { useEffect, useMemo, useRef, useState } from 'react'
import DOMPurify from 'dompurify'
import { Dropzone, FileList } from '../../components/ui/Dropzone'
import { ProgressBar, ResultList } from '../../components/ui/ResultList'
import { DonateBox } from '../../components/ui/DonateBox'
import { useToast } from '../../components/ui/toastContext'
import { downloadBlob } from '../../lib/download'
import type { ToolMeta } from '../pdf/toolsMeta'
import { loadSpec } from './registry'
import { KitError, type KitField, type KitOpts, type KitOutput, type KitSpec } from './types'
import './kit.css'

const defaults = (fields: KitField[] = []): KitOpts => Object.fromEntries(fields.map((f) => [f.key, f.default]))

/** Copies text, falling back to a hidden textarea where the async clipboard is refused. */
async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const t = document.createElement('textarea')
    t.value = text
    t.style.position = 'fixed'
    t.style.opacity = '0'
    document.body.appendChild(t)
    t.select()
    const ok = document.execCommand('copy')
    t.remove()
    return ok
  }
}

function FieldInput({ f, value, onChange }: { f: KitField; value: KitOpts[string]; onChange: (v: string | number | boolean) => void }) {
  const id = `kit-${f.key}`
  switch (f.type) {
    case 'select':
      return (
        <select id={id} className="select" value={String(value)} onChange={(e) => onChange(e.target.value)}>
          {f.options.map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      )
    case 'textarea':
      return <textarea id={id} className="textarea kit-textarea-sm" rows={f.rows || 4} value={String(value)} placeholder={f.placeholder} onChange={(e) => onChange(e.target.value)} />
    case 'number':
      return (
        <div className="kit-number">
          <input id={id} className="input" type="number" inputMode="decimal" min={f.min} max={f.max} step={f.step ?? 'any'} value={String(value)} onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))} />
          {f.suffix && <span className="kit-suffix">{f.suffix}</span>}
        </div>
      )
    case 'range':
      return <input id={id} type="range" className="kit-range" min={f.min} max={f.max} step={f.step} value={Number(value)} onChange={(e) => onChange(Number(e.target.value))} />
    case 'checkbox':
      return (
        <label className="kit-check">
          <input id={id} type="checkbox" checked={value === true} onChange={(e) => onChange(e.target.checked)} />
          <span>{f.label}</span>
        </label>
      )
    case 'color':
      return (
        <div className="kit-color">
          <input id={id} type="color" value={String(value)} onChange={(e) => onChange(e.target.value)} />
          <input className="input" value={String(value)} onChange={(e) => onChange(e.target.value)} aria-label={`${f.label} hex`} />
        </div>
      )
    case 'date':
      return <input id={id} className="input" type="date" value={String(value)} onChange={(e) => onChange(e.target.value)} />
    case 'password':
      return <PasswordInput id={id} value={String(value)} placeholder={f.placeholder} onChange={onChange} />
    default:
      return <input id={id} className="input" value={String(value)} placeholder={f.placeholder} onChange={(e) => onChange(e.target.value)} />
  }
}

/** Hidden by default, with a toggle, so a password is not left readable on screen. */
function PasswordInput({ id, value, placeholder, onChange }: { id: string; value: string; placeholder?: string; onChange: (v: string) => void }) {
  const [show, setShow] = useState(false)
  return (
    <div className="kit-password">
      <input id={id} className="input" type={show ? 'text' : 'password'} autoComplete="off" spellCheck={false} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      <button type="button" className="btn btn-sm btn-ghost" aria-pressed={show} onClick={() => setShow(!show)}>
        {show ? 'Hide' : 'Show'}
      </button>
    </div>
  )
}

function ImagePreviews({ files }: { files: { name: string; blob: Blob }[] }) {
  const urls = useMemo(() => files.filter((f) => f.blob.type.startsWith('image/')).map((f) => ({ name: f.name, url: URL.createObjectURL(f.blob) })), [files])
  useEffect(() => () => urls.forEach((u) => URL.revokeObjectURL(u.url)), [urls])
  if (!urls.length) return null
  return (
    <div className="kit-previews">
      {urls.slice(0, 24).map((u) => (
        <figure key={u.name}>
          <img src={u.url} alt={`Preview of ${u.name}`} />
          <figcaption>{u.name}</figcaption>
        </figure>
      ))}
    </div>
  )
}

/** Renders whatever a spec returned. `onUse` marks the moment a result was actually taken. */
function OutputView({ out, slug, onUse }: { out: KitOutput; slug: string; onUse: () => void }) {
  const { toast } = useToast()
  const copy = async (t: string) => {
    if (await copyText(t)) {
      toast('Copied')
      onUse()
    } else toast('Could not copy. Select the text and copy it yourself.', 'error')
  }
  const save = (text: string, name: string, type = 'text/plain') => {
    downloadBlob(new Blob([text], { type: `${type};charset=utf-8` }), name)
    onUse()
  }
  switch (out.type) {
    case 'empty':
      return <p className="muted kit-empty">{out.message || 'Your result appears here.'}</p>
    case 'text':
      return (
        <div className="kit-out">
          <textarea className={`textarea kit-out-text${out.mono === false ? '' : ' mono'}`} readOnly value={out.text} aria-label="Result" />
          <div className="kit-out-actions">
            <button type="button" className="btn btn-sm btn-acid" onClick={() => copy(out.text)} disabled={!out.text}>
              Copy
            </button>
            <button type="button" className="btn btn-sm" onClick={() => save(out.text, out.filename || `${slug}.txt`)} disabled={!out.text}>
              Download
            </button>
            <span className="mono muted kit-count">{out.text.length.toLocaleString('en-US')} characters</span>
          </div>
        </div>
      )
    case 'html':
      return (
        <div className="kit-out">
          <div className="kit-out-html prose" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(out.html) }} />
          <div className="kit-out-actions">
            <button type="button" className="btn btn-sm btn-acid" onClick={() => copy(out.text ?? out.html)}>
              Copy {out.text ? 'text' : 'HTML'}
            </button>
            {out.text ? (
              // the text is the result; the HTML is only its page-ready wrapper
              <button type="button" className="btn btn-sm" onClick={() => save(out.text!, (out.filename || `${slug}.txt`).replace(/\.html?$/i, '.txt'), 'text/plain')}>
                Download text
              </button>
            ) : (
              <button type="button" className="btn btn-sm" onClick={() => save(out.html, out.filename || `${slug}.html`, 'text/html')}>
                Download HTML
              </button>
            )}
          </div>
        </div>
      )
    case 'rows':
      return (
        <div className="kit-out">
          {out.headline && <div className="kit-headline">{out.headline}</div>}
          <dl className="kit-rows">
            {out.rows.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>
                  <span>{v}</span>
                  <button type="button" className="kit-copy-mini" onClick={() => copy(v)} aria-label={`Copy ${k}`}>
                    Copy
                  </button>
                </dd>
              </div>
            ))}
          </dl>
          {out.note && <p className="muted kit-note">{out.note}</p>}
        </div>
      )
    case 'table': {
      const csv = [out.head, ...out.body].map((r) => r.map((c) => (/[",\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c)).join(',')).join('\n')
      return (
        <div className="kit-out">
          <div className="table-scroll" tabIndex={0} role="region" aria-label="Result table">
            <table className="table kit-table">
              <thead>
                <tr>
                  {out.head.map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {out.body.slice(0, 500).map((r, i) => (
                  <tr key={i}>
                    {r.map((c, j) => (
                      <td key={j}>{c}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {out.body.length > 500 && <p className="muted kit-note">Showing the first 500 of {out.body.length.toLocaleString('en-US')} rows. The download has them all.</p>}
          <div className="kit-out-actions">
            <button type="button" className="btn btn-sm btn-acid" onClick={() => copy(csv)}>
              Copy CSV
            </button>
            <button type="button" className="btn btn-sm" onClick={() => save(csv, out.filename || `${slug}.csv`, 'text/csv')}>
              Download CSV
            </button>
          </div>
        </div>
      )
    }
    case 'color':
      return (
        <div className="kit-out">
          <div className="kit-swatches">
            {out.swatches.map((s, i) => (
              <button type="button" key={`${s.hex}-${i}`} className="kit-swatch" onClick={() => copy(s.hex)} title={`Copy ${s.hex}`}>
                <span style={{ background: s.hex }} />
                <code>{s.hex}</code>
                {s.label && <small>{s.label}</small>}
              </button>
            ))}
          </div>
          {out.text && (
            <div className="kit-out-actions">
              <button type="button" className="btn btn-sm btn-acid" onClick={() => copy(out.text!)}>
                Copy as CSS
              </button>
            </div>
          )}
        </div>
      )
    case 'files':
      return (
        <div className="kit-out">
          {out.preview && <ImagePreviews files={out.files} />}
          <ResultList outputs={out.files} zipName={`${slug}-output.zip`} />
          {out.note && <p className="muted kit-note">{out.note}</p>}
        </div>
      )
  }
}

export default function KitTool({ tool }: { tool: ToolMeta }) {
  const [spec, setSpec] = useState<KitSpec | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [text, setText] = useState('')
  const [text2, setText2] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [opts, setOpts] = useState<KitOpts>({})
  const [out, setOut] = useState<KitOutput>({ type: 'empty' })
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [thanked, setThanked] = useState(false)
  const runId = useRef(0)

  useEffect(() => {
    loadSpec(tool)
      .then((s) => {
        setSpec(s)
        setOpts(defaults(s.fields))
      })
      .catch((e: unknown) => setLoadError(e instanceof Error ? e.message : 'This tool could not load.'))
  }, [tool])

  const execute = async (s: KitSpec) => {
    const id = ++runId.current
    setError(null)
    setBusy(true)
    try {
      const r = await s.run({ text, text2, files, opts })
      if (id === runId.current) setOut(r)
    } catch (e) {
      if (id !== runId.current) return
      setOut({ type: 'empty' })
      setError(e instanceof KitError || e instanceof Error ? e.message : 'Something went wrong')
      if (!(e instanceof KitError)) console.error(e)
    } finally {
      if (id === runId.current) setBusy(false)
    }
  }

  // time-based tools (such as a TOTP code) run again on a timer so the code never goes stale
  useEffect(() => {
    if (!spec?.refreshMs) return
    const id = setInterval(() => execute(spec), spec.refreshMs)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spec, text, text2, files, opts])

  // live tools follow every keystroke; the rest wait for the button
  useEffect(() => {
    if (!spec?.live) return
    const empty = (spec.input.kind === 'text' && !text.trim()) || (spec.input.kind === 'two-texts' && !text.trim() && !text2.trim()) || (spec.input.kind === 'files' && !files.length)
    if (empty) {
      setOut({ type: 'empty' })
      setError(null)
      return
    }
    const t = setTimeout(() => execute(spec), 120)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spec, text, text2, files, opts])

  if (loadError)
    return (
      <div className="card card-alarm">
        <strong className="alarm">This tool could not load.</strong> {loadError} Reload the page to try again.
      </div>
    )
  if (!spec)
    return (
      <div className="card tool-skeleton" aria-busy="true">
        <span className="badge badge-ink">Loading tool…</span>
      </div>
    )

  const inp = spec.input
  const fields = (spec.fields || []).filter((f) => !f.show || f.show(opts))
  const sample = () => {
    if (inp.kind === 'text' && inp.sample) setText(inp.sample)
    if (inp.kind === 'two-texts' && inp.samples) {
      setText(inp.samples[0])
      setText2(inp.samples[1])
    }
  }
  const hasSample = (inp.kind === 'text' && !!inp.sample) || (inp.kind === 'two-texts' && !!inp.samples)
  const canRun = !busy && (inp.kind !== 'files' || files.length > 0) && (inp.kind !== 'text' || !!text.trim())
  const isFiles = out.type === 'files'

  return (
    <div className={`kit ${inp.kind === 'none' ? 'kit-noinput' : ''}`}>
      <div className="tool-grid">
        <div className="stack">
          {inp.kind === 'text' && (
            <div className="card kit-in">
              <div className="row between kit-in-head">
                <label className="label" htmlFor="kit-text" style={{ margin: 0 }}>
                  {inp.label || 'Your text'}
                </label>
                <div className="row" style={{ gap: '0.4rem' }}>
                  {hasSample && (
                    <button type="button" className="btn btn-sm btn-ghost" onClick={sample}>
                      Try an example
                    </button>
                  )}
                  {text && (
                    <button type="button" className="btn btn-sm btn-ghost" onClick={() => setText('')}>
                      Clear
                    </button>
                  )}
                </div>
              </div>
              <textarea id="kit-text" className="textarea kit-textarea" rows={inp.rows || 10} placeholder={inp.placeholder || 'Paste or type here…'} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />
            </div>
          )}
          {inp.kind === 'two-texts' && (
            <div className="card kit-in">
              <div className="row between kit-in-head">
                <span className="label" style={{ margin: 0 }}>
                  Your two texts
                </span>
                {hasSample && (
                  <button type="button" className="btn btn-sm btn-ghost" onClick={sample}>
                    Try an example
                  </button>
                )}
              </div>
              <div className="kit-two">
                <textarea className="textarea kit-textarea" rows={10} aria-label={inp.labels[0]} placeholder={inp.labels[0]} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />
                <textarea className="textarea kit-textarea" rows={10} aria-label={inp.labels[1]} placeholder={inp.labels[1]} value={text2} onChange={(e) => setText2(e.target.value)} spellCheck={false} />
              </div>
            </div>
          )}
          {inp.kind === 'files' && (
            <>
              <Dropzone accept={inp.accept} multiple={!!inp.multiple} onFiles={(f) => { setOut({ type: 'empty' }); setError(null); setFiles((cur) => (inp.multiple ? [...cur, ...f] : f.slice(0, 1))) }} label={inp.label || (inp.multiple ? 'Drop files here' : 'Drop a file here')} />
              <FileList files={files} onRemove={(i) => setFiles(files.filter((_, k) => k !== i))} />
            </>
          )}

          {busy && !spec.live && <ProgressBar value={0.5} msg="Working…" />}
          {error && (
            <div className="card card-alarm" role="alert">
              <strong className="alarm">That did not work.</strong> {error}
            </div>
          )}
          {inp.kind !== 'none' && (
            <div className="card kit-result" aria-live="polite">
              <div className="kit-result-head">
                <h4>Result</h4>
                {spec.live && <span className="badge">Updates as you type</span>}
              </div>
              <OutputView out={out} slug={tool.slug} onUse={() => setThanked(true)} />
            </div>
          )}
          {thanked && !isFiles && <DonateBox compact />}
        </div>

        <div className="card stack conversion-settings">
          <div className="conversion-panel-head">
            <span className="conversion-step" aria-hidden="true">
              {inp.kind === 'none' ? 1 : 2}
            </span>
            <div>
              <h4>{inp.kind === 'none' ? 'Fill in the details' : 'Set your options'}</h4>
              <p>{spec.live ? 'The result updates as you change anything.' : 'Then press the button.'}</p>
            </div>
          </div>
          {fields.length === 0 && <p className="muted" style={{ margin: 0 }}>Nothing to set up.</p>}
          {fields.map((f) => (
            <div className="field" key={f.key} style={{ margin: 0 }}>
              {f.type !== 'checkbox' && (
                <label className="label" htmlFor={`kit-${f.key}`}>
                  {f.label}
                  {f.type === 'range' && (
                    <span className="mono">
                      {' '}
                      · {String(opts[f.key])}
                      {f.suffix || ''}
                    </span>
                  )}
                </label>
              )}
              <FieldInput f={f} value={opts[f.key] ?? f.default} onChange={(v) => setOpts((o) => ({ ...o, [f.key]: v }))} />
              {f.help && <div className="muted kit-help">{f.help}</div>}
            </div>
          ))}
          {!spec.live && (
            <button type="button" className="btn btn-acid btn-lg btn-block" disabled={!canRun} onClick={() => execute(spec)}>
              {busy ? 'Working…' : spec.action || `Run ${tool.name}`}
            </button>
          )}
          {inp.kind === 'none' && (
            <div className="kit-result kit-result-inline" aria-live="polite">
              <OutputView out={out} slug={tool.slug} onUse={() => setThanked(true)} />
            </div>
          )}
          <p className="mono muted" style={{ fontSize: '0.7rem', margin: 0 }}>
            Runs in this browser tab. Nothing you type or add is uploaded.
          </p>
        </div>
      </div>
    </div>
  )
}
