import { describe, expect, it } from 'vitest'
import {
  SPECS,
  addBusinessDays,
  addMonths,
  amortize,
  bmi,
  bmiCategory,
  bmr,
  businessDays,
  chequeWords,
  clock,
  compound,
  convertUnit,
  diffYMD,
  discount,
  evaluate,
  fromRoman,
  fuelLitres,
  intToWords,
  margin,
  money,
  monthlyPayment,
  need,
  nextBirthday,
  numberToWords,
  parseClock,
  parseDuration,
  parseIsoDate,
  percentage,
  randomNumbers,
  resolveZone,
  salesTax,
  savingsNeeded,
  tip,
  toRoman,
  wallToUtc,
  yearly,
  zoneLabel,
  zoneOffset,
} from '../specs/calc'
import catalog from '../catalog/calc'
import { KitError, type KitOpts, type KitOutput } from '../types'

const run = async (slug: string, opts: KitOpts, text = ''): Promise<KitOutput> => {
  const spec = SPECS.find((s) => s.slug === slug)!
  const defaults = Object.fromEntries((spec.fields || []).map((f) => [f.key, f.default]))
  return spec.run({ text, text2: '', files: [], opts: { ...defaults, ...opts } })
}
const rowsOf = (out: KitOutput) => (out.type === 'rows' ? Object.fromEntries(out.rows) : {})
const D = (s: string) => parseIsoDate(s)!

describe('calc catalog', () => {
  it('has a spec for every listed tool and a listing for every spec', () => {
    expect(SPECS.map((s) => s.slug).sort()).toEqual(catalog.map((t) => t.slug).sort())
  })
  it('keeps listings within limits', () => {
    for (const t of catalog) {
      expect(t.category).toBe('calc')
      expect(t.short.length, t.slug).toBeLessThanOrEqual(32)
    }
  })
})

describe('formatting and validation', () => {
  it('formats money to two decimals with the symbol after the sign', () => {
    expect(money(1234.5)).toBe('$1,234.50')
    expect(money(-5, '€')).toBe('-€5.00')
    expect(money(-0.001)).toBe('$0.00')
  })
  it('refuses blank, junk and out-of-range numbers', () => {
    expect(() => need({ a: '' }, 'a', 'the amount')).toThrow('Enter the amount.')
    expect(() => need({ a: -1 }, 'a', 'the amount', { min: 0 })).toThrow(KitError)
    expect(() => need({ a: 0 }, 'a', 'the amount', { positive: true })).toThrow('Amount must be more than zero.')
    expect(() => need({ a: 1.5 }, 'a', 'people', { integer: true })).toThrow('whole number')
    expect(need({ a: '12' }, 'a', 'x')).toBe(12)
  })
})

describe('money formulas', () => {
  it('percentages', () => {
    expect(percentage('of', 15, 80)).toBe(12)
    expect(percentage('what', 12, 80)).toBe(15)
    expect(percentage('change', 50, 75)).toBe(50)
    expect(percentage('change', 80, 60)).toBe(-25)
    expect(percentage('increase', 10, 200)).toBeCloseTo(220)
    expect(percentage('decrease', 25, 80)).toBe(60)
    expect(() => percentage('what', 1, 0)).toThrow(KitError)
  })
  it('stacks discounts on the reduced price', () => {
    const d = discount(100, 20, 10, 8)
    expect(d.afterExtra).toBeCloseTo(72)
    expect(d.saved).toBeCloseTo(28)
    expect(d.tax).toBeCloseTo(5.76)
    expect(d.total).toBeCloseTo(77.76)
  })
  it('tips and splits, with rounding', () => {
    expect(tip(50, 18, 3, 'none').each).toBeCloseTo(19.6667, 3)
    const r = tip(50, 18, 3, 'each')
    expect(r.each).toBe(20)
    expect(r.total).toBe(60)
    expect(r.tip).toBe(10)
    expect(tip(50, 18, 1, 'total').total).toBe(59)
  })
  it('adds and removes tax', () => {
    expect(salesTax('add', 100, 20).gross).toBeCloseTo(120)
    const r = salesTax('remove', 120, 20)
    expect(r.net).toBeCloseTo(100)
    expect(r.tax).toBeCloseTo(20)
  })
  it('margin and markup', () => {
    const m = margin(40, 65)
    expect(m.profit).toBe(25)
    expect(m.marginPct).toBeCloseTo(38.4615, 3)
    expect(m.markupPct).toBeCloseTo(62.5)
    expect(margin(100, 150).marginPct).toBeCloseTo(33.333, 2)
  })
})

