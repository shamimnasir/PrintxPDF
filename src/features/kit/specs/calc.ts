import { KitError, bool, str, type KitField, type KitOpts, type KitOutput, type KitRow, type KitSpec } from '../types'

// ---------------------------------------------------------------- shared helpers (unit-tested)

const moneyFmt = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/** 1234.5 becomes "$1,234.50"; the symbol goes after the minus sign. */
export function money(n: number, symbol = '$') {
  const neg = n < 0 && Math.round(Math.abs(n) * 100) !== 0
  return `${neg ? '-' : ''}${symbol}${moneyFmt.format(Math.abs(n))}`
}

/** A plain number with grouping and at most `d` decimals: 1234.5678 becomes "1,234.57". */
export function fmt(n: number, d = 2) {
  if (!Number.isFinite(n)) return String(n)
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: d }).format(Object.is(Math.round(n * 10 ** d), -0) ? 0 : n)
}

/** Up to ten significant digits, switching to scientific notation for very large or small values. */
export function sig(n: number) {
  if (n === 0) return '0'
  const a = Math.abs(n)
  if (a >= 1e15 || a < 1e-6) return n.toExponential(6).replace(/\.?0+e/, 'e')
  return new Intl.NumberFormat('en-US', { maximumSignificantDigits: 10 }).format(n)
}

type NeedOpts = { min?: number; max?: number; positive?: boolean; integer?: boolean }

/** Reads a number option, refusing blanks, junk and out-of-range values with a plain message. */
export function need(o: KitOpts, key: string, label: string, r: NeedOpts = {}): number {
  const raw = o[key]
  if (raw === '' || raw === undefined || (typeof raw === 'string' && !raw.trim())) throw new KitError(`Enter ${label}.`)
  const v = Number(raw)
  if (!Number.isFinite(v)) throw new KitError(`${cap(label)} must be a number.`)
  if (r.positive && v <= 0) throw new KitError(`${cap(label)} must be more than zero.`)
  if (r.min !== undefined && v < r.min) throw new KitError(`${cap(label)} cannot be less than ${fmt(r.min)}.`)
  if (r.max !== undefined && v > r.max) throw new KitError(`${cap(label)} cannot be more than ${fmt(r.max)}.`)
  if (r.integer && !Number.isInteger(v)) throw new KitError(`${cap(label)} must be a whole number.`)
  return v
}
const cap = (s: string) => s.replace(/^(the |your )/, '').replace(/^./, (c) => c.toUpperCase())
const sym = (o: KitOpts) => str(o, 'cur').trim().slice(0, 6)

const CUR: KitField = { key: 'cur', label: 'Currency symbol', type: 'text', default: '$', placeholder: '$' }

// ---------------------------------------------------------------- percentages, prices, tax

export function percentage(mode: string, x: number, y: number): number {
  switch (mode) {
    case 'of':
      return (x / 100) * y
    case 'what':
      if (y === 0) throw new KitError('Y cannot be zero: nothing is a percentage of zero.')
      return (x / y) * 100
    case 'change':
      if (x === 0) throw new KitError('The starting value cannot be zero: a change from zero has no percentage.')
      return ((y - x) / Math.abs(x)) * 100
    case 'increase':
      return y * (1 + x / 100)
    case 'decrease':
      return y * (1 - x / 100)
    default:
      throw new KitError('Pick what you want to work out.')
  }
}

export function discount(price: number, pct: number, extraPct = 0, taxPct = 0) {
  const afterFirst = price * (1 - pct / 100)
  const afterExtra = afterFirst * (1 - extraPct / 100)
  const tax = afterExtra * (taxPct / 100)
  return { afterFirst, afterExtra, saved: price - afterExtra, tax, total: afterExtra + tax, effectivePct: price ? ((price - afterExtra) / price) * 100 : 0 }
}

export function tip(bill: number, pct: number, people: number, rounding: string) {
  let tipAmt = bill * (pct / 100)
  let total = bill + tipAmt
  let each = total / people
  if (rounding === 'total') {
    total = Math.ceil(total)
    tipAmt = total - bill
    each = total / people
  } else if (rounding === 'each') {
    each = Math.ceil(each)
    total = each * people
    tipAmt = total - bill
  }
  return { tip: tipAmt, total, each, tipEach: tipAmt / people }
}

export function salesTax(mode: string, amount: number, ratePct: number) {
  const r = ratePct / 100
  if (mode === 'remove') {
    const net = amount / (1 + r)
    return { net, tax: amount - net, gross: amount }
  }
  return { net: amount, tax: amount * r, gross: amount * (1 + r) }
}

export function margin(cost: number, price: number) {
  const profit = price - cost
  return { profit, marginPct: price ? (profit / price) * 100 : NaN, markupPct: cost ? (profit / cost) * 100 : NaN }
}

// ---------------------------------------------------------------- loans and growth

/** Monthly payment that clears `principal` over `months` at `annualPct` a year, compounded monthly. */
export function monthlyPayment(principal: number, annualPct: number, months: number) {
  const r = annualPct / 100 / 12
  if (r === 0) return principal / months
  return (principal * r) / (1 - (1 + r) ** -months)
}

export type AmortRow = { month: number; payment: number; principal: number; interest: number; balance: number }

export function amortize(principal: number, annualPct: number, months: number): AmortRow[] {
  const r = annualPct / 100 / 12
  const pay = monthlyPayment(principal, annualPct, months)
  const rows: AmortRow[] = []
  let bal = principal
  for (let m = 1; m <= months; m++) {
    const interest = bal * r
    let princ = pay - interest
    let payment = pay
    if (m === months) {
      princ = bal
      payment = bal + interest
    }
    bal = Math.max(0, bal - princ)
    rows.push({ month: m, payment, principal: princ, interest, balance: bal })
  }
  return rows
}

export function yearly(rows: AmortRow[]) {
  const out: { year: number; paid: number; principal: number; interest: number; balance: number }[] = []
  rows.forEach((r) => {
    const y = Math.ceil(r.month / 12)
    if (!out[y - 1]) out[y - 1] = { year: y, paid: 0, principal: 0, interest: 0, balance: 0 }
    const o = out[y - 1]
    o.paid += r.payment
    o.principal += r.principal
    o.interest += r.interest
    o.balance = r.balance
  })
  return out
}

/**
 * Grows a balance month by month. Interest compounds `perYear` times a year, expressed as the
 * equivalent monthly rate so monthly deposits (made at the end of each month) fit in.
 */
export function compound(principal: number, monthly: number, annualPct: number, years: number, perYear: number) {
  const r = annualPct / 100
  const rm = perYear >= 365 * 100 ? Math.exp(r / 12) - 1 : (1 + r / perYear) ** (perYear / 12) - 1
  const months = Math.round(years * 12)
  let bal = principal
  let deposits = principal
  const byYear: { year: number; deposits: number; interest: number; balance: number }[] = []
  for (let m = 1; m <= months; m++) {
    bal = bal * (1 + rm) + monthly
    deposits += monthly
    if (m % 12 === 0 || m === months) byYear.push({ year: Math.ceil(m / 12), deposits, interest: bal - deposits, balance: bal })
  }
  return { balance: bal, deposits, interest: bal - deposits, byYear }
}

/** Monthly deposit (end of month, monthly compounding) that reaches `target` from `current`. */
export function savingsNeeded(target: number, current: number, annualPct: number, months: number) {
  const i = annualPct / 100 / 12
  const grown = current * (1 + i) ** months
  const gap = target - grown
  if (gap <= 0) return { monthly: 0, grown }
  const monthly = i === 0 ? gap / months : (gap * i) / ((1 + i) ** months - 1)
  return { monthly, grown }
}

// ---------------------------------------------------------------- dates (UTC days, so no DST surprises)

const DAY = 86_400_000
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const pad = (n: number) => String(n).padStart(2, '0')

/** Today in the visitor's own time zone, as YYYY-MM-DD. */
export function todayIso() {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** "2024-02-29" to a UTC midnight timestamp, or null for anything that is not a real date. */
export function parseIsoDate(s: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.trim())
  if (!m) return null
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])]
  const t = Date.UTC(y, mo - 1, d)
  const back = new Date(t)
  if (back.getUTCFullYear() !== y || back.getUTCMonth() !== mo - 1 || back.getUTCDate() !== d) return null
  return t
}

function dateOpt(o: KitOpts, key: string, label: string) {
  const t = parseIsoDate(str(o, key))
  if (t === null) throw new KitError(`Pick ${label}.`)
  return t
}

export const isoOf = (t: number) => new Date(t).toISOString().slice(0, 10)
export const longDate = (t: number) => new Intl.DateTimeFormat('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(t)
const daysIn = (y: number, m0: number) => new Date(Date.UTC(y, m0 + 1, 0)).getUTCDate()

/**
 * Calendar difference in whole years, months and days, the way people count ages: the most whole
 * months that fit (31 January plus one month is the end of February), then the days left over.
 */
export function diffYMD(a: number, b: number) {
  const A = new Date(a)
  const B = new Date(b)
  let total = (B.getUTCFullYear() - A.getUTCFullYear()) * 12 + B.getUTCMonth() - A.getUTCMonth()
  if (addMonths(a, total) > b) total--
  const days = Math.round((b - addMonths(a, total)) / DAY)
  return { years: Math.floor(total / 12), months: total % 12, days }
}

const plural = (n: number, w: string) => `${fmt(n, 0)} ${w}${n === 1 ? '' : 's'}`
export const ymdText = ({ years, months, days }: { years: number; months: number; days: number }) => [plural(years, 'year'), plural(months, 'month'), plural(days, 'day')].join(', ')

/** Monday to Friday days in [start, end). */
export function businessDays(start: number, endExclusive: number) {
  const n = Math.round((endExclusive - start) / DAY)
  if (n <= 0) return 0
  let count = Math.floor(n / 7) * 5
  const startDow = new Date(start).getUTCDay()
  for (let i = 0; i < n % 7; i++) {
    const dow = (startDow + i) % 7
    if (dow !== 0 && dow !== 6) count++
  }
  return count
}

/** Adds months the way calendars do: 31 January plus one month is the last day of February. */
export function addMonths(t: number, k: number) {
  const d = new Date(t)
  const total = d.getUTCFullYear() * 12 + d.getUTCMonth() + k
  const y = Math.floor(total / 12)
  const m = total - y * 12
  return Date.UTC(y, m, Math.min(d.getUTCDate(), daysIn(y, m)))
}

export function addBusinessDays(t: number, k: number) {
  const step = k < 0 ? -1 : 1
  let left = Math.abs(k)
  let cur = t
  while (left > 0) {
    cur += step * DAY
    const dow = new Date(cur).getUTCDay()
    if (dow !== 0 && dow !== 6) left--
  }
  return cur
}

export function nextBirthday(birth: number, asOf: number) {
  const b = new Date(birth)
  const A = new Date(asOf)
  const on = (y: number) => {
    // 29 February birthdays fall on 28 February in other years
    const day = b.getUTCMonth() === 1 && b.getUTCDate() === 29 && daysIn(y, 1) === 28 ? 28 : b.getUTCDate()
    return Date.UTC(y, b.getUTCMonth(), day)
  }
  let next = on(A.getUTCFullYear())
  if (next < asOf) next = on(A.getUTCFullYear() + 1)
  return { date: next, days: Math.round((next - asOf) / DAY), turning: new Date(next).getUTCFullYear() - b.getUTCFullYear() }
}

// ---------------------------------------------------------------- time zones

const FALLBACK_ZONES = [
  'UTC', 'Pacific/Honolulu', 'America/Anchorage', 'America/Los_Angeles', 'America/Denver', 'America/Phoenix', 'America/Chicago', 'America/New_York', 'America/Toronto', 'America/Mexico_City', 'America/Bogota', 'America/Sao_Paulo', 'America/Argentina/Buenos_Aires',
  'Europe/London', 'Europe/Dublin', 'Europe/Lisbon', 'Europe/Paris', 'Europe/Berlin', 'Europe/Madrid', 'Europe/Rome', 'Europe/Amsterdam', 'Europe/Stockholm', 'Europe/Warsaw', 'Europe/Athens', 'Europe/Istanbul', 'Europe/Moscow',
  'Africa/Cairo', 'Africa/Lagos', 'Africa/Johannesburg', 'Africa/Nairobi', 'Asia/Dubai', 'Asia/Karachi', 'Asia/Kolkata', 'Asia/Kathmandu', 'Asia/Dhaka', 'Asia/Bangkok', 'Asia/Jakarta', 'Asia/Singapore', 'Asia/Shanghai', 'Asia/Hong_Kong', 'Asia/Manila', 'Asia/Seoul', 'Asia/Tokyo',
  'Australia/Perth', 'Australia/Adelaide', 'Australia/Sydney', 'Pacific/Auckland',
]

export function allZones(): string[] {
  try {
    const list = (Intl as unknown as { supportedValuesOf?: (k: string) => string[] }).supportedValuesOf?.('timeZone')
    if (list && list.length) return list.includes('UTC') ? list : ['UTC', ...list]
  } catch {
    // older browsers: use the short list
  }
  return FALLBACK_ZONES
}

function localZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  } catch {
    return 'UTC'
  }
}

