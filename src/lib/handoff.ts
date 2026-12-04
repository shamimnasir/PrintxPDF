// A file dropped on one page, used on the next. Held in memory only: nothing is written to
// storage, and a reload forgets it.
let pending: File[] = []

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
}

export function takeHandoff(accept?: string): File[] {
  const taken = pending.filter((f) => matchesAccept(f, accept))
  if (taken.length) pending = []
  return taken
}
