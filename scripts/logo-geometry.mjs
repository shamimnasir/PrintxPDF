// The PrintxPDF logo, drawn by hand over the owner's art and written to src/design/logo.json.
//   node scripts/logo-geometry.mjs
// Coordinates are pixels of docs/design/logo/source-lockup.webp (2000 x 667) and
// source-appicon.webp (1254 x 1254). Every straight edge is one exact line: stems and bars are
// exactly horizontal or vertical, and the two edges of each slash and X stroke share one slope.
// Each curve is a single cubic between points where its tangent is known (on a straight edge,
// or horizontal or vertical at the curve's extreme), so curves meet edges without a kink. Corners
// are sharp only where the art has a corner. The app icon's rounded corner is built once and
// mirrored, and the dot of the i is a circle.
// After an edit run node scripts/build-logo-assets.mjs and check the result against the source.
import { writeFileSync } from 'node:fs'
import path from 'node:path'

const OUT = path.resolve(import.meta.dirname, '../src/design/logo.json')

/** Outline commands: ['M', x, y], ['L', x, y], ['C', x1, y1, x2, y2, x, y]. Holes run the other way. */
const lockupMark = [
  ['M', 483.5, 286.1],
  ['L', 498.1, 266.1],
  ['L', 594.2, 266.1],
  ['L', 534.1, 348.1],
  ['L', 659.5, 514.3],
  ['L', 552.6, 514.3],
  ['L', 485.4, 425.2],
  ['L', 420.2, 514.3],
  ['L', 323.9, 514.3],
  ['L', 453.5, 337.4],
  ['L', 436.9, 308.3],
  ['C', 434.7, 353.6, 388.5, 410.3, 339.5, 410.3],
  ['L', 227.7, 410.3],
  ['L', 227.7, 514.3],
  ['L', 132.2, 514.3],
  ['L', 132.2, 332.1],
  ['L', 336.5, 332.1],
  ['C', 353.5, 332.1, 370.6, 313.4, 370.6, 294],
  ['C', 370.6, 276, 354.5, 259.9, 338.5, 259.9],
  ['L', 132.2, 259.9],
  ['L', 132.2, 180.3],
  ['L', 360.5, 180.3],
  ['C', 398.8, 180.3, 422.2, 205.9, 442.9, 232.9],
  ['L', 483.5, 286.1],
]
const lockupSlash = [
  ['M', 658, 180.2],
  ['L', 599.6, 259.8],
  ['L', 492.1, 259.8],
  ['L', 550.5, 180.2],
  ['L', 658, 180.2],
]
const word = {
  P: [
    ['M', 702.2, 253.9],
    ['L', 778.5, 253.9],
    ['C', 812.4, 253.9, 842.4, 277, 842.4, 313.5],
    ['C', 842.4, 348.1, 816.3, 374.2, 783.5, 374.2],
    ['L', 742.3, 374.2],
    ['L', 742.3, 436.1],
    ['L', 702.2, 436.1],
    ['L', 702.2, 253.9],
  ],
  Ph: [
    ['M', 742.3, 290.1],
    ['L', 742.3, 340.1],
    ['L', 777.5, 340.1],
    ['C', 788.7, 340.1, 801, 329.3, 801, 315.5],
    ['C', 801, 300.4, 789.3, 290.1, 775.5, 290.1],
    ['L', 742.3, 290.1],
  ],
  r: [
    ['M', 856.4, 299.8],
    ['L', 894.8, 299.8],
    ['L', 894.8, 320.6],
    ['C', 904.1, 307.1, 913.1, 297.7, 931.5, 297.7],
    ['C', 936.6, 297.7, 938.2, 298, 942.7, 299.3],
    ['L', 942.7, 335.5],
    ['C', 924.5, 333.8, 895.8, 334.6, 895.8, 361.5],
    ['L', 895.8, 436.1],
    ['L', 856.4, 436.1],
    ['L', 856.4, 299.8],
  ],
  i: [
    ['M', 956.9, 299.8],
    ['L', 995.9, 299.8],
    ['L', 995.9, 436.1],
    ['L', 956.9, 436.1],
    ['L', 956.9, 299.8],
  ],
  n: [
    ['M', 1017.4, 299.8],
    ['L', 1055.5, 299.8],
    ['L', 1055.5, 317.6],
    ['C', 1066, 305, 1081.1, 297.6, 1098.5, 297.6],
    ['C', 1126.6, 297.6, 1146.4, 315.8, 1146.4, 343.5],
    ['L', 1146.4, 436.1],
    ['L', 1107.4, 436.1],
    ['L', 1107.4, 354.5],
    ['C', 1107.4, 340.6, 1098.4, 330.9, 1084, 330.9],
    ['C', 1068.1, 330.9, 1056.4, 343.7, 1056.4, 358.5],
    ['L', 1056.4, 436.1],
    ['L', 1017.4, 436.1],
    ['L', 1017.4, 299.8],
  ],
  t: [
    ['M', 1175.3, 266.1],
    ['L', 1213.9, 260.6],
    ['L', 1213.9, 299.8],
    ['L', 1243.3, 299.8],
    ['L', 1243.3, 331.5],
    ['L', 1213.9, 331.5],
    ['L', 1213.9, 392.5],
    ['C', 1213.9, 409.2, 1233.7, 404.7, 1243.4, 402],
    ['L', 1243.4, 433.5],
    ['C', 1214.3, 445.9, 1175.3, 436.9, 1175.3, 400.9],
    ['L', 1175.3, 331.5],
    ['L', 1155.8, 331.5],
    ['L', 1155.8, 299.8],
    ['L', 1175.3, 299.8],
    ['L', 1175.3, 266.1],
  ],
  X: [
    ['M', 1251.7, 253.9],
    ['L', 1297.6, 253.9],
    ['L', 1333.3, 310.9],
    ['L', 1368.9, 253.9],
    ['L', 1413.6, 253.9],
    ['L', 1358.3, 342.6],
    ['L', 1416.8, 436.1],
    ['L', 1370.6, 436.1],
    ['L', 1332.4, 375],
    ['L', 1294.3, 436.1],
    ['L', 1250, 436.1],
    ['L', 1307.8, 343.4],
    ['L', 1251.7, 253.9],
  ],
  P2: [
    ['M', 1429.4, 253.9],
    ['L', 1504.5, 253.9],
    ['C', 1538.4, 253.9, 1567.6, 278, 1567.6, 314.5],
    ['C', 1567.6, 347.3, 1542.2, 374.2, 1511.5, 374.2],
    ['L', 1469.3, 374.2],
    ['L', 1469.3, 436.1],
    ['L', 1429.4, 436.1],
    ['L', 1429.4, 253.9],
  ],
  P2h: [
    ['M', 1469.3, 290],
    ['L', 1469.3, 340.1],
    ['L', 1503.5, 340.1],
    ['C', 1514.2, 340.1, 1526.8, 329, 1526.8, 315.5],
    ['C', 1526.8, 301.1, 1515.8, 290, 1502.5, 290],
    ['L', 1469.3, 290],
  ],
  D: [
    ['M', 1581.4, 253.9],
    ['L', 1645.2, 253.9],
    ['C', 1698.1, 253.9, 1739.4, 291.2, 1739.4, 346],
    ['C', 1739.4, 396.3, 1701.5, 436.1, 1652.5, 436.1],
    ['L', 1581.4, 436.1],
    ['L', 1581.4, 253.9],
  ],
  Dh: [
    ['M', 1621.4, 290.8],
    ['L', 1621.4, 400.4],
    ['L', 1650.5, 400.4],
    ['C', 1679.7, 400.4, 1697.6, 373.3, 1697.6, 345.2],
    ['C', 1697.6, 317.1, 1676.9, 290.8, 1649.5, 290.8],
    ['L', 1621.4, 290.8],
  ],
  F: [
    ['M', 1757.5, 253.9],
    ['L', 1881.2, 253.9],
    ['L', 1881.2, 290.5],
    ['L', 1797.9, 290.5],
    ['L', 1797.9, 330],
    ['L', 1870.8, 330],
    ['L', 1870.8, 364.8],
    ['L', 1797.9, 364.8],
    ['L', 1797.9, 436.1],
    ['L', 1757.5, 436.1],
    ['L', 1757.5, 253.9],
  ],
}
const dot = { cx: 976.5, cy: 264.5, r: 22.3 }