// Some engines (Chrome, Node) still report zones by their old ICU names. Calculations use the
// engine's own id; people see, and may type, the current name.
const MODERN: Record<string, string> = {
  'Asia/Calcutta': 'Asia/Kolkata',
  'Asia/Saigon': 'Asia/Ho_Chi_Minh',
  'Asia/Katmandu': 'Asia/Kathmandu',
  'Asia/Rangoon': 'Asia/Yangon',
  'Asia/Dacca': 'Asia/Dhaka',
  'Europe/Kiev': 'Europe/Kyiv',
  'America/Buenos_Aires': 'America/Argentina/Buenos_Aires',
  'America/Godthab': 'America/Nuuk',
  'America/Indianapolis': 'America/Indiana/Indianapolis',
  'America/Louisville': 'America/Kentucky/Louisville',
  'Atlantic/Faeroe': 'Atlantic/Faroe',
  'Pacific/Enderbury': 'Pacific/Kanton',
  'Pacific/Ponape': 'Pacific/Pohnpei',
  'Pacific/Truk': 'Pacific/Chuuk',
}

/** The name to show for a zone id: current spelling, spaces for underscores. */
export const zoneLabel = (z: string) => (MODERN[z] || z).replace(/_/g, ' ')

/** A fixed offset such as UTC+5, GMT+5:30 or UTC-03:00, which is not an IANA zone. Returns minutes east of UTC. */
export function parseFixedOffset(input: string): number | null {
  const m = /^(?:UTC|GMT)\s*([+\-\u2212])\s*(\d{1,2})(?::?(\d{2}))?$/i.exec(input.trim())
  if (!m) return null
  const h = Number(m[2])
  const min = Number(m[3] || 0)
  if (h > 14 || min > 59 || (h === 14 && min > 0)) return null
  return (m[1] === '+' ? 1 : -1) * (h * 60 + min)
}

/** Accepts an IANA id in any case (old or current spelling), a city such as "new york", or a fixed offset such as UTC+5:30. */
export function resolveZone(input: string, zones = allZones()): string | null {
  const fixed = parseFixedOffset(input)
  if (fixed !== null) return offsetText(fixed)
  const q = input.trim().toLowerCase().replace(/\s+/g, '_')
  if (!q) return null
  const names = (z: string) => [z.toLowerCase(), (MODERN[z] || z).toLowerCase()]
  const exact = zones.find((z) => names(z).includes(q))
  if (exact) return exact
  const city = zones.find((z) => names(z).some((n) => n.endsWith(`/${q}`)))
  if (city) return city
  try {
    return new Intl.DateTimeFormat('en-US', { timeZone: input.trim() }).resolvedOptions().timeZone
  } catch {
    return null
  }
}

/** The zone's offset from UTC, in minutes, at a given instant. */
export function zoneOffset(utc: number, zone: string) {
  const fixed = /^UTC([+-])(\d{2}):(\d{2})$/.exec(zone)
  if (fixed) return (fixed[1] === '+' ? 1 : -1) * (Number(fixed[2]) * 60 + Number(fixed[3]))
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(utc)
  const g = (t: string) => Number(parts.find((p) => p.type === t)?.value)
  const asUtc = Date.UTC(g('year'), g('month') - 1, g('day'), g('hour') % 24, g('minute'), g('second'))
  return Math.round((asUtc - Math.floor(utc / 1000) * 1000) / 60000)
}

/** The instant at which a wall-clock time happens in a zone; `exists` is false inside a DST gap. */
export function wallToUtc(y: number, mo: number, d: number, h: number, mi: number, zone: string) {
  const guess = Date.UTC(y, mo - 1, d, h, mi)
  const o1 = zoneOffset(guess, zone)
  let t = guess - o1 * 60000
  const o2 = zoneOffset(t, zone)
  if (o2 !== o1) {
    const t2 = guess - o2 * 60000
    if (zoneOffset(t2, zone) === o2) t = t2
  }
  return { utc: t, exists: zoneOffset(t, zone) * 60000 + t === guess }
}

export const offsetText = (min: number) => `UTC${min < 0 ? '-' : '+'}${pad(Math.floor(Math.abs(min) / 60))}:${pad(Math.abs(min) % 60)}`

/** "9:30", "09:30", "9:30 pm", "21:30" to hours and minutes. */
export function parseClock(s: string): [number, number] | null {
  const m = /^(\d{1,2})(?::(\d{2}))?\s*(am|pm|a\.m\.|p\.m\.)?$/i.exec(s.trim())
  if (!m) return null
  let h = Number(m[1])
  const mi = Number(m[2] || 0)
  const ap = m[3]?.toLowerCase()[0]
  if (ap) {
    if (h < 1 || h > 12) return null
    h = (h % 12) + (ap === 'p' ? 12 : 0)
  }
  return h > 23 || mi > 59 ? null : [h, mi]
}

// ---------------------------------------------------------------- units

type Unit = { id: string; label: string; f: number }
const U = (id: string, label: string, f: number): Unit => ({ id, label, f })

export const UNITS: Record<string, { label: string; base: string; units: Unit[] }> = {
  length: { label: 'Length', base: 'm', units: [U('mm', 'Millimetres (mm)', 0.001), U('cm', 'Centimetres (cm)', 0.01), U('m', 'Metres (m)', 1), U('km', 'Kilometres (km)', 1000), U('in', 'Inches (in)', 0.0254), U('ft', 'Feet (ft)', 0.3048), U('yd', 'Yards (yd)', 0.9144), U('mi', 'Miles (mi)', 1609.344), U('nmi', 'Nautical miles', 1852), U('um', 'Micrometres (µm)', 1e-6)] },
  mass: { label: 'Mass and weight', base: 'kg', units: [U('mg', 'Milligrams (mg)', 1e-6), U('g', 'Grams (g)', 0.001), U('kg', 'Kilograms (kg)', 1), U('t', 'Metric tonnes (t)', 1000), U('oz', 'Ounces (oz)', 0.028349523125), U('lb', 'Pounds (lb)', 0.45359237), U('st', 'Stone (st)', 6.35029318), U('ston', 'US short tons', 907.18474), U('lton', 'UK long tons', 1016.0469088)] },
  temperature: { label: 'Temperature', base: 'C', units: [U('C', 'Celsius (°C)', 1), U('F', 'Fahrenheit (°F)', 1), U('K', 'Kelvin (K)', 1), U('R', 'Rankine (°R)', 1)] },
  volume: { label: 'Volume', base: 'L', units: [U('ml', 'Millilitres (mL)', 0.001), U('l', 'Litres (L)', 1), U('m3', 'Cubic metres (m³)', 1000), U('tsp', 'US teaspoons', 0.00492892159375), U('tbsp', 'US tablespoons', 0.01478676478125), U('floz', 'US fluid ounces', 0.0295735295625), U('cup', 'US cups', 0.2365882365), U('pt', 'US pints', 0.473176473), U('qt', 'US quarts', 0.946352946), U('gal', 'US gallons', 3.785411784), U('ukpt', 'UK pints', 0.56826125), U('ukgal', 'UK gallons', 4.54609), U('ft3', 'Cubic feet', 28.316846592), U('in3', 'Cubic inches', 0.016387064)] },
  area: { label: 'Area', base: 'm2', units: [U('mm2', 'Square millimetres', 1e-6), U('cm2', 'Square centimetres', 1e-4), U('m2', 'Square metres (m²)', 1), U('ha', 'Hectares (ha)', 1e4), U('km2', 'Square kilometres', 1e6), U('in2', 'Square inches', 0.00064516), U('ft2', 'Square feet', 0.09290304), U('yd2', 'Square yards', 0.83612736), U('acre', 'Acres', 4046.8564224), U('mi2', 'Square miles', 2589988.110336)] },
  speed: { label: 'Speed', base: 'mps', units: [U('mps', 'Metres per second', 1), U('kmh', 'Kilometres per hour', 1 / 3.6), U('mph', 'Miles per hour', 0.44704), U('kn', 'Knots', 1852 / 3600), U('fps', 'Feet per second', 0.3048)] },
  time: { label: 'Time', base: 's', units: [U('ms', 'Milliseconds', 0.001), U('s', 'Seconds', 1), U('min', 'Minutes', 60), U('h', 'Hours', 3600), U('d', 'Days', 86400), U('wk', 'Weeks', 604800), U('mo', 'Months (average)', 2629746), U('yr', 'Years (average)', 31556952)] },
  data: { label: 'Data size', base: 'B', units: [U('bit', 'Bits', 0.125), U('B', 'Bytes (B)', 1), U('kB', 'Kilobytes (kB, 1000)', 1e3), U('MB', 'Megabytes (MB)', 1e6), U('GB', 'Gigabytes (GB)', 1e9), U('TB', 'Terabytes (TB)', 1e12), U('PB', 'Petabytes (PB)', 1e15), U('KiB', 'Kibibytes (KiB, 1024)', 1024), U('MiB', 'Mebibytes (MiB)', 1024 ** 2), U('GiB', 'Gibibytes (GiB)', 1024 ** 3), U('TiB', 'Tebibytes (TiB)', 1024 ** 4), U('PiB', 'Pebibytes (PiB)', 1024 ** 5), U('kbit', 'Kilobits', 125), U('Mbit', 'Megabits', 125e3), U('Gbit', 'Gigabits', 125e6)] },
  pressure: { label: 'Pressure', base: 'Pa', units: [U('Pa', 'Pascals (Pa)', 1), U('kPa', 'Kilopascals (kPa)', 1000), U('MPa', 'Megapascals (MPa)', 1e6), U('bar', 'Bar', 1e5), U('mbar', 'Millibar (hPa)', 100), U('atm', 'Atmospheres (atm)', 101325), U('psi', 'Pounds per square inch (psi)', 6894.757293168), U('mmHg', 'Millimetres of mercury', 133.322387415), U('inHg', 'Inches of mercury', 3386.389), U('torr', 'Torr', 101325 / 760)] },
  energy: { label: 'Energy', base: 'J', units: [U('J', 'Joules (J)', 1), U('kJ', 'Kilojoules (kJ)', 1000), U('cal', 'Calories (cal)', 4.184), U('kcal', 'Kilocalories (kcal, food Calories)', 4184), U('Wh', 'Watt-hours (Wh)', 3600), U('kWh', 'Kilowatt-hours (kWh)', 3.6e6), U('BTU', 'British thermal units (BTU)', 1055.05585262), U('eV', 'Electronvolts (eV)', 1.602176634e-19), U('ftlb', 'Foot-pounds', 1.3558179483314)] },
}

