import { bool, KitError, num, str, type KitRow, type KitSpec } from '../types'

// Privacy and security tools. Randomness always comes from crypto.getRandomValues, hashing and
// encryption from Web Crypto (crypto.subtle), except MD5, which Web Crypto refuses to offer and
// is implemented here. Nothing in this file talks to the network.

const enc = new TextEncoder()
const toHex = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('')

// ---------------------------------------------------------------- randomness

/** A uniform integer in [0, max), using rejection sampling so no value is favoured (no modulo bias). */
export function randomInt(max: number): number {
  if (!Number.isInteger(max) || max < 1 || max > 2 ** 32) throw new RangeError('max out of range')
  const limit = Math.floor(2 ** 32 / max) * max
  const buf = new Uint32Array(1)
  for (;;) {
    crypto.getRandomValues(buf)
    if (buf[0] < limit) return buf[0] % max
  }
}

export function randomString(length: number, chars: string): string {
  const set = [...chars]
  let out = ''
  for (let i = 0; i < length; i++) out += set[randomInt(set.length)]
  return out
}

// ---------------------------------------------------------------- passwords

const LOWER = 'abcdefghijklmnopqrstuvwxyz'
const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const DIGITS = '0123456789'
const SYMBOLS = '!@#$%^&*()-_=+[]{};:,.<>/?~|'
const LOOKALIKE = /[Il1O0o|]/g

export function passwordClasses(o: { lower: boolean; upper: boolean; digits: boolean; symbols: boolean; noLookalike: boolean }): string[] {
  const strip = (s: string) => (o.noLookalike ? s.replace(LOOKALIKE, '') : s)
  return [o.lower && LOWER, o.upper && UPPER, o.digits && DIGITS, o.symbols && SYMBOLS].filter((x): x is string => !!x).map(strip)
}

/** A password using every chosen class at least once. Whole draws that miss a class are thrown away, which keeps the result uniform over all valid passwords. */
export function generatePassword(length: number, classes: string[]): string {
  if (!classes.length) throw new KitError('Tick at least one kind of character.')
  const all = classes.join('')
  for (let tries = 0; tries < 1000; tries++) {
    const pw = randomString(length, all)
    if (length < classes.length || classes.every((c) => [...pw].some((ch) => c.includes(ch)))) return pw
  }
  return randomString(length, all)
}

export const entropyBits = (length: number, poolSize: number) => (poolSize > 1 ? length * Math.log2(poolSize) : 0)

// ---------------------------------------------------------------- passphrase words

// 1,000+ everyday English words: short, easy to spell, nothing rude. Duplicates are removed on load.
const WORD_TEXT = `
able about above accept acid acorn act actor adapt add admit adult advice afford afraid after again age agent agree ahead aim air airport aisle alarm album alert alien alley allow almost alone alpha already also alter always amber amount amuse anchor ancient angle animal ankle annual answer antenna anvil apart apple april apron arch arctic area arena argue arm armor army around arrow art artist ash aside ask asleep aspect atlas atom attic audio august aunt autumn avocado award aware away awful axis
baby bacon badge bag bake balance balcony ball bamboo banana band bank barn barrel base basket bath battery beach beacon bean bear beard beast beat beauty become bed bee beef before begin behave behind believe bell belt bench berry best better beyond bicycle bike bird birth biscuit bitter black blade blame blanket blast blaze blend bless blind block blossom blouse blue blur board boat body boil bold bolt bone bonus book boost boot border borrow boss bottle bottom bounce box boy bracket brain branch brass brave bread breeze brick bridge brief bright bring brisk broad bronze brook broom brother brown brush bubble bucket budget buffalo build bulb bulk bundle bunker burden burger bus bush busy butter button buyer buzz
cabin cable cactus cage cake call calm camel camera camp canal candle candy canoe canvas canyon cap capital captain car carbon card cargo carpet carrot carry cart case cash castle casual cat catalog catch cattle cause cave ceiling celery cello cement census cereal chair chalk champion change chapter charge chart chase cheap check cheese chef cherry chess chest chicken chief child chimney choice chorus chrome chunk circle citizen city civil claim clap clarify claw clay clean clerk clever click client cliff climb clinic clip clock close cloth cloud clown club clue cluster coach coast coconut code coffee coil coin collect color column comet comfort comic common company concert confirm consider control cook cool copper copy coral core corn corner cotton couch country couple course cousin cover coyote crack cradle craft crane crater crawl crayon cream credit creek crew cricket crisp critic crop cross crowd crown cruise crumble crunch crystal cube culture cup cupboard curious current curtain curve cushion custom cycle
dad daily damp dance danger daring dash daughter dawn day deal debate decade december decide deck deer defense degree delay deliver demand denim dentist depart depth deputy desert design desk detail device diagram dial diamond diary diesel diet differ digital dignity dinner dinosaur direct dish display distance divide dizzy doctor document dog doll dolphin domain donate donkey door dose double dove draft dragon drama drawer dream dress drift drill drink drip drive drum duck dune during dust duty dwarf dynamic
eager eagle early earn earth easily east easy echo ecology edge edit educate effort egg eight either elbow elder electric elegant element elephant elevator elite else embark embrace emerge emotion employ empty enable enact end endless energy engine enjoy enough enrich enter entire entry envelope episode equal equip era erase errand escape essay estate eternal evening event evidence evolve exact example excess exchange excite exhibit exile exist exit exotic expand expect expire explain expose express extend extra eye eyebrow
fabric face fact fade faint faith falcon fall family famous fan fancy fantasy farm fashion fat father fault favorite feather feature february fee feed feel fence festival fetch fever few fiber fiction field figure file film filter final find fine finger finish fire firm first fiscal fish fit fitness fix flag flame flash flat flavor fleet flight flip float flock floor flower fluid flush fly foam focus fog foil fold follow food foot force forest forget fork fortune forum forward fossil foster found fox fragile frame frequent fresh friend fringe frog front frost frozen fruit fuel fun funny furnace fury future
gadget gain galaxy gallery game gap garage garden garlic garment gas gate gather gauge gaze general genius genre gentle genuine gesture ghost giant gift giggle ginger giraffe girl give glad glance glare glass glide globe gloom glory glove glow glue goat goddess gold good goose gorilla gospel gossip govern gown grab grace grain grant grape grass gravity great green grid grief grit grocery group grow grunt guard guess guide guitar gym
habit hair half hammer hamster hand happy harbor hard harvest hat have hawk hazard head health heart heavy hedgehog height hello helmet help hen hero hidden high hill hint hip hire history hobby hockey hold hole holiday hollow home honey hood hope horn horse hospital host hotel hour hover hub huge human humble humor hundred hungry hunt hurdle hurry husband hybrid
ice icon idea identify idle ignore image imitate immense immune impact impose improve impulse inch include income increase index indicate indoor industry infant inflict inform inhale inherit initial inject inner innocent input inquiry insect inside inspire install intact interest into invest invite involve iron island isolate issue item ivory
jacket jaguar jar jazz jealous jeans jelly jewel job join joke journey joy judge juice jump jungle junior junk just
kangaroo keen keep ketchup key kick kid kidney kind kingdom kiss kit kitchen kite kitten kiwi knee knife knock know
lab label labor ladder lady lake lamp language laptop large later latin laugh laundry lava law lawn layer lazy leader leaf learn leave lecture left leg legal legend leisure lemon lend length lens leopard lesson letter level liberty library license life lift light like limb limit link lion liquid list little live lizard load loan lobster local lock logic lonely long loop lottery loud lounge love loyal lucky luggage lumber lunar lunch luxury lyrics
machine mad magic magnet maid mail main major make mammal man manage mandate mango mansion manual maple marble march margin marine market marriage mask mass master match material math matrix matter maximum maze meadow mean measure meat mechanic medal media melody melt member memory mention menu mercy merge merit merry mesh message metal method middle midnight milk million mimic mind minimum minor minute miracle mirror miss mistake mix mixed mixture mobile model modify mom moment monitor monkey monster month moon moral more morning mosquito mother motion motor mountain mouse move movie much muffin mule multiply muscle museum mushroom music must mutual myself mystery myth
naive name napkin narrow nation nature near neck need needle neglect neither nephew nerve nest net network neutral never news next nice night noble noise nominee noodle normal north nose notable note nothing notice novel now nuclear number nurse nut
oak obey object oblige obscure observe obtain obvious occur ocean october odor off offer office often oil okay old olive olympic omit once one onion online only open opera opinion oppose option orange orbit orchard order ordinary organ orient original orphan ostrich other outdoor outer output outside oval oven over own owner oxygen oyster ozone
pact paddle page pair palace palm panda panel panic panther paper parade parent park parrot party pass patch path patient patrol pattern pause pave payment peace peanut pear peasant pelican pen penalty pencil people pepper perfect permit person pet phone photo phrase physical piano picnic picture piece pig pigeon pill pilot pink pioneer pipe pitch pizza place planet plastic plate play please pledge pluck plug plunge poem poet point polar pole police pond pony pool popular portion position possible post potato pottery poverty powder power practice praise predict prefer prepare present pretty prevent price pride primary print priority private prize problem process produce profit program project promote proof property prosper protect proud provide public pudding pull pulp pulse pumpkin punch pupil puppy purchase purity purpose purse push puzzle pyramid
quality quantum quarter question quick quit quiz quote
rabbit raccoon race rack radar radio rail rain raise rally ramp ranch random range rapid rare rate rather raven raw razor ready real reason rebel rebuild recall receive recipe record recycle reduce reflect reform refuse region regret regular reject relax release relief rely remain remember remind remove render renew rent reopen repair repeat replace report require rescue resemble resist resource response result retire retreat return reunion reveal review reward rhythm rib ribbon rice rich ride ridge right rigid ring ripple risk ritual rival river road roast robot robust rocket romance roof rookie room rose rotate rough round route royal rubber rude rug rule run runway rural
sad saddle safe sail salad salmon salon salt salute same sample sand satisfy sauce sausage save say scale scan scatter scene scheme school science scissors scorpion scout scrap screen script scrub sea search season seat second secret section security seed seek segment select sell seminar senior sense sentence series service session settle setup seven shadow shaft shallow share shed shell sheriff shield shift shine ship shiver shock shoe shoot shop short shoulder shove shrimp shrug shuffle shy sibling sick side siege sight sign silent silk silly silver similar simple since sing siren sister situate six size skate sketch ski skill skin skirt skull slab slam sleep slender slice slide slight slim slogan slot slow slush small smart smile smoke smooth snack snake snap sniff snow soap soccer social sock soda soft solar soldier solid solution solve someone song soon sorry sort soul sound soup source south space spare spatial spawn speak special speed spell spend sphere spice spider spike spin spirit split spoil sponsor spoon sport spot spray spread spring spy square squeeze squirrel stable stadium staff stage stairs stamp stand start state stay steak steel stem step stereo stick still sting stock stomach stone stool story stove strategy street strike strong struggle student stuff stumble style subject submit subway success such sudden suffer sugar suggest suit summer sun sunny sunset super supply supreme sure surface surge surprise surround survey suspect sustain swallow swamp swap swarm swear sweet swift swim swing switch sword symbol symptom syrup system
table tackle tag tail talent talk tank tape target task taste tattoo taxi teach team tell ten tenant tennis tent term test text thank that theme then theory there they thing this thought three thrive throw thumb thunder ticket tide tiger tilt timber time tiny tip tired tissue title toast today toddler toe together toilet token tomato tomorrow tone tongue tonight tool tooth top topic topple torch tornado tortoise toss total tourist toward tower town toy track trade traffic tragic train transfer trap trash travel tray treat tree trend trial tribe trick trigger trim trip trophy trouble truck true truly trumpet trust truth try tube tuition tumble tuna tunnel turkey turn turtle twelve twenty twice twin twist two type typical
ugly umbrella unable unaware uncle uncover under undo unfair unfold unhappy uniform unique unit universe unknown unlock until unusual unveil update upgrade uphold upon upper upset urban usage use used useful useless usual utility
vacant vacuum vague valid valley valve van vanish vapor various vast vault vehicle velvet vendor venture venue verb verify version very vessel veteran viable vibrant victory video view village vintage violin virtual virus visa visit visual vital vivid vocal voice void volcano volume vote voyage
wage wagon wait walk wall walnut want warm warrior wash wasp waste water wave way wealth wear weasel weather web wedding weekend weird welcome west wet whale what wheat wheel when where whip whisper wide width wife wild will win window wine wing wink winner winter wire wisdom wise wish witness wolf woman wonder wood wool word work world worry worth wrap wreck wrestle wrist write wrong
yard year yellow you young youth zebra zero zone zoo
`
export const WORDS: string[] = [...new Set(WORD_TEXT.split(/\s+/).filter((w) => /^[a-z]{3,9}$/.test(w)))]