const iconMark = [
  ['M', 746.4, 547.8],
  ['L', 766.9, 519.2],
  ['L', 906.2, 519.2],
  ['L', 823.7, 634],
  ['L', 987.5, 862.1],
  ['L', 850.7, 862.1],
  ['L', 757.3, 732],
  ['L', 663.7, 862.1],
  ['L', 536.5, 862.1],
  ['L', 713.7, 615.6],
  ['L', 685.2, 572.9],
  ['C', 681.9, 639.3, 623, 713.8, 553.5, 713.8],
  ['L', 393.9, 713.8],
  ['L', 393.9, 862.1],
  ['L', 262.8, 862.1],
  ['L', 262.8, 605.4],
  ['L', 548.5, 605.4],
  ['C', 572.6, 605.4, 594.5, 580.4, 594.5, 554.4],
  ['C', 594.5, 527.2, 572.7, 503.2, 547.2, 503.2],
  ['L', 262.8, 503.2],
  ['L', 262.8, 392.4],
  ['L', 575.5, 392.4],
  ['C', 632.4, 392.4, 659.5, 425.3, 688.9, 466.8],
  ['L', 746.4, 547.8],
]
const iconSlash = [
  ['M', 1001.8, 388.2],
  ['L', 917.9, 505.5],
  ['L', 762.2, 505.5],
  ['L', 846.1, 388.2],
  ['L', 1001.8, 388.2],
]
/** The tile is a square with one corner shape, a cubic whose handles lie along the two edges. */
const tile = { left: 84.1, right: 1170.2, radius: 267, handle: 0.55 }

