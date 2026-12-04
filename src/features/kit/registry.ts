// Which lazy chunk holds a kit tool's spec. One chunk per category keeps a text tool from
// downloading the image code, and a new spec file is one line here.
import type { ToolCategory, ToolMeta } from '../pdf/toolsMeta'
import type { KitSpec } from './types'

type SpecModule = { SPECS: KitSpec[] }

const pdf = () => import('./specs/pdf')

const LOADERS: Partial<Record<ToolCategory, () => Promise<SpecModule>>> = {
  organize: pdf,
  optimize: pdf,
  convert: pdf,
  edit: pdf,
  security: pdf,
  more: pdf,
  print: pdf,
  text: () => import('./specs/text'),
  developer: () => import('./specs/developer'),
  data: () => import('./specs/data'),
  design: () => import('./specs/design'),
  calc: () => import('./specs/calc'),
  business: () => import('./specs/business'),
  image: () => import('./specs/image'),
  privacy: () => import('./specs/privacy'),
  social: () => import('./specs/social'),
  media: () => import('./specs/media'),
  files: () => import('./specs/files'),
}

export const KIT_CATEGORIES = Object.keys(LOADERS) as ToolCategory[]

export async function loadSpec(tool: Pick<ToolMeta, 'slug' | 'category'>): Promise<KitSpec> {
  const load = LOADERS[tool.category]
  if (!load) throw new Error(`No tools are registered for ${tool.category}.`)
  const spec = (await load()).SPECS.find((s) => s.slug === tool.slug)
  if (!spec) throw new Error(`${tool.slug} has no spec.`)
  return spec
}