export function passphrase(words: number, sep: string, capitalise: boolean, addNumber: boolean): string {
  const parts = Array.from({ length: words }, () => {
    const w = WORDS[randomInt(WORDS.length)]
    return capitalise ? w[0].toUpperCase() + w.slice(1) : w
  })
  if (addNumber) {
    const i = randomInt(parts.length)
    parts[i] = parts[i] + String(randomInt(100))
  }
  return parts.join(sep)
}

export const passphraseBits = (words: number, addNumber: boolean) => words * Math.log2(WORDS.length) + (addNumber ? Math.log2(100) + Math.log2(words) : 0)

// ---------------------------------------------------------------- strength

const COMMON = `123456 password 123456789 12345678 12345 qwerty 1234567 111111 1234567890 123123 abc123 1234 password1 iloveyou 1q2w3e4r 000000 qwerty123 zaq12wsx dragon sunshine princess letmein 654321 monkey 27653 1qaz2wsx 121212 qwertyuiop football baseball welcome master shadow superman michael ashley bailey passw0rd charlie donald login admin trustno1 starwars hello freedom whatever qazwsx 666666 7777777 batman access mustang jordan jennifer hunter harley ranger buster soccer hockey killer george andrew thomas tigger robert daniel jessica pepper summer flower ginger cheese computer matrix secret love lovely 987654321 159753 696969 aaaaaa 112233 555555 asdfgh asdfghjkl zxcvbnm 1q2w3e 123321 11111111 88888888 changeme default guest test test123 root toor pass pass123 admin123 letmein1 welcome1 password123 iloveyou1 hello123 abcdef abcd1234 qwer1234 q1w2e3r4 money internet samsung apple google orange banana chocolate`.split(/\s+/)
const COMMON_SET = new Set(COMMON)
const COMMON_WORDS = ['password', 'passw', 'qwerty', 'admin', 'welcome', 'dragon', 'monkey', 'letmein', 'love', 'master', 'shadow', 'sunshine', 'princess', 'football', 'baseball', 'secret', 'hello', 'login', 'summer', 'winter', 'spring', 'autumn', 'freedom', 'iloveyou', 'user', 'test', 'guest', 'root', 'pass', 'abc', 'qaz', 'wsx', 'asdf', 'zxcv']
const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm', '1234567890', 'abcdefghijklmnopqrstuvwxyz']
const deleet = (s: string) => s.replace(/0/g, 'o').replace(/[1!|]/g, 'i').replace(/3/g, 'e').replace(/[4@]/g, 'a').replace(/[5$]/g, 's').replace(/7/g, 't')

const DICTIONARY: [string, number][] = [
  ...COMMON_WORDS.map((w): [string, number] => [w, 8]),
  ...WORDS.filter((w) => w.length >= 4 && !COMMON_WORDS.includes(w)).map((w): [string, number] => [w, Math.log2(WORDS.length) + 1]),
].sort((a, b) => b[0].length - a[0].length)

export function poolSize(pw: string): number {
  let n = 0
  if (/[a-z]/.test(pw)) n += 26
  if (/[A-Z]/.test(pw)) n += 26
  if (/[0-9]/.test(pw)) n += 10
  if (/[\x20-\x2f\x3a-\x40\x5b-\x60\x7b-\x7e]/.test(pw)) n += 33
  if (/[^\x20-\x7e]/.test(pw)) n += 100
  return n
}

export type Strength = { bits: number; label: string; warnings: string[]; classes: string[]; seconds: number }