describe('loans and growth', () => {
  it('matches the textbook mortgage payment', () => {
    // 200,000 at 6% over 30 years is 1,199.10 a month
    expect(monthlyPayment(200000, 6, 360).toFixed(2)).toBe('1199.10')
    expect(monthlyPayment(12000, 0, 12)).toBe(1000)
  })
  it('amortizes to zero with the right total interest', () => {
    const rows = amortize(200000, 6, 360)
    expect(rows).toHaveLength(360)
    expect(rows[0].interest).toBeCloseTo(1000)
    expect(rows[0].principal).toBeCloseTo(199.1, 2)
    expect(rows[359].balance).toBe(0)
    expect(rows.reduce((a, r) => a + r.principal, 0)).toBeCloseTo(200000, 4)
    expect(rows.reduce((a, r) => a + r.interest, 0)).toBeCloseTo(231676.38, 1)
    const y = yearly(rows)
    expect(y).toHaveLength(30)
    expect(y[0].paid).toBeCloseTo(1199.10105 * 12, 2)
  })
  it('compounds at the chosen frequency', () => {
    expect(compound(1000, 0, 5, 10, 1).balance).toBeCloseTo(1628.89, 2)
    expect(compound(1000, 0, 5, 10, 12).balance).toBeCloseTo(1647.01, 2)
    // 10,000 plus 100 a month at 5% monthly for 10 years: 16,470.09 + 15,528.23
    const r = compound(10000, 100, 5, 10, 12)
    expect(r.balance).toBeCloseTo(31998.32, 1)
    expect(r.deposits).toBe(22000)
    expect(r.byYear).toHaveLength(10)
  })
  it('finds the monthly saving for a goal', () => {
    expect(savingsNeeded(12000, 0, 0, 12).monthly).toBe(1000)
    // 10,000 in 12 months at 6%: 10,000 x 0.005 / (1.005^12 - 1) = 810.66
    expect(savingsNeeded(10000, 0, 6, 12).monthly).toBeCloseTo(810.66, 2)
    expect(savingsNeeded(1000, 2000, 5, 12).monthly).toBe(0)
  })
  it('runs the loan spec end to end', async () => {
    const out = await run('loan-calculator', { amount: 200000, rate: 6, term: 30, unit: 'years' })
    expect(out.type === 'rows' && out.headline).toBe('$1,199.10 a month')
    const first = await run('loan-calculator', { amount: 200000, rate: 6, term: 30, view: 'first12', cur: '€' })
    expect(first.type === 'table' && first.body).toHaveLength(12)
    expect(first.type === 'table' && first.body[0]).toEqual(['1', '€1,199.10', '€199.10', '€1,000.00', '€199,800.90'])
    await expect(run('loan-calculator', { amount: '' })).rejects.toThrow('Enter the loan amount.')
    await expect(run('loan-calculator', { amount: -5 })).rejects.toThrow(KitError)
  })
  it('runs the mortgage spec end to end', async () => {
    const out = await run('mortgage-calculator', { price: 250000, downType: 'amount', down: 50000, rate: 6, years: 30, tax: 2400, ins: 1200, hoa: 0 })
    expect(rowsOf(out)['Principal and interest']).toBe('$1,199.10')
    expect(rowsOf(out)['Total monthly payment']).toBe('$1,499.10')
    await expect(run('mortgage-calculator', { price: 100, downType: 'amount', down: 100 })).rejects.toThrow('no loan')
  })
  it('runs the simple interest spec', async () => {
    expect(rowsOf(await run('simple-interest-calculator', { principal: 5000, rate: 4, time: 3, unit: 'years' }))['Interest']).toBe('$600.00')
    expect(rowsOf(await run('simple-interest-calculator', { principal: 1000, rate: 12, time: 6, unit: 'months' }))['Interest']).toBe('$60.00')
  })
})