function toKelvin(v: number, u: string) {
  return u === 'C' ? v + 273.15 : u === 'F' ? ((v - 32) * 5) / 9 + 273.15 : u === 'R' ? (v * 5) / 9 : v
}
function fromKelvin(k: number, u: string) {
  return u === 'C' ? k - 273.15 : u === 'F' ? ((k - 273.15) * 9) / 5 + 32 : u === 'R' ? (k * 9) / 5 : k
}

export function convertUnit(cat: string, v: number, from: string, to: string): number {
  const c = UNITS[cat]
  if (!c) throw new KitError('Pick a category.')
  if (cat === 'temperature') return fromKelvin(toKelvin(v, from), to)
  const a = c.units.find((u) => u.id === from)
  const b = c.units.find((u) => u.id === to)
  if (!a || !b) throw new KitError('Pick both units.')
  return (v * a.f) / b.f
}

// ---------------------------------------------------------------- health

export function bmi(kg: number, m: number) {
  return kg / (m * m)
}
export function bmiCategory(b: number) {
  if (b < 16) return 'Underweight (severe thinness)'
  if (b < 17) return 'Underweight (moderate thinness)'
  if (b < 18.5) return 'Underweight (mild thinness)'
  if (b < 25) return 'Healthy weight'
  if (b < 30) return 'Overweight (pre-obese)'
  if (b < 35) return 'Obesity class I'
  if (b < 40) return 'Obesity class II'
  return 'Obesity class III'
}

/** Mifflin-St Jeor resting energy, in kcal a day. */
export function bmr(sex: string, kg: number, cm: number, age: number) {
  return 10 * kg + 6.25 * cm - 5 * age + (sex === 'female' ? -161 : 5)
}

// ---------------------------------------------------------------- numbers and words

export function toRoman(n: number) {
  if (!Number.isInteger(n) || n < 1 || n > 3999) throw new KitError('Roman numerals cover whole numbers from 1 to 3999.')
  const map: [number, string][] = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]
  let out = ''
  for (const [v, s] of map) while (n >= v) {
    out += s
    n -= v
  }
  return out
}

const ROMAN_RE = /^M{0,3}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/

export function fromRoman(s: string) {
  const t = s.trim().toUpperCase()
  if (!t || !ROMAN_RE.test(t)) throw new KitError(`"${s.trim()}" is not a valid Roman numeral. Letters must follow the standard order, for example XIV, not XIIII or IIX.`)
  const v: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }
  let total = 0
  for (let i = 0; i < t.length; i++) {
    const a = v[t[i]]
    const b = v[t[i + 1]] || 0
    total += a < b ? -a : a
  }
  return total
}

const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen']
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']
const SCALES = ['', 'thousand', 'million', 'billion', 'trillion']

function under1000(n: number) {
  const h = Math.floor(n / 100)
  const r = n % 100
  const parts: string[] = []
  if (h) parts.push(`${ONES[h]} hundred`)
  if (r) parts.push(r < 20 ? ONES[r] : TENS[Math.floor(r / 10)] + (r % 10 ? `-${ONES[r % 10]}` : ''))
  return parts.join(' ')
}

/** Whole numbers up to 999 trillion, in American English: 123 becomes "one hundred twenty-three". */
export function intToWords(digits: string): string {
  const d = digits.replace(/^0+(?=\d)/, '')
  if (d.length > 15) throw new KitError('Numbers up to 999 trillion are supported.')
  if (/^0+$/.test(d)) return 'zero'
  const groups: number[] = []
  for (let i = d.length; i > 0; i -= 3) groups.push(Number(d.slice(Math.max(0, i - 3), i)))
  return groups
    .map((g, i) => (g ? `${under1000(g)}${SCALES[i] ? ` ${SCALES[i]}` : ''}` : ''))
    .filter(Boolean)
    .reverse()
    .join(' ')
}

/** Splits "-1,234.50" into sign, whole digits and fraction digits; null if it is not a number. */
export function parseDecimal(s: string): { neg: boolean; int: string; frac: string } | null {
  const t = s.trim().replace(/^[$€£¥₹৳]\s*/, '').replace(/[,_\s]/g, '')
  const m = /^([-+]?)(\d*)(?:\.(\d*))?$/.exec(t)
  if (!m || (!m[2] && !m[3])) return null
  return { neg: m[1] === '-', int: m[2] || '0', frac: m[3] || '' }
}

export function numberToWords(s: string) {
  const p = parseDecimal(s)
  if (!p) throw new KitError('Type a number such as 1234 or 1,234.56.')
  let w = intToWords(p.int)
  if (p.frac) w += ` point ${[...p.frac].map((c) => ONES[Number(c)]).join(' ')}`
  return (p.neg && !/^0*$/.test(p.int + p.frac) ? 'minus ' : '') + w
}

/** Rounds to cents (half up) and returns whole units and cents as text. */
export function toCents(p: { int: string; frac: string }) {
  const three = Number((p.frac + '000').slice(0, 3))
  let cents = BigInt(p.int) * 100n + BigInt(Math.floor((three + 5) / 10))
  if (cents < 0n) cents = 0n
  return { whole: (cents / 100n).toString(), cents: Number(cents % 100n) }
}

export function chequeWords(s: string, currency = 'dollars') {
  const p = parseDecimal(s)
  if (!p) throw new KitError('Type an amount such as 1234.56.')
  if (p.neg) throw new KitError('A cheque amount cannot be negative.')
  const { whole, cents } = toCents(p)
  const cur = whole === '1' ? currency.replace(/s$/i, '') : currency
  const w = intToWords(whole)
  return `${w.charAt(0).toUpperCase()}${w.slice(1)} ${cur} and ${pad(cents)}/100`
}

// ---------------------------------------------------------------- random numbers

function rand32() {
  return crypto.getRandomValues(new Uint32Array(1))[0]
}
/** A float in [0, 1) with 53 random bits. */
export function rand53() {
  const [a, b] = crypto.getRandomValues(new Uint32Array(2))
  return ((a >>> 5) * 67108864 + (b >>> 6)) / 9007199254740992
}
/** An unbiased integer in [min, max], by rejection sampling. */
export function randInt(min: number, max: number) {
  const range = max - min + 1
  if (range <= 2 ** 32) {
    const limit = Math.floor(2 ** 32 / range) * range
    let x: number
    do x = rand32()
    while (x >= limit)
    return min + (x % range)
  }
  return min + Math.floor(rand53() * range)
}

export function randomNumbers(min: number, max: number, count: number, unique: boolean, places: number | null): number[] {
  if (places === null) {
    const range = max - min + 1
    if (unique && count > range) throw new KitError(`There are only ${fmt(range, 0)} different whole numbers from ${fmt(min, 0)} to ${fmt(max, 0)}, so ${fmt(count, 0)} unique ones are impossible.`)
    if (unique && range <= 1_000_000 && count > range / 4) {
      // partial Fisher-Yates over the whole range
      const pool = Array.from({ length: range }, (_, i) => min + i)
      for (let i = 0; i < count; i++) {
        const j = i + randInt(0, range - 1 - i)
        ;[pool[i], pool[j]] = [pool[j], pool[i]]
      }
      return pool.slice(0, count)
    }
    const out: number[] = []
    const seen = new Set<number>()
    while (out.length < count) {
      const v = randInt(min, max)
      if (unique) {
        if (seen.has(v)) continue
        seen.add(v)
      }
      out.push(v)
    }
    return out
  }
  const f = 10 ** places
  const possible = Math.floor((max - min) * f) + 1
  if (unique && count > possible) throw new KitError(`Only ${fmt(possible, 0)} different values with ${places} decimal places fit between ${min} and ${max}.`)
  const out: number[] = []
  const seen = new Set<number>()
  while (out.length < count) {
    const v = Math.round((min + rand53() * (max - min)) * f) / f
    if (unique) {
      if (seen.has(v)) continue
      seen.add(v)
    }
    out.push(v)
  }
  return out
}

// ---------------------------------------------------------------- calculator (recursive descent, never eval)

type Tok = { t: 'num'; v: number } | { t: 'id'; v: string } | { t: 'op'; v: string }

export function tokenize(src: string): Tok[] {
  const s = src.replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/[−–]/g, '-').replace(/π/g, 'pi').replace(/\*\*/g, '^')
  const out: Tok[] = []
  let i = 0
  while (i < s.length) {
    const c = s[i]
    if (/\s/.test(c)) {
      i++
      continue
    }
    const num = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i.exec(s.slice(i))
    if (num) {
      out.push({ t: 'num', v: Number(num[0]) })
      i += num[0].length
      continue
    }
    const id = /^[a-z_][a-z0-9_]*/i.exec(s.slice(i))
    if (id) {
      out.push({ t: 'id', v: id[0].toLowerCase() })
      i += id[0].length
      continue
    }
    if ('+-*/^%!(),'.includes(c)) {
      out.push({ t: 'op', v: c })
      i++
      continue
    }
    throw new KitError(`I do not understand "${c}". Use numbers, + - * / ^ %, brackets and functions such as sqrt(2).`)
  }
  return out
}