/** A cautious estimate: each recognised pattern (common password, word, sequence, repeat, year) counts as a few guesses rather than full random characters. */
export function estimateStrength(pw: string, guessesPerSecond = 1e10): Strength {
  const chars = [...pw]
  const len = chars.length
  const pool = poolSize(pw)
  const perChar = Math.log2(Math.max(pool, 2))
  const warnings: string[] = []
  const lower = pw.toLowerCase()
  let bits: number
  // A passphrase of three or more plain words (separated by spaces, hyphens or dots) is scored word by word.
  // A word from the passphrase list costs log2 of the list size, which is what the generator above uses.
  const parts = pw.split(/[\s\-._,]+/).filter(Boolean)
  const wordSet = new Set(WORDS)
  const isPassphrase = parts.length >= 3 && parts.every((w) => /^[A-Za-z]{3,}$/.test(w)) && !COMMON_SET.has(lower)
  if (COMMON_SET.has(lower) || COMMON_SET.has(deleet(lower))) {
    const rank = Math.max(COMMON.indexOf(lower), COMMON.indexOf(deleet(lower)))
    bits = Math.log2(rank + 2) + (lower !== pw ? 1 : 0)
    warnings.push('This is one of the most common passwords. It is among the first anything tries.')
  } else if (isPassphrase) {
    const separators = len - parts.join('').length
    const wordBits = (w: string) => {
      const l = w.toLowerCase()
      if (COMMON_WORDS.includes(l)) {
        warnings.push(`"${w}" is a very common word. Use less common words, or add a word that is not in everyday use.`)
        return 8
      }
      return wordSet.has(l) ? Math.log2(WORDS.length) : w.length * Math.log2(26)
    }
    bits = parts.reduce((sum, w) => sum + wordBits(w), 0) + separators * 2
  } else {
    const covered = new Array<boolean>(len).fill(false)
    let patternBits = 0
    const mark = (start: number, end: number, b: number, why: string) => {
      for (let i = start; i < end; i++) if (covered[i]) return
      for (let i = start; i < end; i++) covered[i] = true
      patternBits += b
      if (!warnings.includes(why)) warnings.push(why)
    }
    const low = [...deleet(lower)]
    const lowStr = low.join('')
    // dictionary words: the common ones cost about 8 bits, any word from the passphrase list about 12
    for (const [w, b] of DICTIONARY) {
      let at = lowStr.indexOf(w)
      while (at >= 0) {
        mark(at, at + w.length, b, `Contains a dictionary word or common pattern ("${chars.slice(at, at + w.length).join('')}").`)
        at = lowStr.indexOf(w, at + 1)
      }
    }
    for (const m of pw.matchAll(/(19|20)\d\d/g)) mark(m.index!, m.index! + 4, 7, 'Contains a year, which is easy to guess.')
    // runs of the same character, and sequences such as abc, 321 or qwerty
    let i = 0
    while (i < len) {
      let j = i + 1
      while (j < len && low[j] === low[i]) j++
      if (j - i >= 3) {
        mark(i, j, perChar + Math.log2(j - i), 'Repeats the same character several times.')
        i = j
        continue
      }
      j = i + 1
      const seqIn = (s: string, dir: number) => {
        let k = i + 1
        while (k < len) {
          const a = s.indexOf(low[k - 1])
          const b = s.indexOf(low[k])
          if (a < 0 || b < 0 || b - a !== dir) break
          k++
        }
        return k
      }
      let best = i + 1
      for (const s of ROWS) for (const dir of [1, -1]) best = Math.max(best, seqIn(s, dir))
      if (best - i >= 3) {
        mark(i, best, 4 + Math.log2(best - i), 'Contains a sequence such as abc, 123 or a keyboard row.')
        i = best
        continue
      }
      i++
    }
    const free = covered.filter((c) => !c).length
    bits = Math.min(len * perChar, patternBits + free * perChar)
  }
  if (len < 12) warnings.push(`It is ${len} characters long. Twelve or more is a sensible minimum, sixteen or more is better.`)
  const classes = [/[a-z]/.test(pw) && 'lower case', /[A-Z]/.test(pw) && 'capitals', /\d/.test(pw) && 'digits', /[^a-zA-Z0-9]/.test(pw) && 'symbols'].filter((x): x is string => !!x)
  const label = bits < 28 ? 'Very weak' : bits < 36 ? 'Weak' : bits < 60 ? 'Fair' : bits < 80 ? 'Strong' : 'Very strong'
  return { bits, label, warnings, classes, seconds: 2 ** bits / 2 / guessesPerSecond }
}

export function crackTime(seconds: number): string {
  if (seconds < 1) return 'instantly'
  const units: [number, string][] = [[3.15576e9, 'century'], [31557600, 'year'], [2629800, 'month'], [86400, 'day'], [3600, 'hour'], [60, 'minute'], [1, 'second']]
  if (seconds >= 3.15576e9 * 1e6) return 'longer than the age of the universe'
  const [size, name] = units.find(([s]) => seconds >= s)!
  const n = Math.floor(seconds / size)
  const plural = name === 'century' ? 'centuries' : `${name}s`
  return `about ${n.toLocaleString('en-US')} ${n === 1 ? name : plural}`
}

// ---------------------------------------------------------------- MD5 (RFC 1321)

const MD5_S = [7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21]
const MD5_K = Array.from({ length: 64 }, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32) >>> 0)

export function md5(data: Uint8Array): string {
  const len = data.length
  const padded = new Uint8Array((((len + 8) >> 6) + 1) << 6)
  padded.set(data)
  padded[len] = 0x80
  const view = new DataView(padded.buffer)
  view.setUint32(padded.length - 8, (len * 8) >>> 0, true)
  view.setUint32(padded.length - 4, Math.floor(len / 0x20000000), true)
  let a0 = 0x67452301
  let b0 = 0xefcdab89
  let c0 = 0x98badcfe
  let d0 = 0x10325476
  const M = new Uint32Array(16)
  for (let off = 0; off < padded.length; off += 64) {
    for (let i = 0; i < 16; i++) M[i] = view.getUint32(off + i * 4, true)
    let A = a0
    let B = b0
    let C = c0
    let D = d0
    for (let i = 0; i < 64; i++) {
      let F: number
      let g: number
      if (i < 16) {
        F = (B & C) | (~B & D)
        g = i
      } else if (i < 32) {
        F = (D & B) | (~D & C)
        g = (5 * i + 1) & 15
      } else if (i < 48) {
        F = B ^ C ^ D
        g = (3 * i + 5) & 15
      } else {
        F = C ^ (B | ~D)
        g = (7 * i) & 15
      }
      F = (F + A + MD5_K[i] + M[g]) >>> 0
      A = D
      D = C
      C = B
      B = (B + ((F << MD5_S[i]) | (F >>> (32 - MD5_S[i])))) >>> 0
    }
    a0 = (a0 + A) >>> 0
    b0 = (b0 + B) >>> 0
    c0 = (c0 + C) >>> 0
    d0 = (d0 + D) >>> 0
  }
  const out = new DataView(new ArrayBuffer(16))
  ;[a0, b0, c0, d0].forEach((v, i) => out.setUint32(i * 4, v, true))
  return toHex(new Uint8Array(out.buffer))
}

export type HashAlg = 'MD5' | 'SHA-1' | 'SHA-256' | 'SHA-384' | 'SHA-512'

/** Copies into a fresh buffer so Web Crypto accepts it whatever realm the bytes came from. */
const buf = (b: Uint8Array) => {
  const c = new Uint8Array(b.length)
  c.set(b)
  return c.buffer
}

export async function hashBytes(alg: HashAlg, data: Uint8Array): Promise<string> {
  if (alg === 'MD5') return md5(data)
  return toHex(new Uint8Array(await crypto.subtle.digest(alg, buf(data))))
}

// ---------------------------------------------------------------- encryption (AES-GCM 256, PBKDF2-SHA256)

export const KDF_ITERATIONS = 250_000
const VERSION = 1
const SALT = 16
const IV = 12
const FILE_MAGIC = enc.encode('PXE1') // marks an encrypted file from this tool

async function deriveKey(password: string, salt: Uint8Array, iterations = KDF_ITERATIONS) {
  if (!password) throw new KitError('Type a password.')
  const base = await crypto.subtle.importKey('raw', buf(enc.encode(password)), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: buf(salt), iterations }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'])
}

/** Layout: version (1 byte) | salt (16) | iv (12) | AES-GCM ciphertext with its 16-byte tag. */
export async function sealBytes(plain: Uint8Array, password: string, iterations = KDF_ITERATIONS): Promise<Uint8Array> {
  const salt = crypto.getRandomValues(new Uint8Array(SALT))
  const iv = crypto.getRandomValues(new Uint8Array(IV))
  const key = await deriveKey(password, salt, iterations)
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: buf(iv) }, key, buf(plain)))
  const out = new Uint8Array(1 + SALT + IV + ct.length)
  out[0] = VERSION
  out.set(salt, 1)
  out.set(iv, 1 + SALT)
  out.set(ct, 1 + SALT + IV)
  return out
}

export async function openBytes(sealed: Uint8Array, password: string, iterations = KDF_ITERATIONS): Promise<Uint8Array> {
  if (sealed.length < 1 + SALT + IV + 16) throw new KitError('That is too short to be something this tool encrypted. Check it was copied in full.')
  if (sealed[0] !== VERSION) throw new KitError(`That was made by an unknown version (${sealed[0]}) of this format, or it is not from this tool.`)
  const key = await deriveKey(password, sealed.subarray(1, 1 + SALT), iterations)
  try {
    return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf(sealed.subarray(1 + SALT, 1 + SALT + IV)) }, key, buf(sealed.subarray(1 + SALT + IV))))
  } catch {
    throw new KitError('Wrong password, or the data was changed or cut short. AES-GCM refuses to decrypt anything that does not match exactly.')
  }
}

export function bytesToBase64(b: Uint8Array): string {
  let s = ''
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000))
  return btoa(s)
}

export function base64ToBytes(s: string): Uint8Array {
  const clean = s.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/')
  if (!clean || /[^A-Za-z0-9+/=]/.test(clean)) throw new KitError('That is not the Base64 text this tool produces. Paste the whole encrypted block.')
  const bare = clean.replace(/=+$/, '')
  let bin: string
  try {
    bin = atob(bare + '='.repeat((4 - (bare.length % 4)) % 4))
  } catch {
    throw new KitError('That Base64 is damaged or incomplete.')
  }
  return Uint8Array.from(bin, (c) => c.charCodeAt(0))
}