describe('dates', () => {
  it('parses only real dates', () => {
    expect(parseIsoDate('2024-02-29')).toBe(Date.UTC(2024, 1, 29))
    expect(parseIsoDate('2023-02-29')).toBeNull()
    expect(parseIsoDate('nope')).toBeNull()
  })
  it('counts years, months and days the way people do', () => {
    expect(diffYMD(D('1990-06-15'), D('2024-06-14'))).toEqual({ years: 33, months: 11, days: 30 })
    expect(diffYMD(D('1990-06-15'), D('2024-06-15'))).toEqual({ years: 34, months: 0, days: 0 })
    expect(diffYMD(D('2000-01-31'), D('2000-03-01'))).toEqual({ years: 0, months: 1, days: 1 })
    expect(diffYMD(D('2000-02-29'), D('2001-02-28'))).toEqual({ years: 1, months: 0, days: 0 })
  })
  it('adds months without overflowing', () => {
    expect(addMonths(D('2024-01-31'), 1)).toBe(D('2024-02-29'))
    expect(addMonths(D('2023-01-31'), 1)).toBe(D('2023-02-28'))
    expect(addMonths(D('2024-03-31'), -1)).toBe(D('2024-02-29'))
    expect(addMonths(D('2024-02-29'), 12)).toBe(D('2025-02-28'))
  })
  it('counts and adds business days', () => {
    // 1 January 2024 was a Monday
    expect(businessDays(D('2024-01-01'), D('2024-01-08'))).toBe(5)
    expect(businessDays(D('2024-01-01'), D('2024-01-31'))).toBe(22)
    expect(businessDays(D('2024-01-06'), D('2024-01-08'))).toBe(0)
    expect(addBusinessDays(D('2024-01-05'), 1)).toBe(D('2024-01-08'))
    expect(addBusinessDays(D('2024-01-08'), -1)).toBe(D('2024-01-05'))
    expect(addBusinessDays(D('2024-01-01'), 10)).toBe(D('2024-01-15'))
  })
  it('finds the next birthday, with leap-day birthdays on 28 February', () => {
    const nb = nextBirthday(D('2000-02-29'), D('2023-01-01'))
    expect(nb.date).toBe(D('2023-02-28'))
    expect(nb.turning).toBe(23)
    expect(nextBirthday(D('1990-06-15'), D('2024-06-15')).days).toBe(0)
    expect(nextBirthday(D('1990-06-15'), D('2024-06-16')).date).toBe(D('2025-06-15'))
  })
  it('runs the age and date difference specs', async () => {
    const age = rowsOf(await run('age-calculator', { birth: '1990-06-15', asOf: '2024-06-14' }))
    expect(age['Exact age']).toBe('33 years, 11 months, 30 days')
    expect(age['Born on a']).toBe('Friday')
    const diff = await run('date-difference-calculator', { start: '2024-01-01', end: '2024-12-31', incl: true })
    expect(diff.type === 'rows' && diff.headline).toBe('366 days')
    expect(rowsOf(diff)['Business days (Monday to Friday)']).toBe('262')
    await expect(run('age-calculator', { birth: '2030-01-01', asOf: '2024-01-01' })).rejects.toThrow(KitError)
  })
  it('runs add-days-to-date', async () => {
    const out = rowsOf(await run('add-days-to-date', { start: '2024-01-31', op: 'add', amount: 1, unit: 'months' }))
    expect(out['ISO format']).toBe('2024-02-29')
    expect(rowsOf(await run('add-days-to-date', { start: '2024-03-01', op: 'sub', amount: 1, unit: 'days' }))['ISO format']).toBe('2024-02-29')
  })
})