const LOCKUP_ORIGIN = [132, 180]
const ICON_ORIGIN = [84, 84]

const num = (v) => String(Math.round(v * 10) / 10)
function path2d(list, [ox, oy]) {
  return list
    .map(([c, ...v]) => c + v.map((n, i) => num(n - (i % 2 ? oy : ox))).join(' '))
    .join('') + 'Z'
}
function circle({ cx, cy, r }, [ox, oy]) {
  const x = cx - ox, y = cy - oy
  return `M${num(x - r)} ${num(y)}A${num(r)} ${num(r)} 0 1 1 ${num(x + r)} ${num(y)}A${num(r)} ${num(r)} 0 1 1 ${num(x - r)} ${num(y)}Z`
}
function tilePath({ left, right, radius, handle }, origin) {
  const k = radius * (1 - handle)
  // one corner, top left, from the left edge to the top edge
  const corner = [[left, left + radius], [left, left + k], [left + k, left], [left + radius, left]]
  const mx = (p) => [left + right - p[0], p[1]], my = (p) => [p[0], left + right - p[1]]
  const tl = corner, tr = corner.map(mx).reverse(), br = corner.map((p) => my(mx(p))), bl = corner.map(my).reverse()
  const c = (q) => ['C', ...q[1], ...q[2], ...q[3]]
  return path2d([['M', ...tl[0]], c(tl), ['L', ...tr[0]], c(tr), ['L', ...br[0]], c(br), ['L', ...bl[0]], c(bl)], origin)
}
const bbox = (lists) => {
  const xs = [], ys = []
  for (const l of lists) for (const [, ...v] of l) v.forEach((n, i) => (i % 2 ? ys : xs).push(n))
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]
}

const all = bbox([lockupMark, lockupSlash, ...Object.values(word)])
const markBox = bbox([lockupMark, lockupSlash])
const logo = {
  note: 'The PrintxPDF logo. Generated by scripts/logo-geometry.mjs from shapes drawn over docs/design/logo/source-*.webp; edit that script, not this file. Units are pixels of that art.',
  lockup: {
    width: Math.ceil(all[2] - LOCKUP_ORIGIN[0]),
    height: Math.ceil(all[3] - LOCKUP_ORIGIN[1]),
    markWidth: Math.ceil(markBox[2] - LOCKUP_ORIGIN[0]),
    source: { file: 'source-lockup.webp', x: LOCKUP_ORIGIN[0], y: LOCKUP_ORIGIN[1] },
    ink: '#212223',
    orange: '#fc5d05',
    mark: path2d(lockupMark, LOCKUP_ORIGIN),
    slash: path2d(lockupSlash, LOCKUP_ORIGIN),
    word: Object.values(word).map((g) => path2d(g, LOCKUP_ORIGIN)).join('') + circle(dot, LOCKUP_ORIGIN),
  },
  icon: {
    size: Math.ceil(tile.right - ICON_ORIGIN[0]),
    source: { file: 'source-appicon.webp', x: ICON_ORIGIN[0], y: ICON_ORIGIN[1] },
    background: '#1a1a1a',
    letters: '#ffffff',
    orange: '#fe6308',
    tile: tilePath(tile, ICON_ORIGIN),
    mark: path2d(iconMark, ICON_ORIGIN),
    slash: path2d(iconSlash, ICON_ORIGIN),
  },
}
writeFileSync(OUT, JSON.stringify(logo, null, 2) + '\n')
console.log(`src/design/logo.json: lockup ${logo.lockup.width} x ${logo.lockup.height}, icon ${logo.icon.size}`)