export const encryptText = async (text: string, pw: string, it?: number) => bytesToBase64(await sealBytes(enc.encode(text), pw, it))
export async function decryptText(b64: string, pw: string, it?: number) {
  const plain = await openBytes(base64ToBytes(b64), pw, it)
  return new TextDecoder().decode(plain)
}

/** File payload, before sealing: name length (2 bytes, big-endian) | UTF-8 name | file bytes. The name travels inside the encryption. */
export async function encryptFileBytes(name: string, data: Uint8Array, pw: string, it?: number): Promise<Uint8Array> {
  const nameBytes = enc.encode(name).subarray(0, 65535)
  const plain = new Uint8Array(2 + nameBytes.length + data.length)
  plain[0] = nameBytes.length >> 8
  plain[1] = nameBytes.length & 255
  plain.set(nameBytes, 2)
  plain.set(data, 2 + nameBytes.length)
  const sealed = await sealBytes(plain, pw, it)
  const out = new Uint8Array(FILE_MAGIC.length + sealed.length)
  out.set(FILE_MAGIC)
  out.set(sealed, FILE_MAGIC.length)
  return out
}

export async function decryptFileBytes(file: Uint8Array, pw: string, it?: number): Promise<{ name: string; data: Uint8Array }> {
  if (file.length < 4 || FILE_MAGIC.some((b, i) => file[i] !== b)) throw new KitError('That file was not encrypted with Encrypt File on this site (its first bytes do not match).')
  const plain = await openBytes(file.subarray(FILE_MAGIC.length), pw, it)
  const n = (plain[0] << 8) | plain[1]
  return { name: new TextDecoder().decode(plain.subarray(2, 2 + n)) || 'decrypted-file', data: plain.subarray(2 + n) }
}

// ---------------------------------------------------------------- EXIF

type TagValue = string | number | number[]
export type Exif = { ifd0: Map<number, TagValue>; exif: Map<number, TagValue>; gps: Map<number, TagValue> }

const TYPE_SIZE: Record<number, number> = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 6: 1, 7: 1, 8: 2, 9: 4, 10: 8, 11: 4, 12: 8 }

/** Reads the TIFF structure EXIF is stored in. `tiff` starts at the "II" or "MM" byte order mark. */
export function parseTiff(tiff: Uint8Array): Exif | null {
  if (tiff.length < 8) return null
  const v = new DataView(tiff.buffer, tiff.byteOffset, tiff.byteLength)
  const le = tiff[0] === 0x49 && tiff[1] === 0x49
  if (!le && !(tiff[0] === 0x4d && tiff[1] === 0x4d)) return null
  if (v.getUint16(2, le) !== 42) return null
  const u16 = (o: number) => v.getUint16(o, le)
  const u32 = (o: number) => v.getUint32(o, le)
  const readIfd = (off: number): Map<number, TagValue> => {
    const out = new Map<number, TagValue>()
    if (off <= 0 || off + 2 > tiff.length) return out
    const n = Math.min(u16(off), 512)
    for (let i = 0; i < n; i++) {
      const e = off + 2 + i * 12
      if (e + 12 > tiff.length) break
      const tag = u16(e)
      const type = u16(e + 2)
      const count = u32(e + 4)
      const size = (TYPE_SIZE[type] || 1) * count
      if (size > tiff.length) continue
      const at = size <= 4 ? e + 8 : u32(e + 8)
      if (at + size > tiff.length) continue
      try {
        if (type === 2) out.set(tag, new TextDecoder().decode(tiff.subarray(at, at + count)).replace(/\0+$/, '').trim())
        else if (type === 5 || type === 10) {
          const vals: number[] = []
          for (let k = 0; k < Math.min(count, 16); k++) {
            const num = type === 5 ? u32(at + k * 8) : v.getInt32(at + k * 8, le)
            const den = type === 5 ? u32(at + k * 8 + 4) : v.getInt32(at + k * 8 + 4, le)
            vals.push(den ? num / den : 0)
          }
          out.set(tag, vals.length === 1 ? vals[0] : vals)
        } else if (type === 3 || type === 8) out.set(tag, count === 1 ? u16(at) : Array.from({ length: Math.min(count, 16) }, (_, k) => u16(at + k * 2)))
        else if (type === 4 || type === 9) out.set(tag, count === 1 ? u32(at) : Array.from({ length: Math.min(count, 16) }, (_, k) => u32(at + k * 4)))
        else if (type === 1 || type === 7) out.set(tag, Array.from(tiff.subarray(at, at + Math.min(count, 64))))
      } catch {
        /* a broken entry is skipped, the rest still reads */
      }
    }
    return out
  }
  const ifd0 = readIfd(u32(4))
  const exifOff = ifd0.get(0x8769)
  const gpsOff = ifd0.get(0x8825)
  return { ifd0, exif: typeof exifOff === 'number' ? readIfd(exifOff) : new Map(), gps: typeof gpsOff === 'number' ? readIfd(gpsOff) : new Map() }
}

const ascii = (b: Uint8Array, at: number, n: number) => String.fromCharCode(...b.subarray(at, at + n))
export type ImageKind = 'jpeg' | 'png' | 'webp' | 'unknown'
export const imageKind = (b: Uint8Array): ImageKind =>
  b[0] === 0xff && b[1] === 0xd8 ? 'jpeg' : b[0] === 0x89 && ascii(b, 1, 3) === 'PNG' ? 'png' : ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 4) === 'WEBP' ? 'webp' : 'unknown'

/** Finds the raw EXIF (TIFF) block in a JPEG, PNG or WebP file, plus any other text metadata worth naming. */
export function findExif(b: Uint8Array): { tiff: Uint8Array | null; other: string[] } {
  const other: string[] = []
  const kind = imageKind(b)
  if (kind === 'jpeg') {
    let o = 2
    let tiff: Uint8Array | null = null
    while (o + 4 <= b.length && b[o] === 0xff) {
      const m = b[o + 1]
      if (m === 0xff) {
        o++
        continue
      }
      if (m === 0xda || m === 0xd9) break
      if (m === 0xd8 || (m >= 0xd0 && m <= 0xd7) || m === 0x01) {
        o += 2
        continue
      }
      const len = (b[o + 2] << 8) | b[o + 3]
      if (m === 0xe1 && ascii(b, o + 4, 6) === 'Exif\0\0' && !tiff) tiff = b.subarray(o + 10, o + 2 + len)
      else if (m === 0xe1 && ascii(b, o + 4, 4) === 'http') other.push('XMP metadata')
      else if (m === 0xed) other.push('IPTC / Photoshop metadata')
      else if (m === 0xfe) other.push('JPEG comment')
      o += 2 + len
    }
    return { tiff, other }
  }
  if (kind === 'png') {
    let o = 8
    let tiff: Uint8Array | null = null
    while (o + 12 <= b.length) {
      const len = ((b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]) >>> 0
      const type = ascii(b, o + 4, 4)
      if (type === 'eXIf') tiff = b.subarray(o + 8, o + 8 + len)
      else if (type === 'tEXt' || type === 'iTXt' || type === 'zTXt') {
        const z = b.indexOf(0, o + 8)
        other.push(`${type} text "${ascii(b, o + 8, Math.max(0, Math.min(z, o + 8 + 79) - o - 8))}"`)
      } else if (type === 'tIME') other.push('tIME last-modified time')
      if (type === 'IEND') break
      o += 12 + len
    }
    return { tiff, other }
  }
  if (kind === 'webp') {
    let o = 12
    let tiff: Uint8Array | null = null
    while (o + 8 <= b.length) {
      const type = ascii(b, o, 4)
      const len = (b[o + 4] | (b[o + 5] << 8) | (b[o + 6] << 16) | (b[o + 7] << 24)) >>> 0
      if (type === 'EXIF') {
        tiff = b.subarray(o + 8, o + 8 + len)
        if (ascii(tiff, 0, 6) === 'Exif\0\0') tiff = tiff.subarray(6)
      } else if (type === 'XMP ') other.push('XMP metadata')
      o += 8 + len + (len & 1)
    }
    return { tiff, other }
  }
  return { tiff: null, other }
}

const ORIENTATION: Record<number, string> = {
  1: 'Normal', 2: 'Mirrored left to right', 3: 'Upside down (rotated 180°)', 4: 'Mirrored top to bottom', 5: 'Mirrored and rotated 90° clockwise', 6: 'Rotated 90° clockwise', 7: 'Mirrored and rotated 90° anticlockwise', 8: 'Rotated 90° anticlockwise',
}