describe('time zones', () => {
  it('reads offsets including daylight saving', () => {
    expect(zoneOffset(Date.UTC(2024, 0, 15), 'Asia/Kolkata')).toBe(330)
    expect(zoneOffset(Date.UTC(2024, 0, 15), 'America/New_York')).toBe(-300)
    expect(zoneOffset(Date.UTC(2024, 6, 15), 'America/New_York')).toBe(-240)
  })
  it('turns wall-clock time into an instant and spots DST gaps', () => {
    expect(wallToUtc(2024, 1, 15, 9, 0, 'America/New_York')).toEqual({ utc: Date.UTC(2024, 0, 15, 14, 0), exists: true })
    expect(wallToUtc(2024, 7, 15, 9, 0, 'America/New_York').utc).toBe(Date.UTC(2024, 6, 15, 13, 0))
    expect(wallToUtc(2024, 3, 10, 2, 30, 'America/New_York').exists).toBe(false)
  })
  it('resolves ids and city names', () => {
    expect(resolveZone('new york')).toBe('America/New_York')
    expect(resolveZone('UTC+5')).toBe('UTC+05:00')
    expect(resolveZone('GMT+5:30')).toBe('UTC+05:30')
    expect(resolveZone('UTC-3')).toBe('UTC-03:00')
    expect(resolveZone('UTC+99')).toBeNull()
    expect(zoneOffset(Date.UTC(2024, 0, 15), 'UTC+05:30')).toBe(330)
    expect(zoneLabel(resolveZone('Asia/Kolkata')!)).toBe('Asia/Kolkata')
    expect(zoneLabel(resolveZone('kolkata')!)).toBe('Asia/Kolkata')
    expect(zoneLabel(resolveZone('Europe/Kyiv')!)).toBe('Europe/Kyiv')
    expect(zoneLabel(resolveZone('Asia/Calcutta')!)).toBe('Asia/Kolkata')
    expect(resolveZone('nowhere at all')).toBeNull()
  })
  it('parses clock times', () => {
    expect(parseClock('9:30 pm')).toEqual([21, 30])
    expect(parseClock('12 am')).toEqual([0, 0])
    expect(parseClock('09:05')).toEqual([9, 5])
    expect(parseClock('24:00')).toBeNull()
  })
  it('runs the converter spec', async () => {
    const out = await run('time-zone-converter', { date: '2024-01-15', time: '09:00', from: 'America/New_York', to: 'Asia/Kolkata\nUTC' })
    expect(out.type).toBe('table')
    if (out.type === 'table') {
      expect(out.body[1][0]).toBe('Asia/Kolkata')
      expect(out.body[1][1]).toContain('19:30')
      expect(out.body[1][2]).toBe('UTC+05:30')
      expect(out.body[1][3]).toBe('+10h 30m')
    }
    await expect(run('time-zone-converter', { date: '2024-01-15', time: '09:00', from: 'UTC', to: 'Mars/Olympus' })).rejects.toThrow('not a time zone')
  })
})

