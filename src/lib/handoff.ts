// A file dropped on one page, used on the next. Held in memory only: nothing is written to
// storage, and a reload forgets it. It is single-use: the first page that asks for it takes
// all of it, and if no page asks, it is dropped on the route change after the one it was put
// for, so a file never turns up on a later page.
let pending: File[] = []
let routeChanges = 0

export function matchesAccept(file: File, accept?: string): boolean {
  if (!accept?.trim()) return true
  const name = file.name.toLowerCase()
  return accept.split(',').map((a) => a.trim().toLowerCase()).some((a) =>
    a === '*/*'
      ? true
      : a.startsWith('.')
        ? name.endsWith(a)
        : a.endsWith('/*')
          ? file.type.startsWith(a.slice(0, -1))
          : file.type === a,
  )
}

export function putHandoff(files: File[]) {
  pending = files
  routeChanges = 0
}

/** The held files this page can use. Whatever it cannot use is dropped too. */
export function takeHandoff(accept?: string): File[] {
  const taken = pending.filter((f) => matchesAccept(f, accept))
  pending = []
  return taken
}

/** Called on every route change. The first one is the move to the page the files were put
 *  for; any later one means that page never took them. */
export function handoffRouteChanged() {
  routeChanges += 1
  if (routeChanges > 1) pending = []
}