const gpsDecimal = (dms: TagValue | undefined, ref: TagValue | undefined) => {
  if (!Array.isArray(dms) || dms.length < 3) return null
  const d = dms[0] + dms[1] / 60 + dms[2] / 3600
  return typeof ref === 'string' && /[SW]/i.test(ref) ? -d : d
}

/** Turns parsed EXIF into readable rows; `gps` is the decimal position when the photo has one. */
export function describeExif(x: Exif): { rows: KitRow[]; gps: { lat: number; lon: number } | null } {
  const rows: KitRow[] = []
  const s = (m: Map<number, TagValue>, t: number) => {
    const val = m.get(t)
    return typeof val === 'string' ? val : typeof val === 'number' ? String(val) : ''
  }
  const add = (k: string, v: string | undefined | false) => {
    if (v) rows.push([k, v])
  }
  add('Camera make', s(x.ifd0, 0x010f))
  add('Camera model', s(x.ifd0, 0x0110))
  add('Lens', [s(x.exif, 0xa433), s(x.exif, 0xa434)].filter(Boolean).join(' '))
  add('Date taken', s(x.exif, 0x9003) || s(x.ifd0, 0x0132))
  const exp = x.exif.get(0x829a)
  if (typeof exp === 'number' && exp > 0) add('Exposure time', exp >= 1 ? `${+exp.toFixed(1)} s` : `1/${Math.round(1 / exp)} s`)
  const f = x.exif.get(0x829d)
  if (typeof f === 'number' && f > 0) add('Aperture', `f/${+f.toFixed(1)}`)
  const iso = x.exif.get(0x8827)
  add('ISO', typeof iso === 'number' ? String(iso) : Array.isArray(iso) ? String(iso[0]) : '')
  const fl = x.exif.get(0x920a)
  const fl35 = x.exif.get(0xa405)
  if (typeof fl === 'number' && fl > 0) add('Focal length', `${+fl.toFixed(1)} mm${typeof fl35 === 'number' && fl35 ? ` (${fl35} mm in 35 mm terms)` : ''}`)
  const flash = x.exif.get(0x9209)
  if (typeof flash === 'number') add('Flash', flash & 1 ? 'Fired' : 'Did not fire')
  const o = x.ifd0.get(0x0112)
  if (typeof o === 'number') add('Orientation', ORIENTATION[o] || String(o))
  const w = x.exif.get(0xa002)
  const h = x.exif.get(0xa003)
  if (typeof w === 'number' && typeof h === 'number') add('Image size', `${w} × ${h} px`)
  add('Software', s(x.ifd0, 0x0131))
  add('Artist', s(x.ifd0, 0x013b))
  add('Copyright', s(x.ifd0, 0x8298))
  add('Camera serial number', s(x.exif, 0xa431))
  const lat = gpsDecimal(x.gps.get(2), x.gps.get(1))
  const lon = gpsDecimal(x.gps.get(4), x.gps.get(3))
  let gps: { lat: number; lon: number } | null = null
  if (lat !== null && lon !== null && !(lat === 0 && lon === 0)) {
    gps = { lat, lon }
    add('GPS latitude', lat.toFixed(6))
    add('GPS longitude', lon.toFixed(6))
    const alt = x.gps.get(6)
    if (typeof alt === 'number') add('GPS altitude', `${Math.round(alt * (x.gps.get(5) === 1 || (Array.isArray(x.gps.get(5)) && (x.gps.get(5) as number[])[0] === 1) ? -1 : 1))} m`)
    add('GPS position', `${lat.toFixed(6)}, ${lon.toFixed(6)}`)
  }
  return { rows, gps }
}

// ---------------------------------------------------------------- metadata removal (lossless)

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})
export function crc32(b: Uint8Array): number {
  let c = 0xffffffff
  for (let i = 0; i < b.length; i++) c = CRC_TABLE[(c ^ b[i]) & 255] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

/** A TIFF block holding nothing but an Orientation tag, so a phone photo still displays the right way up. */
export function orientationOnlyTiff(orientation: number): Uint8Array {
  return Uint8Array.from([0x49, 0x49, 42, 0, 8, 0, 0, 0, 1, 0, 0x12, 0x01, 3, 0, 1, 0, 0, 0, orientation, 0, 0, 0, 0, 0, 0, 0])
}

const concat = (parts: Uint8Array[]) => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0))
  let o = 0
  for (const p of parts) {
    out.set(p, o)
    o += p.length
  }
  return out
}

const APP_NAMES: Record<number, string> = { 0xe1: 'EXIF / XMP (APP1)', 0xe2: 'APP2 extras', 0xec: 'Ducky (APP12)', 0xed: 'IPTC / Photoshop (APP13)', 0xee: 'Adobe (APP14)' }

export type StripResult = { bytes: Uint8Array; removed: string[] }

export function stripJpeg(b: Uint8Array, keepIcc: boolean, keepOrientation: boolean): StripResult {
  const removed: string[] = []
  const keep: Uint8Array[] = [b.subarray(0, 2)]
  const orientation = (() => {
    const t = findExif(b).tiff
    const o = t ? parseTiff(t)?.ifd0.get(0x0112) : undefined
    return typeof o === 'number' ? o : 1
  })()
  let o = 2
  while (o + 4 <= b.length) {
    if (b[o] !== 0xff) throw new KitError('This JPEG is damaged: its header does not follow the JPEG layout.')
    const m = b[o + 1]
    if (m === 0xff) {
      o++
      continue
    }
    if (m === 0xda) {
      // image data: copy up to and including the end-of-image marker, drop anything after it
      let end = b.length
      for (let k = o + 2; k + 1 < b.length; k++) {
        if (b[k] === 0xff && b[k + 1] === 0xd9) {
          end = k + 2
          break
        }
      }
      keep.push(b.subarray(o, end))
      if (end < b.length) removed.push(`${(b.length - end).toLocaleString('en-US')} bytes after the image (such as an HDR gain map, depth map or preview)`)
      break
    }
    const len = (b[o + 2] << 8) | b[o + 3]
    const seg = b.subarray(o, o + 2 + len)
    const isIcc = m === 0xe2 && ascii(b, o + 4, 11) === 'ICC_PROFILE'
    if ((m >= 0xe1 && m <= 0xef && !(isIcc && keepIcc) && m !== 0xee) || m === 0xfe) {
      const what = m === 0xfe ? 'Comment' : m === 0xe1 && ascii(b, o + 4, 4) === 'Exif' ? 'EXIF (camera, date, GPS)' : m === 0xe1 ? 'XMP' : isIcc ? 'ICC colour profile' : m === 0xe2 && ascii(b, o + 4, 3) === 'MPF' ? 'Multi-picture index (MPF)' : APP_NAMES[m] || `APP${m - 0xe0}`
      if (!removed.includes(what)) removed.push(what)
    } else {
      keep.push(seg)
    }
    o += 2 + len
  }
  if (keepOrientation && orientation !== 1) {
    const tiff = orientationOnlyTiff(orientation)
    const body = concat([enc.encode('Exif\0\0'), tiff])
    const app1 = concat([Uint8Array.from([0xff, 0xe1, (body.length + 2) >> 8, (body.length + 2) & 255]), body])
    // straight after SOI, or after the JFIF APP0 segment when there is one
    keep.splice(keep[1]?.[1] === 0xe0 ? 2 : 1, 0, app1)
  }
  return { bytes: concat(keep), removed }
}

const PNG_KEEP = new Set(['IHDR', 'PLTE', 'IDAT', 'IEND', 'tRNS', 'gAMA', 'cHRM', 'sRGB', 'sBIT', 'pHYs', 'bKGD', 'hIST', 'sPLT', 'acTL', 'fcTL', 'fdAT', 'cICP', 'mDCV', 'cLLI', 'mDCv', 'cLLi'])

export function stripPng(b: Uint8Array, keepIcc: boolean, keepOrientation: boolean): StripResult {
  const removed: string[] = []
  const keep: Uint8Array[] = [b.subarray(0, 8)]
  const t = findExif(b).tiff
  const or = t ? parseTiff(t)?.ifd0.get(0x0112) : undefined
  let o = 8
  while (o + 12 <= b.length) {
    const len = ((b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]) >>> 0
    const type = ascii(b, o + 4, 4)
    const chunk = b.subarray(o, o + 12 + len)
    if (PNG_KEEP.has(type) || (type === 'iCCP' && keepIcc)) {
      keep.push(chunk)
      if (type === 'IHDR' && keepOrientation && typeof or === 'number' && or !== 1) {
        const data = orientationOnlyTiff(or)
        const typed = concat([enc.encode('eXIf'), data])
        const head = new Uint8Array(4)
        new DataView(head.buffer).setUint32(0, data.length)
        const tail = new Uint8Array(4)
        new DataView(tail.buffer).setUint32(0, crc32(typed))
        keep.push(concat([head, typed, tail]))
      }
    } else {
      const what = type === 'eXIf' ? 'EXIF (camera, date, GPS)' : type === 'iCCP' ? 'ICC colour profile' : type === 'tIME' ? 'Last-modified time' : /^[tiz]TXt$|^tEXt$/.test(type) ? 'Text fields (author, software, comments)' : `${type} chunk`
      if (!removed.includes(what)) removed.push(what)
    }
    if (type === 'IEND') break
    o += 12 + len
  }
  return { bytes: concat(keep), removed }
}