describe('units and health', () => {
  it('converts units', () => {
    expect(convertUnit('length', 1, 'mi', 'km')).toBeCloseTo(1.609344, 9)
    expect(convertUnit('temperature', 100, 'C', 'F')).toBeCloseTo(212)
    expect(convertUnit('temperature', -40, 'F', 'C')).toBeCloseTo(-40)
    expect(convertUnit('temperature', 0, 'K', 'C')).toBeCloseTo(-273.15)
    expect(convertUnit('data', 1, 'GiB', 'MB')).toBeCloseTo(1073.741824)
    expect(convertUnit('volume', 1, 'gal', 'l')).toBeCloseTo(3.785411784)
    expect(convertUnit('pressure', 1, 'atm', 'psi')).toBeCloseTo(14.6959, 3)
    expect(convertUnit('mass', 1, 'lb', 'g')).toBeCloseTo(453.59237)
    expect(convertUnit('energy', 1, 'kWh', 'kJ')).toBe(3600)
  })
  it('runs the unit converter spec and refuses below absolute zero', async () => {
    const out = await run('unit-converter', { cat: 'temperature', value: 37, from_temperature: 'C', to_temperature: 'F' })
    expect(out.type === 'rows' && out.headline).toBe('98.6 Fahrenheit')
    await expect(run('unit-converter', { cat: 'temperature', value: -300, from_temperature: 'C', to_temperature: 'F' })).rejects.toThrow('absolute zero')
  })
  it('BMI and categories', () => {
    expect(bmi(70, 1.75)).toBeCloseTo(22.857, 3)
    expect(bmiCategory(22.9)).toBe('Healthy weight')
    expect(bmiCategory(18.4)).toContain('Underweight')
    expect(bmiCategory(30)).toBe('Obesity class I')
  })
  it('runs the BMI spec in imperial units', async () => {
    // 5 ft 9 in, 154 lb: 69.85 kg over 1.7526 m squared
    const out = await run('bmi-calculator', { sys: 'imperial', ft: 5, in: 9, lb: 154 })
    expect(out.type === 'rows' && out.headline).toBe('BMI 22.7')
    expect(out.type === 'rows' && out.note).toContain('not a diagnosis')
  })
  it('Mifflin-St Jeor', () => {
    expect(bmr('male', 80, 180, 30)).toBe(1780)
    expect(bmr('female', 60, 165, 40)).toBeCloseTo(1270.25)
  })
})

