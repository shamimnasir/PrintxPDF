export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
  // lets tools without a result list show the thank-you card once something was saved
  window.dispatchEvent(new Event(DOWNLOADED_EVENT))
}

export const DOWNLOADED_EVENT = 'pxp:downloaded'

export function downloadBytes(bytes: Uint8Array, filename: string, type = 'application/pdf') {
  downloadBlob(new Blob([bytes as BlobPart], { type }), filename)
}

export function stripExt(name: string) {
  return name.replace(/\.[^.]+$/, '')
}

export function readAsDataURL(file: File): Promise<string> {
  return new Promise((res, rej) => {
    const r = new FileReader()
    r.onload = () => res(r.result as string)
    r.onerror = rej
    r.readAsDataURL(file)
  })
}

export function formatBytes(n: number) {
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`
  return `${(n / 1024 / 1024).toFixed(2)} MB`
}