export function stripWebp(b: Uint8Array, keepIcc: boolean, keepOrientation: boolean): StripResult {
  const removed: string[] = []
  const chunks: Uint8Array[] = []
  const t = findExif(b).tiff
  const or = t ? parseTiff(t)?.ifd0.get(0x0112) : undefined
  let o = 12
  let vp8x: Uint8Array | null = null
  while (o + 8 <= b.length) {
    const type = ascii(b, o, 4)
    const len = (b[o + 4] | (b[o + 5] << 8) | (b[o + 6] << 16) | (b[o + 7] << 24)) >>> 0
    const chunk = b.slice(o, o + 8 + len + (len & 1))
    if (type === 'EXIF' || type === 'XMP ' || (type === 'ICCP' && !keepIcc)) removed.push(type === 'EXIF' ? 'EXIF (camera, date, GPS)' : type === 'XMP ' ? 'XMP' : 'ICC colour profile')
    else {
      if (type === 'VP8X') vp8x = chunk
      chunks.push(chunk)
    }
    o += 8 + len + (len & 1)
  }
  let exifFlag = false
  if (keepOrientation && typeof or === 'number' && or !== 1 && vp8x) {
    const data = orientationOnlyTiff(or)
    const head = concat([enc.encode('EXIF'), Uint8Array.from([data.length, 0, 0, 0])])
    chunks.push(concat([head, data]))
    exifFlag = true
  }
  if (vp8x) {
    // flags: 0x20 ICC, 0x08 EXIF, 0x04 XMP
    let flags = vp8x[8] & ~0x0c
    if (!keepIcc) flags &= ~0x20
    if (exifFlag) flags |= 0x08
    vp8x[8] = flags
  }
  const body = concat([enc.encode('WEBP'), ...chunks])
  const head = concat([enc.encode('RIFF'), Uint8Array.from([body.length & 255, (body.length >> 8) & 255, (body.length >> 16) & 255, (body.length >>> 24) & 255])])
  return { bytes: concat([head, body]), removed }
}

// ---------------------------------------------------------------- redaction

