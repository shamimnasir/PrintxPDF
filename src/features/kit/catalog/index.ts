// Every kit tool's listing, one file per category. Kept free of tool logic: this list is part
// of the main bundle (the header menus and the search read it), the specs are not. Explicit
// imports rather than import.meta.glob, because the prerenderer bundles this with plain esbuild.
import type { ToolMeta } from '../../pdf/toolsMeta'
import text from './text'
import developer from './developer'
import data from './data'
import design from './design'
import calc from './calc'
import business from './business'
import image from './image'
import privacy from './privacy'
import social from './social'
import media from './media'
import files from './files'
import pdf from './pdf'

export const KIT_CATALOG: ToolMeta[] = [...pdf, ...image, ...files, ...text, ...developer, ...data, ...design, ...calc, ...business, ...privacy, ...social, ...media]