const FUNCS = ['sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'sqrt', 'cbrt', 'log', 'log10', 'log2', 'ln', 'exp', 'abs', 'round', 'floor', 'ceil']

/** Removes floating-point dust: 0.1 + 0.2 shows as 0.3. */
export const tidy = (v: number) => (v === 0 ? 0 : Number(v.toPrecision(12)))

export function evaluate(src: string, degrees = false): number {
  if (src.length > 2000) throw new KitError('That expression is too long.')
  const toks = tokenize(src)
  if (!toks.length) throw new KitError('Type a calculation, such as 2 * (3 + 4).')
  let p = 0
  let depth = 0
  const peek = () => toks[p]
  const isOp = (v: string) => peek()?.t === 'op' && peek()!.v === v
  const startsOperand = (k: Tok | undefined) => !!k && (k.t === 'num' || k.t === 'id' || (k.t === 'op' && k.v === '('))
  const toRad = (x: number) => (degrees ? (x * Math.PI) / 180 : x)
  const fromRad = (x: number) => (degrees ? (x * 180) / Math.PI : x)

  const expr = (): number => {
    if (++depth > 200) throw new KitError('That expression is nested too deeply.')
    let v = term()
    while (isOp('+') || isOp('-')) {
      const op = toks[p++].v
      const r = term()
      v = op === '+' ? v + r : v - r
    }
    depth--
    return v
  }
  const term = (): number => {
    let v = unary()
    for (;;) {
      if (isOp('*')) {
        p++
        v *= unary()
      } else if (isOp('/')) {
        p++
        const r = unary()
        if (r === 0) throw new KitError('You cannot divide by zero.')
        v /= r
      } else if (isOp('%')) {
        p++
        const r = unary()
        if (r === 0) throw new KitError('The remainder after dividing by zero is undefined.')
        v %= r
      } else if (startsOperand(peek())) {
        v *= power() // implicit multiplication: 2pi, 3(4 + 1)
      } else return v
    }
  }
  const unary = (): number => {
    if (isOp('-')) {
      p++
      return -unary()
    }
    if (isOp('+')) {
      p++
      return unary()
    }
    return power()
  }
  const power = (): number => {
    const base = postfix()
    if (isOp('^')) {
      p++
      const e = unary()
      const r = base ** e
      if (Number.isNaN(r)) throw new KitError('A negative number cannot be raised to a fractional power here.')
      return r
    }
    return base
  }
  const postfix = (): number => {
    let v = primary()
    for (;;) {
      if (isOp('!')) {
        p++
        v = factorial(v)
      } else if (isOp('%') && !startsOperand(toks[p + 1])) {
        p++
        v /= 100 // per cent: 15% is 0.15
      } else return v
    }
  }
  const primary = (): number => {
    const k = toks[p++]
    if (!k) throw new KitError('The calculation ends too early. Is something missing after the last operator?')
    if (k.t === 'num') return k.v
    if (k.t === 'op' && k.v === '(') {
      const v = expr()
      if (!isOp(')')) throw new KitError('A bracket is not closed.')
      p++
      return v
    }
    if (k.t === 'id') {
      if (k.v === 'pi') return Math.PI
      if (k.v === 'e') return Math.E
      if (k.v === 'tau') return 2 * Math.PI
      if (!FUNCS.includes(k.v)) throw new KitError(`Unknown name "${k.v}". Functions: ${FUNCS.join(', ')}. Constants: pi, e.`)
      if (!isOp('(')) throw new KitError(`Put brackets after ${k.v}, for example ${k.v}(2).`)
      p++
      const x = expr()
      if (!isOp(')')) throw new KitError(`A bracket after ${k.v} is not closed.`)
      p++
      return call(k.v, x)
    }
    throw new KitError(k.v === ')' ? 'There is a closing bracket with no opening one.' : `"${k.v}" is in the wrong place.`)
  }
  const call = (f: string, x: number): number => {
    switch (f) {
      case 'sin':
        return degrees && x % 180 === 0 ? 0 : Math.sin(toRad(x))
      case 'cos':
        return degrees && (x - 90) % 180 === 0 ? 0 : Math.cos(toRad(x))
      case 'tan':
        if (degrees && (x - 90) % 180 === 0) throw new KitError(`tan(${x}) is undefined.`)
        return degrees && x % 180 === 0 ? 0 : Math.tan(toRad(x))
      case 'asin':
      case 'acos':
        if (x < -1 || x > 1) throw new KitError(`${f} only accepts values from -1 to 1.`)
        return fromRad(f === 'asin' ? Math.asin(x) : Math.acos(x))
      case 'atan':
        return fromRad(Math.atan(x))
      case 'sqrt':
        if (x < 0) throw new KitError('The square root of a negative number is not a real number.')
        return Math.sqrt(x)
      case 'cbrt':
        return Math.cbrt(x)
      case 'log':
      case 'log10':
      case 'log2':
      case 'ln':
        if (x <= 0) throw new KitError('Logarithms are only defined for numbers above zero.')
        return f === 'ln' ? Math.log(x) : f === 'log2' ? Math.log2(x) : Math.log10(x)
      case 'exp':
        return Math.exp(x)
      case 'abs':
        return Math.abs(x)
      case 'round':
        return Math.round(x)
      case 'floor':
        return Math.floor(x)
      default:
        return Math.ceil(x)
    }
  }
  const v = expr()
  if (p < toks.length) {
    const k = toks[p]
    throw new KitError(k.t === 'op' && k.v === ')' ? 'There is a closing bracket with no opening one.' : `Unexpected "${k.v}" near the end.`)
  }
  if (!Number.isFinite(v)) throw new KitError('The result is too large to show.')
  return tidy(v)
}

export function factorial(n: number) {
  if (!Number.isInteger(n) || n < 0) throw new KitError('Factorial (!) works on whole numbers from 0 up.')
  if (n > 170) throw new KitError('Factorials above 170! are too large to show.')
  let r = 1
  for (let i = 2; i <= n; i++) r *= i
  return r
}

// ---------------------------------------------------------------- travel and running

export function fuelLitres(km: number, value: number, unit: string) {
  if (unit === 'l100') return (km * value) / 100
  if (unit === 'kml') return km / value
  const gallonL = unit === 'mpg-uk' ? 4.54609 : 3.785411784
  return (km / 1.609344 / value) * gallonL
}

/** "1:23:45" (h:mm:ss) or "23:45" (mm:ss) to seconds. */
export function parseDuration(s: string): number | null {
  const parts = s.trim().split(':')
  if (!s.trim() || parts.length > 3 || parts.some((x) => !/^\d+(\.\d+)?$/.test(x))) return null
  return parts.map(Number).reduce((acc, v) => acc * 60 + v, 0)
}

export function clock(sec: number) {
  const s = Math.round(sec)
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  return h ? `${h}:${pad(m)}:${pad(s % 60)}` : `${m}:${pad(s % 60)}`
}

const RACES: [string, string, number][] = [
  ['custom', 'My own distance', 0],
  ['1mi', 'One mile', 1.609344],
  ['5k', '5K', 5],
  ['10k', '10K', 10],
  ['half', 'Half marathon', 21.0975],
  ['marathon', 'Marathon', 42.195],
]

// ---------------------------------------------------------------- specs

const rowsOut = (headline: string, rows: KitRow[], note?: string): KitOutput => ({ type: 'rows', headline, rows, ...(note ? { note } : {}) })

const unitFields: KitField[] = Object.entries(UNITS).flatMap(([cat, c]): KitField[] => {
  const opts = c.units.map((u): [string, string] => [u.id, u.label])
  const dflt: Record<string, [string, string]> = { length: ['km', 'mi'], mass: ['kg', 'lb'], temperature: ['C', 'F'], volume: ['l', 'gal'], area: ['m2', 'ft2'], speed: ['kmh', 'mph'], time: ['h', 'min'], data: ['GB', 'GiB'], pressure: ['bar', 'psi'], energy: ['kcal', 'kJ'] }
  return [
    { key: `from_${cat}`, label: 'From', type: 'select', options: opts, default: dflt[cat][0], show: (o) => o.cat === cat },
    { key: `to_${cat}`, label: 'To', type: 'select', options: opts, default: dflt[cat][1], show: (o) => o.cat === cat },
  ]
})

const TODAY = todayIso()

export const SPECS: KitSpec[] = [
  {
    slug: 'percentage-calculator',
    input: { kind: 'none' },
    live: true,
    fields: [
      {
        key: 'mode',
        label: 'Work out',
        type: 'select',
        default: 'of',
        options: [
          ['of', 'X% of Y'],
          ['what', 'X is what % of Y'],
          ['change', '% change from X to Y'],
          ['increase', 'Increase Y by X%'],
          ['decrease', 'Decrease Y by X%'],
        ],
      },
      { key: 'x', label: 'X', type: 'number', default: 15 },
      { key: 'y', label: 'Y', type: 'number', default: 80 },
    ],
    run: ({ opts }) => {
      const mode = str(opts, 'mode')
      const x = need(opts, 'x', 'X')
      const y = need(opts, 'y', 'Y')
      const r = percentage(mode, x, y)
      const sentence: Record<string, string> = {
        of: `${fmt(x, 6)}% of ${fmt(y, 6)} is ${fmt(r, 6)}`,
        what: `${fmt(x, 6)} is ${fmt(r, 6)}% of ${fmt(y, 6)}`,
        change: `From ${fmt(x, 6)} to ${fmt(y, 6)} is ${r >= 0 ? 'an increase' : 'a decrease'} of ${fmt(Math.abs(r), 6)}%`,
        increase: `${fmt(y, 6)} increased by ${fmt(x, 6)}% is ${fmt(r, 6)}`,
        decrease: `${fmt(y, 6)} decreased by ${fmt(x, 6)}% is ${fmt(r, 6)}`,
      }
      const extra: KitRow[] = mode === 'change' ? [['Difference', fmt(y - x, 6)]] : mode === 'increase' || mode === 'decrease' ? [['Amount of change', fmt(Math.abs(r - y), 6)]] : []
      return rowsOut(mode === 'what' || mode === 'change' ? `${fmt(r, 4)}%` : fmt(r, 6), [['Answer', sentence[mode]], ...extra])
    },
  },
  {
    slug: 'discount-calculator',
    input: { kind: 'none' },
    live: true,
    fields: [
      { key: 'price', label: 'Original price', type: 'number', default: 80, min: 0 },
      { key: 'pct', label: 'Discount', type: 'number', default: 25, min: 0, max: 100, suffix: '%' },
      { key: 'extra', label: 'Extra discount on top (optional)', type: 'number', default: 0, min: 0, max: 100, suffix: '%', help: 'Taken off the already reduced price, the way "an extra 10% off sale prices" works.' },
      { key: 'tax', label: 'Sales tax (optional)', type: 'number', default: 0, min: 0, suffix: '%' },
      CUR,
    ],
    run: ({ opts }) => {
      const s = sym(opts)
      const price = need(opts, 'price', 'the original price', { min: 0 })
      const pct = need(opts, 'pct', 'the discount', { min: 0, max: 100 })
      const extra = opts.extra === '' ? 0 : need(opts, 'extra', 'the extra discount', { min: 0, max: 100 })
      const tax = opts.tax === '' ? 0 : need(opts, 'tax', 'the sales tax', { min: 0 })
      const d = discount(price, pct, extra, tax)
      return rowsOut(money(d.total, s), [
        ['You pay', money(d.total, s)],
        ['You save', money(d.saved, s)],
        ['Price after discount', money(d.afterFirst, s)],
        ...(extra ? ([['Price after extra discount', money(d.afterExtra, s)], ['Total discount', `${fmt(d.effectivePct, 2)}% (not ${fmt(pct + extra, 2)}%)`]] as KitRow[]) : []),
        ...(tax ? ([['Tax', money(d.tax, s)]] as KitRow[]) : []),
      ])
    },
  },
  {
    slug: 'tip-calculator',
    input: { kind: 'none' },
    live: true,
    fields: [
      { key: 'bill', label: 'Bill amount', type: 'number', default: 64.5, min: 0 },
      { key: 'pct', label: 'Tip', type: 'number', default: 18, min: 0, suffix: '%' },
      { key: 'people', label: 'Number of people', type: 'number', default: 2, min: 1, step: 1 },
      { key: 'round', label: 'Rounding', type: 'select', default: 'none', options: [['none', 'No rounding'], ['total', 'Round the total up'], ['each', 'Round each share up']] },
      CUR,
    ],
    run: ({ opts }) => {
      const s = sym(opts)
      const bill = need(opts, 'bill', 'the bill amount', { min: 0 })
      const pct = need(opts, 'pct', 'the tip percentage', { min: 0 })
      const people = need(opts, 'people', 'the number of people', { min: 1, integer: true })
      const t = tip(bill, pct, people, str(opts, 'round'))
      return rowsOut(people > 1 ? `${money(t.each, s)} each` : money(t.total, s), [
        ['Tip', money(t.tip, s)],
        ['Total with tip', money(t.total, s)],
        ...(people > 1 ? ([['Each person pays', money(t.each, s)], ['Tip per person', money(t.tipEach, s)]] as KitRow[]) : []),
        ...(str(opts, 'round') !== 'none' && bill ? ([['Tip after rounding', `${fmt((t.tip / bill) * 100, 2)}%`]] as KitRow[]) : []),
      ])
    },
  },
  {
    slug: 'loan-calculator',
    input: { kind: 'none' },
    live: true,
    fields: [
      { key: 'amount', label: 'Loan amount', type: 'number', default: 20000, min: 0 },
      { key: 'rate', label: 'Annual interest rate', type: 'number', default: 6.5, min: 0, suffix: '%' },
      { key: 'term', label: 'Term', type: 'number', default: 5, min: 1 },
      { key: 'unit', label: 'Term in', type: 'select', default: 'years', options: [['years', 'Years'], ['months', 'Months']] },
      { key: 'view', label: 'Show', type: 'select', default: 'summary', options: [['summary', 'Summary'], ['first12', 'First 12 months'], ['monthly', 'Every month'], ['yearly', 'Year by year']] },
      CUR,
    ],
    run: ({ opts }) => {
      const s = sym(opts)
      const P = need(opts, 'amount', 'the loan amount', { positive: true })
      const rate = need(opts, 'rate', 'the interest rate', { min: 0, max: 100 })
      const term = need(opts, 'term', 'the term', { positive: true })
      const months = Math.round(str(opts, 'unit') === 'months' ? term : term * 12)
      if (months < 1 || months > 1200) throw new KitError('The term must be between 1 month and 100 years.')
      const rows = amortize(P, rate, months)
      const pay = monthlyPayment(P, rate, months)
      const interest = rows.reduce((a, r) => a + r.interest, 0)
      const view = str(opts, 'view')
      if (view === 'first12' || view === 'monthly') {
        const list = view === 'first12' ? rows.slice(0, 12) : rows
        return { type: 'table', head: ['Month', 'Payment', 'Principal', 'Interest', 'Balance'], body: list.map((r) => [String(r.month), money(r.payment, s), money(r.principal, s), money(r.interest, s), money(r.balance, s)]), filename: 'loan-schedule.csv' }
      }
      if (view === 'yearly') {
        return { type: 'table', head: ['Year', 'Paid', 'Principal', 'Interest', 'Balance at year end'], body: yearly(rows).map((y) => [String(y.year), money(y.paid, s), money(y.principal, s), money(y.interest, s), money(y.balance, s)]), filename: 'loan-yearly.csv' }
      }
      return rowsOut(`${money(pay, s)} a month`, [
        ['Monthly payment', money(pay, s)],
        ['Number of payments', fmt(months, 0)],
        ['Total interest', money(interest, s)],
        ['Total paid', money(P + interest, s)],
        ['Interest share of total', `${fmt((interest / (P + interest)) * 100, 1)}%`],
      ], 'Assumes a fixed rate, monthly payments and monthly compounding, with no fees. Switch Show to see the schedule.')
    },
  },
  {
    slug: 'mortgage-calculator',
    input: { kind: 'none' },
    live: true,
    fields: [
      { key: 'price', label: 'Home price', type: 'number', default: 350000, min: 0 },
      { key: 'downType', label: 'Down payment as', type: 'select', default: 'pct', options: [['pct', 'Percent of price'], ['amount', 'Amount']] },
      { key: 'down', label: 'Down payment', type: 'number', default: 20, min: 0 },
      { key: 'rate', label: 'Interest rate', type: 'number', default: 6.5, min: 0, suffix: '%' },
      { key: 'years', label: 'Loan term', type: 'number', default: 30, min: 1, suffix: 'years' },
      { key: 'tax', label: 'Property tax per year', type: 'number', default: 4200, min: 0 },
      { key: 'ins', label: 'Home insurance per year', type: 'number', default: 1500, min: 0 },
      { key: 'hoa', label: 'HOA or service charge per month', type: 'number', default: 0, min: 0 },
      CUR,
    ],
    run: ({ opts }) => {
      const s = sym(opts)
      const price = need(opts, 'price', 'the home price', { positive: true })
      const downV = need(opts, 'down', 'the down payment', { min: 0 })
      const down = str(opts, 'downType') === 'amount' ? downV : (price * downV) / 100
      if (down >= price) throw new KitError('The down payment covers the whole price, so there is no loan to work out.')
      const rate = need(opts, 'rate', 'the interest rate', { min: 0, max: 100 })
      const years = need(opts, 'years', 'the loan term', { positive: true, max: 100 })
      const tax = opts.tax === '' ? 0 : need(opts, 'tax', 'the property tax', { min: 0 })
      const ins = opts.ins === '' ? 0 : need(opts, 'ins', 'the insurance', { min: 0 })
      const hoa = opts.hoa === '' ? 0 : need(opts, 'hoa', 'the HOA charge', { min: 0 })
      const loan = price - down
      const n = Math.round(years * 12)
      const pi = monthlyPayment(loan, rate, n)
      const total = pi + tax / 12 + ins / 12 + hoa
      const interest = pi * n - loan
      return rowsOut(`${money(total, s)} a month`, [
        ['Principal and interest', money(pi, s)],
        ['Property tax', money(tax / 12, s)],
        ['Home insurance', money(ins / 12, s)],
        ...(hoa ? ([['HOA or service charge', money(hoa, s)]] as KitRow[]) : []),
        ['Total monthly payment', money(total, s)],
        ['Loan amount', `${money(loan, s)} (${fmt((down / price) * 100, 1)}% down)`],
        ['Total interest over the term', money(interest, s)],
        ['Total of all loan payments', money(pi * n, s)],
      ], `Mortgage insurance (PMI), closing costs and rate changes are not included.${down / price < 0.2 ? ' With less than 20% down, many lenders add mortgage insurance.' : ''}`)
    },
  },
  {
    slug: 'compound-interest-calculator',
    input: { kind: 'none' },
    live: true,
    fields: [
      { key: 'principal', label: 'Starting amount', type: 'number', default: 10000, min: 0 },
      { key: 'monthly', label: 'Monthly contribution', type: 'number', default: 200, min: 0 },
      { key: 'rate', label: 'Annual interest rate', type: 'number', default: 7, suffix: '%' },
      { key: 'years', label: 'Years', type: 'number', default: 10, min: 0 },
      { key: 'freq', label: 'Compounding', type: 'select', default: '12', options: [['1', 'Yearly'], ['2', 'Twice a year'], ['4', 'Quarterly'], ['12', 'Monthly'], ['365', 'Daily']] },
      { key: 'view', label: 'Show', type: 'select', default: 'summary', options: [['summary', 'Summary'], ['yearly', 'Year by year']] },
      CUR,
    ],
    run: ({ opts }) => {
      const s = sym(opts)
      const P = need(opts, 'principal', 'the starting amount', { min: 0 })
      const m = opts.monthly === '' ? 0 : need(opts, 'monthly', 'the monthly contribution', { min: 0 })
      const rate = need(opts, 'rate', 'the interest rate', { min: -100, max: 1000 })
      const years = need(opts, 'years', 'the number of years', { positive: true, max: 200 })
      const r = compound(P, m, rate, years, Number(str(opts, 'freq')) || 12)
      if (str(opts, 'view') === 'yearly') {
        return { type: 'table', head: ['Year', 'Total put in', 'Interest earned', 'Balance'], body: r.byYear.map((y) => [String(y.year), money(y.deposits, s), money(y.interest, s), money(y.balance, s)]), filename: 'compound-interest.csv' }
      }
      return rowsOut(money(r.balance, s), [
        ['Final balance', money(r.balance, s)],
        ['Total put in', money(r.deposits, s)],
        ['Interest earned', money(r.interest, s)],
      ], 'Contributions are added at the end of each month. Taxes, fees and inflation are not included.')
    },
  },
  {
    slug: 'simple-interest-calculator',
    input: { kind: 'none' },
    live: true,
    fields: [
      { key: 'principal', label: 'Principal', type: 'number', default: 5000, min: 0 },
      { key: 'rate', label: 'Annual interest rate', type: 'number', default: 4, min: 0, suffix: '%' },
      { key: 'time', label: 'Time', type: 'number', default: 3, min: 0 },
      { key: 'unit', label: 'Time in', type: 'select', default: 'years', options: [['years', 'Years'], ['months', 'Months'], ['days', 'Days (365-day year)']] },
      CUR,
    ],
    run: ({ opts }) => {
      const s = sym(opts)
      const P = need(opts, 'principal', 'the principal', { min: 0 })
      const r = need(opts, 'rate', 'the interest rate', { min: 0 })
      const t = need(opts, 'time', 'the time', { min: 0 })
      const unit = str(opts, 'unit')
      const yrs = unit === 'months' ? t / 12 : unit === 'days' ? t / 365 : t
      const I = (P * r * yrs) / 100
      return rowsOut(money(P + I, s), [
        ['Interest', money(I, s)],
        ['Total (principal plus interest)', money(P + I, s)],
        ['Interest per year', money((P * r) / 100, s)],
      ], 'Simple interest is charged on the principal only: I = P × r × t.')
    },
  },
  {
    slug: 'savings-goal-calculator',
    input: { kind: 'none' },
    live: true,
    fields: [
      { key: 'target', label: 'Savings goal', type: 'number', default: 20000, min: 0 },
      { key: 'current', label: 'Already saved', type: 'number', default: 2000, min: 0 },
      { key: 'years', label: 'Years to reach it', type: 'number', default: 3, min: 0 },
      { key: 'rate', label: 'Annual interest rate', type: 'number', default: 4, min: 0, suffix: '%' },
      CUR,
    ],
    run: ({ opts }) => {
      const s = sym(opts)
      const target = need(opts, 'target', 'the savings goal', { positive: true })
      const current = opts.current === '' ? 0 : need(opts, 'current', 'the amount already saved', { min: 0 })
      const years = need(opts, 'years', 'the number of years', { positive: true, max: 100 })
      const rate = need(opts, 'rate', 'the interest rate', { min: 0, max: 100 })
      const months = Math.max(1, Math.round(years * 12))
      const r = savingsNeeded(target, current, rate, months)
      if (r.monthly === 0) return rowsOut('Nothing more to save', [['Your savings will grow to', money(r.grown, s)], ['Goal', money(target, s)]], 'What you already have reaches the goal on interest alone.')
      const deposits = r.monthly * months
      return rowsOut(`${money(r.monthly, s)} a month`, [
        ['Save each month', money(r.monthly, s)],
        ['Save each week (about)', money((r.monthly * 12) / 52, s)],
        ['Months', fmt(months, 0)],
        ['Total you put in', money(current + deposits, s)],
        ['Interest earned', money(target - current - deposits, s)],
      ], 'Assumes deposits at the end of each month and interest compounded monthly at a steady rate.')
    },
  },
  {
    slug: 'age-calculator',
    input: { kind: 'none' },
    live: true,
    fields: [
      { key: 'birth', label: 'Date of birth', type: 'date', default: '1990-06-15' },
      { key: 'asOf', label: 'Age on', type: 'date', default: TODAY, help: 'Today by default. Change it to find an age on any date.' },
    ],
    run: ({ opts }) => {
      const b = dateOpt(opts, 'birth', 'a date of birth')
      const a = dateOpt(opts, 'asOf', 'the date to measure to')
      if (a < b) throw new KitError('The date of birth is after the "Age on" date.')
      const d = diffYMD(b, a)
      const days = Math.round((a - b) / DAY)
      const nb = nextBirthday(b, a)
      return rowsOut(`${plural(d.years, 'year')} old`, [
        ['Exact age', ymdText(d)],
        ['In months', `${fmt(d.years * 12 + d.months, 0)} months, ${plural(d.days, 'day')}`],
        ['In weeks', `${fmt(Math.floor(days / 7), 0)} weeks, ${plural(days % 7, 'day')}`],
        ['In days', fmt(days, 0)],
        ['Next birthday', nb.days === 0 ? `Today, turning ${nb.turning}. Happy birthday!` : `${longDate(nb.date)}, in ${plural(nb.days, 'day')} (turning ${nb.turning})`],
        ['Born on a', WEEKDAYS[new Date(b).getUTCDay()]],
      ])
    },
  },
  {
    slug: 'date-difference-calculator',
    input: { kind: 'none' },
    live: true,
    fields: [
      { key: 'start', label: 'Start date', type: 'date', default: TODAY },
      { key: 'end', label: 'End date', type: 'date', default: `${new Date().getFullYear()}-12-31` },
      { key: 'incl', label: 'Include the end date (count both days)', type: 'checkbox', default: false },
    ],
    run: ({ opts }) => {
      let s = dateOpt(opts, 'start', 'a start date')
      let e = dateOpt(opts, 'end', 'an end date')
      const swapped = e < s
      if (swapped) [s, e] = [e, s]
      const incl = bool(opts, 'incl')
      const endEx = e + (incl ? DAY : 0)
      const days = Math.round((endEx - s) / DAY)
      const ymd = diffYMD(s, endEx)
      return rowsOut(plural(days, 'day'), [
        ['Days', fmt(days, 0)],
        ['Weeks', `${fmt(Math.floor(days / 7), 0)} weeks, ${plural(days % 7, 'day')}`],
        ['Months and days', ymdText(ymd)],
        ['Years (decimal)', fmt(days / 365.2425, 3)],
        ['Business days (Monday to Friday)', fmt(businessDays(s, endEx), 0)],
        ['Weekend days', fmt(days - businessDays(s, endEx), 0)],
      ], `${swapped ? 'The end date was before the start date, so they were swapped. ' : ''}Business days skip Saturdays and Sundays but not public holidays.`)
    },
  },
  {
    slug: 'add-days-to-date',
    input: { kind: 'none' },
    live: true,
    fields: [
      { key: 'start', label: 'Start date', type: 'date', default: TODAY },
      { key: 'op', label: 'Add or subtract', type: 'select', default: 'add', options: [['add', 'Add'], ['sub', 'Subtract']] },
      { key: 'amount', label: 'Amount', type: 'number', default: 30, min: 0, step: 1 },
      { key: 'unit', label: 'Unit', type: 'select', default: 'days', options: [['days', 'Days'], ['bdays', 'Business days (Mon to Fri)'], ['weeks', 'Weeks'], ['months', 'Months'], ['years', 'Years']] },
    ],
    run: ({ opts }) => {
      const start = dateOpt(opts, 'start', 'a start date')
      const n = need(opts, 'amount', 'an amount', { min: 0, integer: true, max: 100000 })
      const k = str(opts, 'op') === 'sub' ? -n : n
      const unit = str(opts, 'unit')
      const t = unit === 'bdays' ? addBusinessDays(start, k) : unit === 'weeks' ? start + k * 7 * DAY : unit === 'months' ? addMonths(start, k) : unit === 'years' ? addMonths(start, k * 12) : start + k * DAY
      const y = new Date(t).getUTCFullYear()
      if (!Number.isFinite(t) || y < 1 || y > 9999) throw new KitError('The result falls outside the years 1 to 9999.')
      const clamped = (unit === 'months' || unit === 'years') && new Date(t).getUTCDate() !== new Date(start).getUTCDate()
      return rowsOut(longDate(t), [
        ['Date', longDate(t)],
        ['ISO format', isoOf(t)],
        ['Weekday', WEEKDAYS[new Date(t).getUTCDay()]],
        ['Calendar days from start', fmt(Math.round((t - start) / DAY), 0)],
      ], clamped ? 'The start day does not exist in the result month, so the last day of that month is used.' : unit === 'bdays' ? 'Business days skip Saturdays and Sundays but not public holidays.' : undefined)
    },
  },
  {
    slug: 'time-zone-converter',
    input: { kind: 'none' },
    live: true,
    fields: [
      { key: 'date', label: 'Date', type: 'date', default: TODAY },
      { key: 'time', label: 'Time', type: 'text', default: '09:00', placeholder: '09:00 or 9:00 pm' },
      { key: 'from', label: 'From time zone', type: 'select', default: localZone(), options: [...new Set([localZone(), ...allZones()])].map((z): [string, string] => [z, zoneLabel(z)]) },
      { key: 'to', label: 'Convert to (one per line)', type: 'textarea', default: 'UTC\nAmerica/New_York\nEurope/London\nAsia/Kolkata\nAsia/Tokyo\nAustralia/Sydney', rows: 6, help: 'Use time zone names such as Europe/Paris, or just a city such as Dhaka.' },
    ],
    run: ({ opts }) => {
      const day = parseIsoDate(str(opts, 'date'))
      if (day === null) throw new KitError('Pick a date.')
      const hm = parseClock(str(opts, 'time'))
      if (!hm) throw new KitError('Type the time as hours and minutes, such as 09:30, 21:30 or 9:30 pm.')
      const from = resolveZone(str(opts, 'from'))
      if (!from) throw new KitError('Pick the time zone you are converting from.')
      const D = new Date(day)
      const { utc, exists } = wallToUtc(D.getUTCFullYear(), D.getUTCMonth() + 1, D.getUTCDate(), hm[0], hm[1], from)
      const targets = str(opts, 'to').split(/\n|,/).map((x) => x.trim()).filter(Boolean)
      if (!targets.length) throw new KitError('Add at least one time zone to convert to.')
      const srcOff = zoneOffset(utc, from)
      const body = [from, ...targets.filter((t) => resolveZone(t) !== from)].slice(0, 60).map((t) => {
        const z = resolveZone(t)
        if (!z) throw new KitError(`"${t}" is not a time zone this browser knows. Try a name such as Europe/Paris or a large city.`)
        const off = zoneOffset(utc, z)
        // A fixed offset has no IANA zone for Intl, so shift the instant and read it in UTC instead.
        const isFixed = /^UTC[+-]/.test(z)
        const when = new Intl.DateTimeFormat('en-US', { timeZone: isFixed ? 'UTC' : z, weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(isFixed ? utc + off * 60000 : utc)
        const diff = off - srcOff
        return [zoneLabel(z), when, offsetText(off), diff === 0 ? (z === from ? 'Source' : 'Same time') : `${diff > 0 ? '+' : '-'}${Math.floor(Math.abs(diff) / 60)}h${Math.abs(diff) % 60 ? ` ${Math.abs(diff) % 60}m` : ''}`]
      })
      if (!exists) body.push(['Note', `${pad(hm[0])}:${pad(hm[1])} does not exist in ${zoneLabel(from)} on that date, because the clocks jump forward. The table uses the first moment after the change.`, '', ''])
      return { type: 'table', head: ['Time zone', 'Local date and time', 'UTC offset', 'Difference'], body, filename: 'time-zones.csv' }
    },
  },
  {
    slug: 'unit-converter',
    input: { kind: 'none' },
    live: true,
    fields: [{ key: 'cat', label: 'Category', type: 'select', default: 'length', options: Object.entries(UNITS).map(([k, v]): [string, string] => [k, v.label]) }, { key: 'value', label: 'Value', type: 'number', default: 1 }, ...unitFields],
    run: ({ opts }) => {
      const cat = str(opts, 'cat')
      const c = UNITS[cat]
      if (!c) throw new KitError('Pick a category.')
      const v = need(opts, 'value', 'a value')
      const from = str(opts, `from_${cat}`)
      const to = str(opts, `to_${cat}`)
      const fu = c.units.find((u) => u.id === from)
      const tu = c.units.find((u) => u.id === to)
      if (!fu || !tu) throw new KitError('Pick both units.')
      if (cat === 'temperature' && toKelvin(v, from) < -1e-9) throw new KitError('That is colder than absolute zero (0 K), which is impossible.')
      const main = convertUnit(cat, v, from, to)
      return rowsOut(`${sig(main)} ${tu.label.replace(/\s*\(.*\)$/, '')}`, c.units.map((u): KitRow => [u.label, sig(convertUnit(cat, v, from, u.id))]), `${sig(v)} ${fu.label} in every unit.${cat === 'volume' ? ' US cups, pints and gallons differ from UK ones; both are listed.' : cat === 'data' ? ' kB, MB and GB count in thousands; KiB, MiB and GiB count in 1024s.' : ''}`)
    },
  },
  {
    slug: 'bmi-calculator',
    input: { kind: 'none' },
    live: true,
    fields: [
      { key: 'sys', label: 'Units', type: 'select', default: 'metric', options: [['metric', 'Metric (cm, kg)'], ['imperial', 'Imperial (ft, in, lb)']] },
      { key: 'cm', label: 'Height', type: 'number', default: 175, min: 0, suffix: 'cm', show: (o) => o.sys !== 'imperial' },
      { key: 'kg', label: 'Weight', type: 'number', default: 70, min: 0, suffix: 'kg', show: (o) => o.sys !== 'imperial' },
      { key: 'ft', label: 'Height (feet)', type: 'number', default: 5, min: 0, suffix: 'ft', show: (o) => o.sys === 'imperial' },
      { key: 'in', label: 'Height (inches)', type: 'number', default: 9, min: 0, suffix: 'in', show: (o) => o.sys === 'imperial' },
      { key: 'lb', label: 'Weight', type: 'number', default: 154, min: 0, suffix: 'lb', show: (o) => o.sys === 'imperial' },
    ],
    run: ({ opts }) => {
      const imp = str(opts, 'sys') === 'imperial'
      const m = imp ? (need(opts, 'ft', 'your height in feet', { min: 0 }) * 12 + (opts.in === '' ? 0 : need(opts, 'in', 'the inches', { min: 0 }))) * 0.0254 : need(opts, 'cm', 'your height', { positive: true }) / 100
      const kg = imp ? need(opts, 'lb', 'your weight', { positive: true }) * 0.45359237 : need(opts, 'kg', 'your weight', { positive: true })
      if (m < 0.5 || m > 2.75) throw new KitError('That height looks wrong. Enter it in the units shown.')
      if (kg < 10 || kg > 650) throw new KitError('That weight looks wrong. Enter it in the units shown.')
      const b = bmi(kg, m)
      const lo = 18.5 * m * m
      const hi = 24.9 * m * m
      const w = (x: number) => (imp ? `${fmt(x / 0.45359237, 1)} lb` : `${fmt(x, 1)} kg`)
      return rowsOut(`BMI ${fmt(b, 1)}`, [
        ['Category (WHO, adults)', bmiCategory(b)],
        ['Healthy weight for your height', `${w(lo)} to ${w(hi)}`],
        ...(b >= 25 ? ([['To reach a BMI of 24.9', `lose about ${w(kg - hi)}`]] as KitRow[]) : b < 18.5 ? ([['To reach a BMI of 18.5', `gain about ${w(lo - kg)}`]] as KitRow[]) : []),
      ], 'BMI is a screening number, not a diagnosis. It does not tell muscle from fat and does not apply to children, teenagers or pregnancy. Some health bodies use lower cut-offs for people of Asian descent. Talk to a doctor about your own health.')
    },
  },
  {
    slug: 'calorie-calculator',
    input: { kind: 'none' },
    live: true,
    fields: [
      { key: 'sex', label: 'Sex', type: 'select', default: 'female', options: [['female', 'Female'], ['male', 'Male']], help: 'The formula was built on biological sex.' },
      { key: 'age', label: 'Age', type: 'number', default: 35, min: 15, max: 100, suffix: 'years' },
      { key: 'sys', label: 'Units', type: 'select', default: 'metric', options: [['metric', 'Metric (cm, kg)'], ['imperial', 'Imperial (ft, in, lb)']] },
      { key: 'cm', label: 'Height', type: 'number', default: 165, min: 0, suffix: 'cm', show: (o) => o.sys !== 'imperial' },
      { key: 'kg', label: 'Weight', type: 'number', default: 65, min: 0, suffix: 'kg', show: (o) => o.sys !== 'imperial' },
      { key: 'ft', label: 'Height (feet)', type: 'number', default: 5, min: 0, suffix: 'ft', show: (o) => o.sys === 'imperial' },
      { key: 'in', label: 'Height (inches)', type: 'number', default: 5, min: 0, suffix: 'in', show: (o) => o.sys === 'imperial' },
      { key: 'lb', label: 'Weight', type: 'number', default: 143, min: 0, suffix: 'lb', show: (o) => o.sys === 'imperial' },
      {
        key: 'act',
        label: 'Activity',
        type: 'select',
        default: '1.375',
        options: [
          ['1.2', 'Sedentary (little or no exercise)'],
          ['1.375', 'Light (exercise 1 to 3 days a week)'],
          ['1.55', 'Moderate (3 to 5 days a week)'],
          ['1.725', 'Active (6 to 7 days a week)'],
          ['1.9', 'Very active (hard training or physical job)'],
        ],
      },
    ],
    run: ({ opts }) => {
      const imp = str(opts, 'sys') === 'imperial'
      const age = need(opts, 'age', 'your age', { min: 15, max: 100 })
      const cm = imp ? (need(opts, 'ft', 'your height in feet', { min: 0 }) * 12 + (opts.in === '' ? 0 : need(opts, 'in', 'the inches', { min: 0 }))) * 2.54 : need(opts, 'cm', 'your height', { positive: true })
      const kg = imp ? need(opts, 'lb', 'your weight', { positive: true }) * 0.45359237 : need(opts, 'kg', 'your weight', { positive: true })
      if (cm < 100 || cm > 250) throw new KitError('That height looks wrong. Enter it in the units shown.')
      if (kg < 30 || kg > 300) throw new KitError('That weight looks wrong. Enter it in the units shown.')
      const base = bmr(str(opts, 'sex'), kg, cm, age)
      const tdee = base * (Number(str(opts, 'act')) || 1.2)
      const k = (n: number) => `${fmt(Math.round(n), 0)} kcal a day`
      const floor = str(opts, 'sex') === 'male' ? 1500 : 1200
      const loss = (d: number, label: string): KitRow => [label, tdee - d < floor ? `${k(tdee - d)} (below ${fmt(floor, 0)}, not advised without medical advice)` : k(tdee - d)]
      return rowsOut(k(tdee), [
        ['Maintain weight', k(tdee)],
        loss(250, 'Lose about 0.25 kg (0.5 lb) a week'),
        loss(500, 'Lose about 0.5 kg (1 lb) a week'),
        loss(1000, 'Lose about 1 kg (2 lb) a week'),
        ['Gain about 0.25 kg (0.5 lb) a week', k(tdee + 250)],
        ['Gain about 0.5 kg (1 lb) a week', k(tdee + 500)],
        ['Resting energy (BMR)', k(base)],
      ], 'An estimate from the Mifflin-St Jeor equation. Real needs vary by about 10% either way, and it is not advice for pregnancy, illness or eating disorders.')
    },
  },
  {
    slug: 'sales-tax-calculator',
    input: { kind: 'none' },
    live: true,
    fields: [
      { key: 'mode', label: 'I want to', type: 'select', default: 'add', options: [['add', 'Add tax to a net price'], ['remove', 'Remove tax from a gross price']] },
      { key: 'amount', label: 'Amount', type: 'number', default: 100, min: 0 },
      { key: 'rate', label: 'Tax rate (VAT, GST or sales tax)', type: 'number', default: 20, min: 0, suffix: '%' },
      CUR,
    ],
    run: ({ opts }) => {
      const s = sym(opts)
      const amount = need(opts, 'amount', 'an amount', { min: 0 })
      const rate = need(opts, 'rate', 'the tax rate', { min: 0, max: 1000 })
      const r = salesTax(str(opts, 'mode'), amount, rate)
      return rowsOut(money(str(opts, 'mode') === 'remove' ? r.net : r.gross, s), [
        ['Net (before tax)', money(r.net, s)],
        [`Tax at ${fmt(rate, 3)}%`, money(r.tax, s)],
        ['Gross (with tax)', money(r.gross, s)],
      ], str(opts, 'mode') === 'remove' ? `Removing tax divides by ${fmt(1 + rate / 100, 5)}; it is not the same as taking ${fmt(rate, 3)}% off.` : undefined)
    },
  },
  {
    slug: 'profit-margin-calculator',
    input: { kind: 'none' },
    live: true,
    fields: [
      { key: 'mode', label: 'I know', type: 'select', default: 'price', options: [['price', 'Cost and selling price'], ['margin', 'Cost and the margin I want'], ['markup', 'Cost and the markup I want']] },
      { key: 'cost', label: 'Cost', type: 'number', default: 40, min: 0 },
      { key: 'price', label: 'Selling price', type: 'number', default: 65, min: 0, show: (o) => o.mode === 'price' || !o.mode },
      { key: 'margin', label: 'Target margin', type: 'number', default: 35, suffix: '%', show: (o) => o.mode === 'margin' },
      { key: 'markup', label: 'Target markup', type: 'number', default: 50, min: 0, suffix: '%', show: (o) => o.mode === 'markup' },
      CUR,
    ],
    run: ({ opts }) => {
      const s = sym(opts)
      const mode = str(opts, 'mode')
      const cost = need(opts, 'cost', 'the cost', { min: 0 })
      let price: number
      if (mode === 'margin') {
        const m = need(opts, 'margin', 'the target margin', { max: 99.99 })
        price = cost / (1 - m / 100)
      } else if (mode === 'markup') price = cost * (1 + need(opts, 'markup', 'the target markup', { min: 0 }) / 100)
      else price = need(opts, 'price', 'the selling price', { positive: true })
      const r = margin(cost, price)
      return rowsOut(mode === 'price' ? `${fmt(r.marginPct, 2)}% margin` : `Sell at ${money(price, s)}`, [
        ['Selling price', money(price, s)],
        ['Profit', money(r.profit, s)],
        ['Gross margin (profit ÷ price)', `${fmt(r.marginPct, 2)}%`],
        ['Markup (profit ÷ cost)', Number.isFinite(r.markupPct) ? `${fmt(r.markupPct, 2)}%` : 'Not defined when the cost is zero'],
      ], 'Margin is the share of the price you keep; markup is how much you add to the cost. A 50% markup is only a 33.33% margin.')
    },
  },
  {
    slug: 'roman-numeral-converter',
    input: { kind: 'text', label: 'Numbers or Roman numerals', placeholder: '2024 or MMXXIV, one per line', sample: '2024\nMCMXCIX\n49\nXLII', rows: 5 },
    live: true,
    run: ({ text }) => {
      const lines = text.split('\n').map((l) => l.trim()).filter(Boolean)
      const conv = (l: string) => {
        const n = l.replace(/[,\s]/g, '')
        if (/^\d+$/.test(n)) return { from: l, to: toRoman(Number(n)) }
        if (/^[ivxlcdm]+$/i.test(l)) return { from: l.toUpperCase(), to: String(fromRoman(l)) }
        throw new KitError(`"${l}" is neither a whole number nor a Roman numeral.`)
      }
      if (lines.length === 1) {
        const r = conv(lines[0])
        return rowsOut(r.to, [[r.from, r.to]])
      }
      const out = lines.map((l) => {
        try {
          const r = conv(l)
          return `${r.from} = ${r.to}`
        } catch (e) {
          return `${l} : ${e instanceof Error ? e.message : 'not valid'}`
        }
      })
      return { type: 'text', text: out.join('\n'), filename: 'roman-numerals.txt' }
    },
  },
  {
    slug: 'number-to-words',
    input: { kind: 'text', label: 'Number', placeholder: '1234.56', sample: '1234.56', rows: 2 },
    live: true,
    fields: [
      { key: 'major', label: 'Currency name', type: 'text', default: 'dollars', placeholder: 'dollars, pounds, euros, taka' },
      { key: 'minor', label: 'Cents name', type: 'text', default: 'cents', placeholder: 'cents, pence, paisa' },
    ],
    run: ({ text, opts }) => {
      const p = parseDecimal(text)
      if (!p) throw new KitError('Type a number such as 1234 or 1,234.56. Words, letters and symbols other than a leading currency sign are not accepted.')
      const words = numberToWords(text)
      const major = str(opts, 'major').trim() || 'dollars'
      const minor = str(opts, 'minor').trim() || 'cents'
      const rows: KitRow[] = [['In words', words]]
      if (!p.neg) {
        const { whole, cents } = toCents(p)
        const w = intToWords(whole)
        const one = (n: string, word: string) => (n === '1' ? word.replace(/s$/i, '') : word)
        rows.push(['As money', `${w} ${one(whole, major)}${cents ? ` and ${intToWords(String(cents))} ${one(String(cents), minor)}` : ''}`])
        rows.push(['Cheque style', chequeWords(text, major)])
      }
      return rowsOut(words.charAt(0).toUpperCase() + words.slice(1), rows, p.neg ? 'Negative numbers are written in words only; a cheque cannot be negative.' : 'American style: no "and" inside the number. Money is rounded to the nearest cent.')
    },
  },
  {
    slug: 'random-number-generator',
    input: { kind: 'none' },
    action: 'Generate',
    fields: [
      { key: 'min', label: 'Minimum', type: 'number', default: 1 },
      { key: 'max', label: 'Maximum', type: 'number', default: 100 },
      { key: 'count', label: 'How many', type: 'number', default: 1, min: 1, max: 10000, step: 1 },
      { key: 'kind', label: 'Type', type: 'select', default: 'int', options: [['int', 'Whole numbers'], ['dec', 'Decimals']] },
      { key: 'places', label: 'Decimal places', type: 'number', default: 2, min: 1, max: 10, step: 1, show: (o) => o.kind === 'dec' },
      { key: 'unique', label: 'No repeats', type: 'checkbox', default: false },
      { key: 'sort', label: 'Sort from low to high', type: 'checkbox', default: false },
      { key: 'sep', label: 'Separate with', type: 'select', default: 'line', options: [['line', 'New lines'], ['comma', 'Commas'], ['space', 'Spaces']] },
    ],
    run: ({ opts }) => {
      const dec = str(opts, 'kind') === 'dec'
      let min = need(opts, 'min', 'a minimum')
      let max = need(opts, 'max', 'a maximum')
      const count = need(opts, 'count', 'how many numbers', { min: 1, max: 10000, integer: true })
      if (!dec && (!Number.isInteger(min) || !Number.isInteger(max))) {
        min = Math.ceil(min)
        max = Math.floor(max)
      }
      if (max < min) throw new KitError('The maximum must be at least the minimum.')
      if (Math.abs(min) > Number.MAX_SAFE_INTEGER || Math.abs(max) > Number.MAX_SAFE_INTEGER) throw new KitError('Keep the numbers within 9 quadrillion either side of zero.')
      const places = dec ? need(opts, 'places', 'the decimal places', { min: 1, max: 10, integer: true }) : null
      const list = randomNumbers(min, max, count, bool(opts, 'unique'), places)
      if (bool(opts, 'sort')) list.sort((a, b) => a - b)
      const sep = { line: '\n', comma: ', ', space: ' ' }[str(opts, 'sep')] ?? '\n'
      return { type: 'text', text: list.map((n) => (places === null ? String(n) : n.toFixed(places))).join(sep), filename: 'random-numbers.txt' }
    },
  },
  {
    slug: 'scientific-calculator',
    input: { kind: 'text', label: 'Calculation', placeholder: '2 * (3 + 4)^2, sqrt(2), sin(30), 5!, 15% * 80', sample: '(1 + sqrt(5)) / 2 + sin(30)^2', rows: 3 },
    live: true,
    fields: [{ key: 'angle', label: 'Angles in', type: 'select', default: 'deg', options: [['deg', 'Degrees'], ['rad', 'Radians']] }],
    run: ({ text, opts }) => {
      const v = evaluate(text, str(opts, 'angle') !== 'rad')
      return rowsOut(`= ${sig(v)}`, [
        ['Result', String(v)],
        ...(Number.isInteger(v) || Math.abs(v) >= 1e15 ? [] : ([['Rounded to 4 places', fmt(v, 4)]] as KitRow[])),
      ], 'Order: brackets, functions, ^ and !, then * / %, then + and -. A % right after a number means per cent (15% is 0.15); between two numbers it gives the remainder (10 % 3 is 1). Functions: sin cos tan asin acos atan sqrt cbrt log (base 10) ln exp abs round floor ceil. Constants: pi, e.')
    },
  },
  {
    slug: 'fuel-cost-calculator',
    input: { kind: 'none' },
    live: true,
    fields: [
      { key: 'dist', label: 'Distance', type: 'number', default: 300, min: 0 },
      { key: 'dunit', label: 'Distance in', type: 'select', default: 'km', options: [['km', 'Kilometres'], ['mi', 'Miles']] },
      { key: 'eff', label: 'Fuel economy', type: 'number', default: 7, min: 0 },
      { key: 'eunit', label: 'Fuel economy in', type: 'select', default: 'l100', options: [['l100', 'Litres per 100 km'], ['kml', 'Kilometres per litre'], ['mpg-us', 'Miles per US gallon'], ['mpg-uk', 'Miles per UK gallon']] },
      { key: 'price', label: 'Fuel price', type: 'number', default: 1.65, min: 0 },
      { key: 'punit', label: 'Price per', type: 'select', default: 'l', options: [['l', 'Litre'], ['usgal', 'US gallon'], ['ukgal', 'UK gallon']] },
      { key: 'trip', label: 'Return trip (double the distance)', type: 'checkbox', default: false },
      { key: 'people', label: 'Split between', type: 'number', default: 1, min: 1, step: 1, suffix: 'people' },
      CUR,
    ],
    run: ({ opts }) => {
      const s = sym(opts)
      const d = need(opts, 'dist', 'the distance', { positive: true }) * (bool(opts, 'trip') ? 2 : 1)
      const km = str(opts, 'dunit') === 'mi' ? d * 1.609344 : d
      const eff = need(opts, 'eff', 'the fuel economy', { positive: true })
      const price = need(opts, 'price', 'the fuel price', { min: 0 })
      const people = opts.people === '' ? 1 : need(opts, 'people', 'the number of people', { min: 1, integer: true })
      const litres = fuelLitres(km, eff, str(opts, 'eunit'))
      const pu = str(opts, 'punit')
      const units = pu === 'usgal' ? litres / 3.785411784 : pu === 'ukgal' ? litres / 4.54609 : litres
      const cost = units * price
      const perDist = str(opts, 'dunit') === 'mi' ? `${money(cost / d, s)} per mile` : `${money(cost / d, s)} per km`
      return rowsOut(money(cost, s), [
        ['Fuel cost', money(cost, s)],
        ...(people > 1 ? ([['Each person pays', money(cost / people, s)]] as KitRow[]) : []),
        ['Fuel used', `${fmt(litres, 2)} litres (${fmt(litres / 3.785411784, 2)} US gal, ${fmt(litres / 4.54609, 2)} UK gal)`],
        ['Distance', `${fmt(d, 1)} ${str(opts, 'dunit') === 'mi' ? 'miles' : 'km'}`],
        ['Cost per distance', perDist],
      ])
    },
  },
  {
    slug: 'pace-calculator',
    input: { kind: 'none' },
    live: true,
    fields: [
      { key: 'mode', label: 'Work out', type: 'select', default: 'pace', options: [['pace', 'Pace from distance and time'], ['time', 'Finish time from pace'], ['distance', 'Distance from time and pace']] },
      { key: 'race', label: 'Distance', type: 'select', default: '10k', options: RACES.map(([k, l]): [string, string] => [k, l]), show: (o) => o.mode !== 'distance' },
      { key: 'dist', label: 'My distance', type: 'number', default: 8, min: 0, show: (o) => o.mode !== 'distance' && o.race === 'custom' },
      { key: 'dunit', label: 'Distance in', type: 'select', default: 'km', options: [['km', 'Kilometres'], ['mi', 'Miles']], show: (o) => o.mode !== 'distance' && o.race === 'custom' },
      { key: 'time', label: 'Time (h:mm:ss or mm:ss)', type: 'text', default: '0:55:00', show: (o) => o.mode !== 'time' },
      { key: 'pace', label: 'Pace (mm:ss)', type: 'text', default: '5:30', show: (o) => o.mode !== 'pace' },
      { key: 'punit', label: 'Pace per', type: 'select', default: 'km', options: [['km', 'Kilometre'], ['mi', 'Mile']], show: (o) => o.mode !== 'pace' },
    ],
    run: ({ opts }) => {
      const mode = str(opts, 'mode')
      const readKm = () => {
        const race = RACES.find((r) => r[0] === str(opts, 'race'))
        if (race && race[2]) return race[2]
        const d = need(opts, 'dist', 'the distance', { positive: true })
        return str(opts, 'dunit') === 'mi' ? d * 1.609344 : d
      }
      const readTime = () => {
        const t = parseDuration(str(opts, 'time'))
        if (!t) throw new KitError('Type the time as h:mm:ss or mm:ss, for example 0:55:00 or 24:30.')
        return t
      }
      const readPacePerKm = () => {
        const p = parseDuration(str(opts, 'pace'))
        if (!p) throw new KitError('Type the pace as mm:ss, for example 5:30.')
        return str(opts, 'punit') === 'mi' ? p / 1.609344 : p
      }
      let km: number
      let sec: number
      if (mode === 'time') {
        km = readKm()
        sec = readPacePerKm() * km
      } else if (mode === 'distance') {
        sec = readTime()
        km = sec / readPacePerKm()
      } else {
        km = readKm()
        sec = readTime()
      }
      const perKm = sec / km
      const kmh = km / (sec / 3600)
      const head = mode === 'time' ? clock(sec) : mode === 'distance' ? `${fmt(km, 2)} km` : `${clock(perKm)} /km`
      return rowsOut(head, [
        ['Pace per km', `${clock(perKm)} /km`],
        ['Pace per mile', `${clock(perKm * 1.609344)} /mile`],
        ['Speed', `${fmt(kmh, 2)} km/h (${fmt(kmh / 1.609344, 2)} mph)`],
        ['Time', clock(sec)],
        ['Distance', `${fmt(km, 3)} km (${fmt(km / 1.609344, 3)} miles)`],
        ...RACES.filter((r) => r[2]).map((r): KitRow => [`${r[1]} at this pace`, clock(perKm * r[2])]),
      ], 'Times at other distances assume the same pace throughout, which gets harder to hold the longer the race.')
    },
  },
]