const RE = {
  url: /\b(?:https?:\/\/|www\.)[^\s<>"']*[^\s<>"'.,;:!?)\]]/gi,
  email: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
  card: /(?<![\d-])(?:\d[ -]?){12,18}\d(?![\d-])/g,
  ipv4: /\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b/g,
  ipv6: /(?<![\w:])(?:(?:[0-9a-f]{1,4}:){7}[0-9a-f]{1,4}|(?:[0-9a-f]{1,4}:){1,6}:(?:[0-9a-f]{1,4}(?::[0-9a-f]{1,4})*)?|::(?:[0-9a-f]{1,4}(?::[0-9a-f]{1,4})*))(?![\w:])/gi,
  phone: /(?<![\w+])(?:\+\d{1,3}[\s.-]?)?(?:\(\d{1,5}\)[\s.-]?)?\d{2,5}(?:[\s.-]?\d{2,5}){0,4}(?!\w)/g,
}

export type RedactOptions = { emails: boolean; phones: boolean; cards: boolean; ips: boolean; urls: boolean; style: 'label' | 'redacted' | 'block' }

export function redact(text: string, o: RedactOptions): { text: string; counts: Record<string, number> } {
  const counts: Record<string, number> = { email: 0, phone: 0, card: 0, ip: 0, url: 0 }
  const repl = (kind: string) => (m: string) => {
    counts[kind]++
    return o.style === 'block' ? '█'.repeat([...m].length) : o.style === 'redacted' ? '[REDACTED]' : `[${kind.toUpperCase()}]`
  }
  let s = text
  if (o.urls) s = s.replace(RE.url, repl('url'))
  if (o.emails) s = s.replace(RE.email, repl('email'))
  if (o.cards) s = s.replace(RE.card, repl('card'))
  if (o.ips) s = s.replace(RE.ipv4, repl('ip')).replace(RE.ipv6, repl('ip'))
  if (o.phones)
    s = s.replace(RE.phone, (m) => {
      const digits = m.replace(/\D/g, '').length
      const looksDate = /^\d{4}[-./]\d{1,2}[-./]\d{1,2}$|^\d{1,2}[-./]\d{1,2}[-./]\d{2,4}$/.test(m)
      const formatted = /[+(]/.test(m) || /\d[\s.-]\d/.test(m)
      // US Social Security numbers (123-45-6789) share the 3-2-4 phone shape; they are not phone numbers.
      const looksSsn = /^\d{3}-\d{2}-\d{4}$/.test(m)
      // A long unbroken run (account, order or ID numbers) is not a phone number.
      const looksLongId = !/[+(\s.-]/.test(m) && digits > 10
      if (digits < 7 || digits > 15 || looksDate || looksSsn || looksLongId || (!formatted && digits < 10)) return m
      return repl('phone')(m)
    })
  return { text: s, counts }
}

// ---------------------------------------------------------------- TOTP (RFC 6238)

export function base32Decode(input: string): Uint8Array {
  const s = input.replace(/[\s-]/g, '').replace(/=+$/, '').toUpperCase()
  if (!s) throw new KitError('Paste the secret key (letters A to Z and digits 2 to 7).')
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
  let bits = 0
  let value = 0
  const out: number[] = []
  for (const c of s) {
    const i = alphabet.indexOf(c)
    if (i < 0) throw new KitError(`"${c}" cannot appear in a Base32 secret. Only A to Z and 2 to 7 are used (no 0, 1, 8 or 9).`)
    value = (value << 5) | i
    bits += 5
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 255)
      bits -= 8
    }
  }
  return Uint8Array.from(out)
}

/** RFC 4226 dynamic truncation of an HMAC into a short numeric code. */
export function truncate(hmac: Uint8Array, digits: number): string {
  const o = hmac[hmac.length - 1] & 15
  const n = (((hmac[o] & 0x7f) << 24) | (hmac[o + 1] << 16) | (hmac[o + 2] << 8) | hmac[o + 3]) >>> 0
  return String(n % 10 ** digits).padStart(digits, '0')
}

export async function hotp(key: Uint8Array, counter: number, digits = 6, hash = 'SHA-1'): Promise<string> {
  const msg = new Uint8Array(8)
  const view = new DataView(msg.buffer)
  view.setUint32(0, Math.floor(counter / 2 ** 32))
  view.setUint32(4, counter >>> 0)
  const k = await crypto.subtle.importKey('raw', buf(key), { name: 'HMAC', hash }, false, ['sign'])
  return truncate(new Uint8Array(await crypto.subtle.sign('HMAC', k, buf(msg))), digits)
}

/** Reads an otpauth:// link, or a bare secret with the options given. */
export function readOtpInput(raw: string, digits: number, period: number, alg: string) {
  const s = raw.trim()
  if (/^otpauth:\/\//i.test(s)) {
    let u: URL
    try {
      u = new URL(s)
    } catch {
      throw new KitError('That otpauth link is damaged.')
    }
    if (u.host.toLowerCase() === 'hotp') throw new KitError('That is a counter-based (HOTP) code, not a time-based one.')
    const p = u.searchParams
    return {
      secret: p.get('secret') || '',
      digits: Number(p.get('digits')) || digits,
      period: Number(p.get('period')) || period,
      alg: (p.get('algorithm') || alg).toUpperCase().replace(/^SHA(\d)/, 'SHA-$1'),
      label: decodeURIComponent(u.pathname.replace(/^\/+/, '')),
    }
  }
  return { secret: s, digits, period, alg, label: '' }
}

// ---------------------------------------------------------------- specs

const fileBytes = async (f: File) => new Uint8Array(await f.arrayBuffer())
const MAX_FILE = 1024 * 1024 * 1024
const tooBig = (f: File) => {
  if (f.size > MAX_FILE) throw new KitError(`${f.name} is larger than 1 GB. A browser tab cannot reliably hold a file that big in memory.`)
}
const human = (n: number) => (n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(1)} KB` : n < 1073741824 ? `${(n / 1048576).toFixed(1)} MB` : `${(n / 1073741824).toFixed(2)} GB`)
const ALGS: HashAlg[] = ['MD5', 'SHA-1', 'SHA-256', 'SHA-384', 'SHA-512']
const IMAGE_ACCEPT = '.jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp'

const PRESETS: Record<string, string> = {
  alnum: LOWER + UPPER + DIGITS,
  letters: LOWER + UPPER,
  lower: LOWER + DIGITS,
  digits: DIGITS,
  hex: '0123456789abcdef',
  base64url: LOWER + UPPER + DIGITS + '-_',
}

export const SPECS: KitSpec[] = [
  {
    slug: 'password-generator',
    input: { kind: 'none' },
    action: 'Generate passwords',
    fields: [
      { key: 'length', label: 'Length', type: 'range', default: 20, min: 4, max: 128, step: 1, suffix: ' characters' },
      { key: 'lower', label: 'Lower case (a-z)', type: 'checkbox', default: true },
      { key: 'upper', label: 'Capitals (A-Z)', type: 'checkbox', default: true },
      { key: 'digits', label: 'Digits (0-9)', type: 'checkbox', default: true },
      { key: 'symbols', label: 'Symbols (!@#$…)', type: 'checkbox', default: true },
      { key: 'nolook', label: 'Leave out look-alikes (I l 1 O 0 o |)', type: 'checkbox', default: false },
      { key: 'count', label: 'How many', type: 'number', default: 5, min: 1, max: 50 },
    ],
    run: ({ opts }) => {
      const classes = passwordClasses({ lower: bool(opts, 'lower'), upper: bool(opts, 'upper'), digits: bool(opts, 'digits'), symbols: bool(opts, 'symbols'), noLookalike: bool(opts, 'nolook') })
      const length = Math.min(128, Math.max(4, Math.round(num(opts, 'length')) || 20))
      const count = Math.min(50, Math.max(1, Math.round(num(opts, 'count')) || 1))
      const pool = new Set(classes.join('')).size
      const list = Array.from({ length: count }, () => generatePassword(length, classes))
      const bits = entropyBits(length, pool)
      return {
        type: 'rows',
        headline: `About ${Math.round(bits)} bits of entropy each`,
        rows: list.map((p, i): KitRow => [`Password ${i + 1}`, p]),
        note: `${pool} possible characters, ${length} long. Made with your browser's cryptographic random generator; none of these left this page. At ten billion guesses a second, cracking one takes ${crackTime(2 ** bits / 2 / 1e10)}.`,
      }
    },
  },
  {
    slug: 'passphrase-generator',
    input: { kind: 'none' },
    action: 'Generate passphrases',
    fields: [
      { key: 'words', label: 'Words', type: 'range', default: 5, min: 3, max: 12, step: 1, suffix: ' words' },
      { key: 'sep', label: 'Between words', type: 'select', default: '-', options: [['-', 'Hyphen (-)'], [' ', 'Space'], ['.', 'Full stop (.)'], ['_', 'Underscore (_)'], ['', 'Nothing']] },
      { key: 'cap', label: 'Capitalise each word', type: 'checkbox', default: false },
      { key: 'num', label: 'Add a number to one word', type: 'checkbox', default: false },
      { key: 'count', label: 'How many', type: 'number', default: 5, min: 1, max: 20 },
    ],
    run: ({ opts }) => {
      const words = Math.min(12, Math.max(3, Math.round(num(opts, 'words')) || 5))
      const count = Math.min(20, Math.max(1, Math.round(num(opts, 'count')) || 1))
      const addNum = bool(opts, 'num')
      const bits = passphraseBits(words, addNum)
      return {
        type: 'rows',
        headline: `About ${Math.round(bits)} bits of entropy each`,
        rows: Array.from({ length: count }, (_, i): KitRow => [`Passphrase ${i + 1}`, passphrase(words, str(opts, 'sep'), bool(opts, 'cap'), addNum)]),
        note: `Each word is picked at random from ${WORDS.length.toLocaleString('en-US')} common English words, so the strength holds even if someone knows the list. At ten billion guesses a second, cracking one takes ${crackTime(2 ** bits / 2 / 1e10)}.`,
      }
    },
  },
  {
    slug: 'password-strength-checker',
    input: { kind: 'text', label: 'Password to test', placeholder: 'Type a password. It stays in this tab.', rows: 2 },
    live: true,
    run: ({ text }) => {
      const pw = text.replace(/\n+$/, '')
      const s = estimateStrength(pw)
      return {
        type: 'rows',
        headline: `${s.label}: about ${Math.round(s.bits)} bits`,
        rows: [
          ['Time to crack', crackTime(s.seconds)],
          ['Length', `${[...pw].length} characters`],
          ['Uses', s.classes.join(', ') || 'nothing'],
          ...s.warnings.map((w, i): KitRow => [`Warning ${i + 1}`, w]),
        ],
        note: 'The time assumes an offline attack at ten billion guesses a second against a fast hash. It is an estimate: a password that has leaked in a breach is weak however it scores here. Nothing you type is sent anywhere.',
      }
    },
  },
  {
    slug: 'hash-generator',
    input: { kind: 'text', sample: 'The quick brown fox jumps over the lazy dog' },
    live: true,
    fields: [{ key: 'upper', label: 'Uppercase hex', type: 'checkbox', default: false }],
    run: async ({ text, opts }) => {
      const data = enc.encode(text)
      const rows: KitRow[] = []
      for (const a of ALGS) {
        const h = await hashBytes(a, data)
        rows.push([a, bool(opts, 'upper') ? h.toUpperCase() : h])
      }
      return { type: 'rows', rows, note: 'Hashes the text exactly as typed, encoded as UTF-8, including any spaces and line breaks. MD5 and SHA-1 are fine for checksums but broken for security.' }
    },
  },
  {
    slug: 'file-checksum',
    input: { kind: 'files', accept: '', multiple: true, label: 'Drop the files to check' },
    action: 'Calculate checksums',
    fields: [
      { key: 'alg', label: 'Algorithm', type: 'select', default: 'SHA-256', options: [['SHA-256', 'SHA-256'], ['SHA-512', 'SHA-512'], ['SHA-1', 'SHA-1'], ['MD5', 'MD5'], ['all', 'All four']] },
      { key: 'expected', label: 'Expected checksum (optional)', type: 'text', default: '', placeholder: 'Paste the hash from the download page' },
    ],
    run: async ({ files, opts }) => {
      if (!files.length) throw new KitError('Add at least one file.')
      const alg = str(opts, 'alg')
      const algs: HashAlg[] = alg === 'all' ? ['MD5', 'SHA-1', 'SHA-256', 'SHA-512'] : [alg as HashAlg]
      const expected = str(opts, 'expected').trim().split(/\s+/)[0]?.toLowerCase().replace(/^0x/, '') || ''
      const head = ['File', 'Size', ...algs, ...(expected ? ['Matches expected?'] : [])]
      const body: string[][] = []
      for (const f of files) {
        tooBig(f)
        const data = await fileBytes(f)
        const hs: string[] = []
        for (const a of algs) hs.push(await hashBytes(a, data))
        body.push([f.name, human(f.size), ...hs, ...(expected ? [hs.includes(expected) ? 'Yes, it matches' : 'NO MATCH'] : [])])
      }
      return { type: 'table', head, body, filename: 'checksums.csv' }
    },
  },
  {
    slug: 'encrypt-text',
    input: { kind: 'text', label: 'Text to encrypt', sample: 'Meet at the north entrance at 7. Bring the blue folder.' },
    action: 'Encrypt',
    fields: [{ key: 'pw', label: 'Password', type: 'password', default: '', placeholder: 'Use a long passphrase', help: 'Press Show to check what you typed. There is no way to recover the text without this password.' }],
    run: async ({ text, opts }) => {
      const out = await encryptText(text, str(opts, 'pw'))
      return { type: 'text', text: out, filename: 'encrypted.txt' }
    },
  },
  {
    slug: 'decrypt-text',
    input: { kind: 'text', label: 'Encrypted text', placeholder: 'Paste the block made by Encrypt Text' },
    action: 'Decrypt',
    fields: [{ key: 'pw', label: 'Password', type: 'password', default: '' }],
    run: async ({ text, opts }) => ({ type: 'text', text: await decryptText(text, str(opts, 'pw')), mono: false }),
  },
  {
    slug: 'encrypt-file',
    input: { kind: 'files', accept: '', multiple: true, label: 'Drop the files to encrypt' },
    action: 'Encrypt files',
    fields: [{ key: 'pw', label: 'Password', type: 'password', default: '', placeholder: 'Use a long passphrase', help: 'There is no way to recover a file without this password.' }],
    run: async ({ files, opts }) => {
      const pw = str(opts, 'pw')
      if (!pw) throw new KitError('Type a password.')
      const out = []
      for (const f of files) {
        tooBig(f)
        const sealed = await encryptFileBytes(f.name, await fileBytes(f), pw)
        out.push({ name: `${f.name}.enc`, blob: new Blob([buf(sealed)], { type: 'application/octet-stream' }) })
      }
      return { type: 'files', files: out, note: 'The original file name is stored inside the encryption, so Decrypt File restores it. Rename the .enc file freely.' }
    },
  },
  {
    slug: 'decrypt-file',
    input: { kind: 'files', accept: '.enc', multiple: true, label: 'Drop the .enc files' },
    action: 'Decrypt files',
    fields: [{ key: 'pw', label: 'Password', type: 'password', default: '' }],
    run: async ({ files, opts }) => {
      const out = []
      for (const f of files) {
        tooBig(f)
        const { name, data } = await decryptFileBytes(await fileBytes(f), str(opts, 'pw'))
        out.push({ name: name.replace(/[/\\]/g, '_'), blob: new Blob([buf(data)]) })
      }
      return { type: 'files', files: out, preview: true }
    },
  },
  {
    slug: 'exif-viewer',
    input: { kind: 'files', accept: IMAGE_ACCEPT, label: 'Drop a photo (JPEG, PNG or WebP)' },
    action: 'Read the metadata',
    run: async ({ files }) => {
      const f = files[0]
      if (!f) throw new KitError('Add a photo.')
      tooBig(f)
      const b = await fileBytes(f)
      const kind = imageKind(b)
      if (kind === 'unknown') throw new KitError('That is not a JPEG, PNG or WebP image. HEIC photos from iPhones need converting first.')
      const { tiff, other } = findExif(b)
      const parsed = tiff ? parseTiff(tiff) : null
      const { rows, gps } = parsed ? describeExif(parsed) : { rows: [] as KitRow[], gps: null }
      if (other.length) rows.push(['Other metadata', other.join('; ')])
      if (!rows.length) return { type: 'empty', message: `No EXIF block found in this ${kind.toUpperCase()}. It carries no camera details, date or location.` }
      return {
        type: 'rows',
        headline: gps ? 'This photo records where it was taken' : parsed ? 'EXIF found' : 'No EXIF block, but other metadata',
        rows,
        note: gps
          ? 'The GPS position points to where the photo was taken, often within a few metres: a home address, for example. Remove it with EXIF Remover before you share the file.'
          : 'No GPS position is stored in this photo.',
      }
    },
  },
  {
    slug: 'exif-remover',
    input: { kind: 'files', accept: IMAGE_ACCEPT, multiple: true, label: 'Drop photos (JPEG, PNG or WebP)' },
    action: 'Remove metadata',
    fields: [
      { key: 'orient', label: 'Keep the orientation flag', type: 'checkbox', default: true, help: 'Without it, many phone photos would show sideways. It reveals nothing about you.' },
      { key: 'icc', label: 'Keep the colour profile (ICC)', type: 'checkbox', default: true, help: 'Keeps colours accurate on wide-gamut photos. It describes the screen colours, not you.' },
    ],
    run: async ({ files, opts }) => {
      const out = []
      const notes: string[] = []
      for (const f of files) {
        tooBig(f)
        const b = await fileBytes(f)
        const kind = imageKind(b)
        const keepIcc = bool(opts, 'icc')
        const keepOr = bool(opts, 'orient')
        const r = kind === 'jpeg' ? stripJpeg(b, keepIcc, keepOr) : kind === 'png' ? stripPng(b, keepIcc, keepOr) : kind === 'webp' ? stripWebp(b, keepIcc, keepOr) : null
        if (!r) throw new KitError(`${f.name} is not a JPEG, PNG or WebP image.`)
        const dot = f.name.lastIndexOf('.')
        const name = dot > 0 ? `${f.name.slice(0, dot)}-clean${f.name.slice(dot)}` : `${f.name}-clean`
        out.push({ name, blob: new Blob([buf(r.bytes)], { type: `image/${kind}` }) })
        notes.push(`${f.name}: ${r.removed.length ? `removed ${r.removed.join(', ')}` : 'had no metadata to remove'}.`)
      }
      return { type: 'files', files: out, preview: true, note: notes.join(' ') + ' The picture itself is copied byte for byte, so quality does not change.' }
    },
  },
  {
    slug: 'random-string-generator',
    input: { kind: 'none' },
    action: 'Generate',
    fields: [
      { key: 'preset', label: 'Characters', type: 'select', default: 'alnum', options: [['alnum', 'Letters and digits'], ['letters', 'Letters only'], ['lower', 'Lower case and digits'], ['digits', 'Digits only'], ['hex', 'Hex (0-9, a-f)'], ['base64url', 'Base64URL (A-Z a-z 0-9 - _)'], ['custom', 'My own set']] },
      { key: 'custom', label: 'Use these characters', type: 'text', default: 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', show: (o) => o.preset === 'custom' },
      { key: 'length', label: 'Length', type: 'number', default: 32, min: 1, max: 1024 },
      { key: 'count', label: 'How many', type: 'number', default: 10, min: 1, max: 1000 },
    ],
    run: ({ opts }) => {
      const p = str(opts, 'preset')
      const chars = [...new Set(p === 'custom' ? str(opts, 'custom') : PRESETS[p] || PRESETS.alnum)].join('')
      if (chars.length < 2) throw new KitError('Give at least two different characters to pick from.')
      const length = Math.min(1024, Math.max(1, Math.round(num(opts, 'length')) || 32))
      const count = Math.min(1000, Math.max(1, Math.round(num(opts, 'count')) || 1))
      return { type: 'text', text: Array.from({ length: count }, () => randomString(length, chars)).join('\n'), filename: 'random-strings.txt' }
    },
  },
  {
    slug: 'text-redactor',
    input: {
      kind: 'text',
      sample: 'Hi team, the customer Jane wrote from jane.doe@example.com and asked us to call +44 20 7946 0958.\nHer card 4111 1111 1111 1111 was declined from IP 203.0.113.42. Ticket: https://support.example.com/t/88412',
    },
    live: true,
    fields: [
      { key: 'emails', label: 'Email addresses', type: 'checkbox', default: true },
      { key: 'phones', label: 'Phone numbers', type: 'checkbox', default: true },
      { key: 'cards', label: 'Card-like numbers (13 to 19 digits)', type: 'checkbox', default: true },
      { key: 'ips', label: 'IP addresses', type: 'checkbox', default: true },
      { key: 'urls', label: 'Web links', type: 'checkbox', default: true },
      { key: 'style', label: 'Replace with', type: 'select', default: 'label', options: [['label', 'A label: [EMAIL], [PHONE]…'], ['redacted', '[REDACTED]'], ['block', 'Blocks: ████']] },
    ],
    run: ({ text, opts }) => {
      const r = redact(text, { emails: bool(opts, 'emails'), phones: bool(opts, 'phones'), cards: bool(opts, 'cards'), ips: bool(opts, 'ips'), urls: bool(opts, 'urls'), style: str(opts, 'style') as RedactOptions['style'] })
      return { type: 'text', text: r.text, mono: false, filename: 'redacted.txt' }
    },
  },
  {
    slug: 'totp-generator',
    input: { kind: 'none' },
    live: true,
    refreshMs: 1000,
    fields: [
      { key: 'secret', label: 'Secret key or otpauth:// link', type: 'text', default: '', placeholder: 'JBSWY3DPEHPK3PXP' },
      { key: 'digits', label: 'Digits', type: 'select', default: '6', options: [['6', '6'], ['8', '8']] },
      { key: 'period', label: 'Period', type: 'number', default: 30, min: 5, max: 300, suffix: 'seconds' },
      { key: 'alg', label: 'Algorithm', type: 'select', default: 'SHA-1', options: [['SHA-1', 'SHA-1 (almost all apps)'], ['SHA-256', 'SHA-256'], ['SHA-512', 'SHA-512']] },
    ],
    run: async ({ opts }) => {
      const raw = str(opts, 'secret')
      if (!raw.trim()) return { type: 'empty', message: 'Paste a secret key to see its current code.' }
      const o = readOtpInput(raw, Number(str(opts, 'digits')) || 6, Math.max(1, Math.round(num(opts, 'period')) || 30), str(opts, 'alg') || 'SHA-1')
      if (!['SHA-1', 'SHA-256', 'SHA-512'].includes(o.alg)) throw new KitError(`${o.alg} is not a TOTP algorithm. Use SHA-1, SHA-256 or SHA-512.`)
      const key = base32Decode(o.secret)
      if (key.length < 10) throw new KitError('That secret is shorter than 80 bits. Check it was copied in full.')
      const now = Date.now() / 1000
      const counter = Math.floor(now / o.period)
      const left = Math.ceil(o.period - (now % o.period))
      const at = new Date().toLocaleTimeString('en-GB')
      return {
        type: 'rows',
        headline: await hotp(key, counter, o.digits, o.alg),
        rows: [
          ['Seconds left', `${left} (as of ${at})`],
          ['Next code', await hotp(key, counter + 1, o.digits, o.alg)],
          ['Previous code', await hotp(key, counter - 1, o.digits, o.alg)],
          ...(o.label ? ([['Account', o.label]] as KitRow[]) : []),
          ['Settings', `${o.digits} digits, every ${o.period} s, ${o.alg}`],
        ],
        note: `The code changes every ${o.period} seconds and this page does not tick on its own: edit any field to work it out again. It depends on your device clock being right.`,
      }
    },
  },
]