describe('numbers and words', () => {
  it('Roman numerals both ways, strictly', () => {
    expect(toRoman(1994)).toBe('MCMXCIV')
    expect(toRoman(3999)).toBe('MMMCMXCIX')
    expect(toRoman(4)).toBe('IV')
    expect(fromRoman('mcmxciv')).toBe(1994)
    for (const bad of ['IIII', 'IC', 'VX', 'MMMM', '']) expect(() => fromRoman(bad)).toThrow(KitError)
    expect(() => toRoman(0)).toThrow(KitError)
    expect(() => toRoman(4000)).toThrow(KitError)
  })
  it('spells integers up to 999 trillion', () => {
    expect(intToWords('0')).toBe('zero')
    expect(intToWords('123')).toBe('one hundred twenty-three')
    expect(intToWords('1001')).toBe('one thousand one')
    expect(intToWords('100010')).toBe('one hundred thousand ten')
    expect(intToWords('1000000')).toBe('one million')
    expect(intToWords('999999999999999')).toBe('nine hundred ninety-nine trillion nine hundred ninety-nine billion nine hundred ninety-nine million nine hundred ninety-nine thousand nine hundred ninety-nine')
    expect(() => intToWords('1000000000000000')).toThrow(KitError)
  })
  it('spells decimals and cheques', () => {
    expect(numberToWords('-12.05')).toBe('minus twelve point zero five')
    expect(numberToWords('1,234')).toBe('one thousand two hundred thirty-four')
    expect(chequeWords('123.45')).toBe('One hundred twenty-three dollars and 45/100')
    expect(chequeWords('1')).toBe('One dollar and 00/100')
    expect(chequeWords('0.999')).toBe('One dollar and 00/100')
    expect(chequeWords('$1,234.5', 'pounds')).toBe('One thousand two hundred thirty-four pounds and 50/100')
    expect(() => chequeWords('abc')).toThrow(KitError)
  })
  it('runs the number-to-words spec', async () => {
    const r = rowsOf(await run('number-to-words', {}, '123.45'))
    expect(r['As money']).toBe('one hundred twenty-three dollars and forty-five cents')
    expect(r['Cheque style']).toBe('One hundred twenty-three dollars and 45/100')
  })
  it('makes secure random numbers in range', () => {
    const perm = randomNumbers(1, 10, 10, true, null)
    expect([...perm].sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
    expect(() => randomNumbers(1, 5, 6, true, null)).toThrow(KitError)
    const many = randomNumbers(-3, 3, 2000, false, null)
    expect(many.every((n) => Number.isInteger(n) && n >= -3 && n <= 3)).toBe(true)
    expect(new Set(many).size).toBe(7)
    const dec = randomNumbers(0, 1, 50, true, 2)
    expect(dec.every((n) => n >= 0 && n <= 1 && Number(n.toFixed(2)) === n)).toBe(true)
    expect(new Set(dec).size).toBe(50)
  })
})

describe('scientific calculator', () => {
  it('follows precedence and associativity', () => {
    expect(evaluate('2+3*4')).toBe(14)
    expect(evaluate('(2+3)*4')).toBe(20)
    expect(evaluate('2^3^2')).toBe(512)
    expect(evaluate('-2^2')).toBe(-4)
    expect(evaluate('2^-1')).toBe(0.5)
    expect(evaluate('-3!')).toBe(-6)
    expect(evaluate('10 - 2 - 3')).toBe(5)
    expect(evaluate('12 / 4 / 3')).toBe(1)
  })
  it('handles percent, remainder, implicit multiplication and noise', () => {
    expect(evaluate('10 % 3')).toBe(1)
    expect(evaluate('200 * 15%')).toBe(30)
    expect(evaluate('50%')).toBe(0.5)
    expect(evaluate('0.1 + 0.2')).toBe(0.3)
    expect(evaluate('2pi')).toBe(6.28318530718)
    expect(evaluate('3(4+1)')).toBe(15)
    expect(evaluate('2 × 3 ÷ 4')).toBe(1.5)
    expect(evaluate('1e3 + 1')).toBe(1001)
  })
  it('functions in degrees and radians', () => {
    expect(evaluate('sin(30)', true)).toBe(0.5)
    expect(evaluate('cos(90)', true)).toBe(0)
    expect(evaluate('sin(pi/2)', false)).toBe(1)
    expect(evaluate('asin(1)', true)).toBe(90)
    expect(evaluate('sqrt(16) + cbrt(27)')).toBe(7)
    expect(evaluate('log(1000) + ln(e)')).toBe(4)
    expect(evaluate('5!')).toBe(120)
    expect(evaluate('abs(-2.5) + floor(2.7) + ceil(2.1) + round(2.5)')).toBe(10.5)
  })
  it('refuses bad input with plain messages and never evaluates code', () => {
    const bad: [string, string][] = [
      ['1/0', 'divide by zero'],
      ['sqrt(-1)', 'not a real number'],
      ['(1+2', 'not closed'],
      ['1+2)', 'closing bracket'],
      ['foo(2)', 'Unknown name'],
      ['alert(1)', 'Unknown name'],
      ['2 +', 'ends too early'],
      ['tan(90)', 'undefined'],
      ['171!', 'too large'],
      ['3.5!', 'whole numbers'],
      ['2 $ 3', 'do not understand'],
      ['   ', 'Type a calculation'],
    ]
    for (const [src, msg] of bad) expect(() => evaluate(src, true), src).toThrow(msg)
  })
})

describe('travel and running', () => {
  it('fuel used', () => {
    expect(fuelLitres(100, 7, 'l100')).toBeCloseTo(7)
    expect(fuelLitres(100, 20, 'kml')).toBeCloseTo(5)
    // 100 miles at 30 US mpg = 3.333 gal = 12.618 L
    expect(fuelLitres(160.9344, 30, 'mpg-us')).toBeCloseTo(12.618, 3)
  })
  it('runs the fuel spec', async () => {
    const r = rowsOf(await run('fuel-cost-calculator', { dist: 300, dunit: 'km', eff: 7, eunit: 'l100', price: 1.65, punit: 'l', trip: true, people: 2 }))
    // 600 km at 7 L/100 km is 42 L, at 1.65 a litre is 69.30
    expect(r['Fuel cost']).toBe('$69.30')
    expect(r['Each person pays']).toBe('$34.65')
  })
  it('durations', () => {
    expect(parseDuration('1:23:45')).toBe(5025)
    expect(parseDuration('24:30')).toBe(1470)
    expect(parseDuration('abc')).toBeNull()
    expect(clock(5025)).toBe('1:23:45')
    expect(clock(330)).toBe('5:30')
  })
  it('runs the pace spec in all three modes', async () => {
    expect((await run('pace-calculator', { mode: 'pace', race: '10k', time: '0:55:00' })).type === 'rows').toBe(true)
    const pace = await run('pace-calculator', { mode: 'pace', race: '10k', time: '0:55:00' })
    expect(pace.type === 'rows' && pace.headline).toBe('5:30 /km')
    const fin = await run('pace-calculator', { mode: 'time', race: 'marathon', pace: '5:00', punit: 'km' })
    expect(fin.type === 'rows' && fin.headline).toBe('3:30:59')
    const dist = await run('pace-calculator', { mode: 'distance', time: '1:00:00', pace: '6:00', punit: 'km' })
    expect(dist.type === 'rows' && dist.headline).toBe('10 km')
    await expect(run('pace-calculator', { mode: 'pace', race: '5k', time: 'soon' })).rejects.toThrow(KitError)
  })
})

describe('other specs end to end', () => {
  it('discount, tip, tax, margin and percentage specs', async () => {
    expect(rowsOf(await run('discount-calculator', { price: 80, pct: 25, extra: 0, tax: 0 }))['You pay']).toBe('$60.00')
    expect(rowsOf(await run('tip-calculator', { bill: 100, pct: 20, people: 4, round: 'none' }))['Each person pays']).toBe('$30.00')
    expect(rowsOf(await run('sales-tax-calculator', { mode: 'remove', amount: 115, rate: 15, cur: '৳' }))['Net (before tax)']).toBe('৳100.00')
    const m = await run('profit-margin-calculator', { mode: 'margin', cost: 60, margin: 40 })
    expect(m.type === 'rows' && m.headline).toBe('Sell at $100.00')
    const p = await run('percentage-calculator', { mode: 'what', x: 12, y: 80 })
    expect(p.type === 'rows' && p.headline).toBe('15%')
  })
  it('roman spec handles one value and lists', async () => {
    const one = await run('roman-numeral-converter', {}, '2024')
    expect(one.type === 'rows' && one.headline).toBe('MMXXIV')
    const many = await run('roman-numeral-converter', {}, '2024\nXLII\nbanana')
    expect(many.type === 'text' && many.text.split('\n').slice(0, 2)).toEqual(['2024 = MMXXIV', 'XLII = 42'])
    await expect(run('roman-numeral-converter', {}, 'IIII')).rejects.toThrow(KitError)
  })
  it('random spec returns the requested count', async () => {
    const out = await run('random-number-generator', { min: 1, max: 6, count: 5, sep: 'comma' })
    expect(out.type === 'text' && out.text.split(', ')).toHaveLength(5)
    await expect(run('random-number-generator', { min: 10, max: 1 })).rejects.toThrow('at least the minimum')
  })
  it('scientific spec shows the result', async () => {
    const out = await run('scientific-calculator', { angle: 'deg' }, '2 * (3 + 4)^2')
    expect(out.type === 'rows' && out.headline).toBe('= 98')
  })
})
