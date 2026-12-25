// The kit: tools described as data. A spec says what the tool takes (text, files or nothing but
// its options), which options it has, and a pure `run` that turns them into an output. One shared
// workbench (KitTool.tsx) renders every spec, so a new tool is a spec plus a catalog entry, not a
// new component. Specs are grouped one file per category and loaded lazily, per category.
import type { Output } from '../../components/ui/ResultList'

export type KitOpts = Record<string, string | number | boolean>

type Common = { key: string; label: string; help?: string; /** hide the field unless this returns true */ show?: (o: KitOpts) => boolean }
export type KitField = Common &
  (
    | { type: 'select'; options: [string, string][]; default: string }
    | { type: 'text'; default: string; placeholder?: string }
    | { type: 'password'; default: string; placeholder?: string }
    | { type: 'textarea'; default: string; placeholder?: string; rows?: number }
    | { type: 'number'; default: number; min?: number; max?: number; step?: number; suffix?: string }
    | { type: 'range'; default: number; min: number; max: number; step: number; suffix?: string }
    | { type: 'checkbox'; default: boolean }
    | { type: 'color'; default: string }
    | { type: 'date'; default: string }
  )

export type KitInput =
  /** a text box; `sample` fills it from the "Try an example" button */
  | { kind: 'text'; label?: string; placeholder?: string; sample?: string; rows?: number }
  /** two text boxes side by side, for comparing */
  | { kind: 'two-texts'; labels: [string, string]; samples?: [string, string] }
  | { kind: 'files'; accept: string; multiple?: boolean; label?: string }
  /** the options are the whole input (calculators, generators) */
  | { kind: 'none' }

export type KitRow = [label: string, value: string]

export type KitOutput =
  | { type: 'text'; text: string; /** offers a download under this name */ filename?: string; mono?: boolean }
  /** our own generated markup, sanitised again before it is shown */
  | { type: 'html'; html: string; text?: string; filename?: string }
  | { type: 'rows'; rows: KitRow[]; headline?: string; note?: string }
  | { type: 'table'; head: string[]; body: string[][]; filename?: string }
  | { type: 'files'; files: Output[]; /** draw the images inline */ preview?: boolean; note?: string }
  | { type: 'color'; swatches: { hex: string; label?: string }[]; text?: string }
  | { type: 'empty'; message?: string }

export type KitContext = { text: string; text2: string; files: File[]; opts: KitOpts }

export type KitSpec = {
  slug: string
  input: KitInput
  fields?: KitField[]
  /** recompute on every change instead of waiting for the button (text and number tools) */
  live?: boolean
  /** re-run every this many milliseconds, for results that change with time (such as a TOTP code) */
  refreshMs?: number
  /** label for the run button when not live */
  action?: string
  run: (ctx: KitContext) => KitOutput | Promise<KitOutput>
}

/** Thrown from `run` for a problem the person can fix; shown as a plain message, not a crash. */
export class KitError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'KitError'
  }
}

// Small readers shared by specs: options arrive as strings, numbers or booleans.
export const str = (o: KitOpts, k: string) => String(o[k] ?? '')
export const num = (o: KitOpts, k: string) => {
  const n = Number(o[k])
  return Number.isFinite(n) ? n : 0
}
export const bool = (o: KitOpts, k: string) => o[k] === true || o[k] === 'true'
