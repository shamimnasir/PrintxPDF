import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import './design/table.css'
import App from './App'
import { preloadRoute } from './routeRegistry'
import { applyTheme, store } from './lib/store'
import { ToastProvider } from './components/ui/Toast'
import { bootConfig, getConfig } from './admin/config'
import { applyDesign, previewDesign } from './admin/runtimeUtils'
import { isDesignId } from './design/presets'

// a visitor who never chose gets the published default at once, not the operating system's guess
const hasChoice = () => {
  try {
    return localStorage.getItem('pxp:settings') !== null
  } catch {
    return false // storage blocked: nothing can have been chosen
  }
}
const currentTheme = () => (hasChoice() ? store.getSettings().theme : getConfig().theme.defaultMode)
applyTheme(currentTheme())
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme(currentTheme()))

// a ?design= preview must win before the first paint; otherwise the prerendered attribute stands until the config arrives
const preview = previewDesign()
if (preview) applyDesign(preview)

// published site config decides the default colour mode for first-time visitors, and the site-wide design
bootConfig().then(() => {
  applyTheme(currentTheme())
  const d = getConfig().theme.design
  applyDesign(preview ?? (isDesignId(d) ? d : 'blocks'))
})

// A deploy renames every chunk. A tab opened before it fails to import the next route and,
// without this, React unmounts to a blank page. One reload picks up the new files.
window.addEventListener('vite:preloadError', (e) => {
  e.preventDefault()
  const key = 'pxp:reloaded'
  try {
    if (sessionStorage.getItem(key) === location.href) return
    sessionStorage.setItem(key, location.href)
  } catch {
    /* storage blocked: still reload once */
  }
  location.reload()
})

// Vite's BASE_URL is "/" locally and "/<repo>/" on GitHub Pages
const basename = import.meta.env.BASE_URL.replace(/\/$/, '')

const app = (
  <StrictMode>
    <BrowserRouter basename={basename}>
      <ToastProvider>
        <App />
      </ToastProvider>
    </BrowserRouter>
  </StrictMode>
)
// Built pages arrive with the real markup already in #root (scripts/prerender.mjs renders the
// same tree with src/entry-server.tsx), so React attaches to it instead of repainting; the dev
// server and the bare app shell start from an empty root.
const root = document.getElementById('root')!
if (root.hasChildNodes()) {
  // The server-rendered page is already on screen. Hydrating before this route's chunk has
  // arrived would suspend on the first render and replace that page with a loading badge, so
  // wait for the chunk (the shell modulepreloads it) and only then attach.
  preloadRoute(window.location.pathname.replace(basename, '') || '/').then(() => hydrateRoot(root, app))
} else {
  createRoot(root).render(app)
}
