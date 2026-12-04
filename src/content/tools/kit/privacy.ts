import type { ToolContent } from '../types'

export const CONTENT: ToolContent[] = [
  {
    slug: 'password-generator',
    answer:
      'Password Generator makes strong random passwords from 4 to 128 characters using your browser\'s cryptographic random generator. Choose letters, digits and symbols, leave out look-alike characters, and see roughly how many bits of entropy each password has.',
    whatHeading: 'What makes a password strong?',
    what: [
      {
        term: 'Entropy',
        definition:
          'A measure of how many guesses a password could take, in bits. Each bit doubles the work. A random password has length times log2 of the number of possible characters: 20 characters from 90 symbols gives about 130 bits, far beyond any practical attack.',
      },
      {
        term: 'Unbiased randomness',
        definition:
          'Each character is drawn with rejection sampling: random numbers that would favour some characters over others are thrown away. Every character in the set is exactly equally likely, so the entropy shown is real.',
      },
    ],
    why: [
      { h: 'Truly random', x: 'Passwords come from crypto.getRandomValues, the same source browsers use for encryption keys, never from Math.random.' },
      { h: 'Every type included', x: 'Each password contains at least one of every character type you ticked, which many sign-up forms require.' },
      { h: 'Never sent anywhere', x: 'Passwords are made in this tab and are not stored or uploaded. Close the page and they are gone.' },
    ],
    how: [
      { h: 'Set the length in Password Generator.', x: 'Sixteen or more is a good default; use the maximum a site allows for important accounts.' },
      { h: 'Choose the characters.', x: 'Untick symbols if a site rejects them, or tick "leave out look-alikes" for passwords you will read or type by hand.' },
      { h: 'Press Generate passwords and copy one.', x: 'Each password has its own Copy button. Save it in your password manager straight away.' },
    ],
    faqs: [
      { q: 'How long should a password be?', a: 'At least 12 characters for everyday accounts and 16 or more for email, banking and your password manager. Length adds more strength than symbols do.' },
      { q: 'Does leaving out look-alikes weaken it?', a: 'Slightly, because there are fewer characters to choose from. Add one or two characters of length to make up for it.' },
      { q: 'Should I use a passphrase instead?', a: 'For a password you must remember and type, yes: try the [Passphrase Generator](/tools/passphrase-generator). For anything stored in a password manager, a random password is ideal.' },
    ],
    entities: ['Password', 'Entropy', 'Web Crypto API', 'Password manager', 'Brute-force attack'],
    keywords: ['password generator', 'strong password generator', 'random password', 'secure password generator', 'generate password'],
    metaTitle: 'Password Generator: Strong, Random and Private',
    metaDescription: 'Generate strong random passwords from 4 to 128 characters with cryptographic randomness and no bias. See the entropy. Nothing leaves your browser.',
  },
  {
    slug: 'passphrase-generator',
    answer:
      'Passphrase Generator strings together random common English words, such as maple-orbit-velvet-harbor-quiz, to make passwords that are easy to remember and type but hard to guess. It shows the strength in bits and never sends anything anywhere.',
    whatHeading: 'What is a passphrase?',
    what: [
      {
        term: 'Passphrase',
        definition:
          'A password made of several random words. Its strength comes from the number of possible words and how many are used, not from odd characters. Picked from about 1,900 words, each word adds roughly 11 bits, so five words give about 54 bits and seven about 76.',
      },
    ],
    why: [
      { h: 'Easy to remember', x: 'Real words are far easier to recall and type, especially on a phone, than a string of random symbols.' },
      { h: 'Honest strength', x: 'The bits shown assume an attacker knows the exact word list, so the number does not flatter you.' },
      { h: 'Fair word choice', x: 'Words are picked with unbiased cryptographic randomness, never chosen by a person.' },
    ],
    how: [
      { h: 'Choose the number of words in Passphrase Generator.', x: 'Five or six for most accounts, seven or more for a password manager master password.' },
      { h: 'Pick a separator and extras.', x: 'Capitals and a number help with sites that demand them.' },
      { h: 'Press Generate passphrases and copy one.', x: 'If you do not like it, generate again rather than editing it by hand.' },
    ],
    faqs: [
      { q: 'Is a passphrase as strong as a random password?', a: 'Per character, no; per thing you have to remember, yes. Six random words beat an eight-character random password and are much easier to remember.' },
      { q: 'Can I choose the words myself?', a: 'Avoid it. People pick predictable words and phrases. The strength comes from the computer choosing at random.' },
      { q: 'Do capitals add strength?', a: 'Hardly. Capitalising every word is predictable. Add another word instead.' },
    ],
    entities: ['Passphrase', 'Diceware', 'Entropy', 'Password manager', 'XKCD 936'],
    keywords: ['passphrase generator', 'diceware', 'memorable password generator', 'random word password', 'passphrase'],
    metaTitle: 'Passphrase Generator: Memorable and Strong',
    metaDescription: 'Generate memorable passphrases from random common words, with your choice of length, separator, capitals and numbers. Shows entropy in bits. Private.',
  },
  {
    slug: 'password-strength-checker',
    answer:
      'Password Strength Checker estimates how hard a password is to guess: its entropy in bits, the patterns that weaken it, such as common passwords, dictionary words, years and keyboard runs, and how long it could take to crack. Nothing you type leaves the page.',
    whatHeading: 'How is password strength measured?',
    what: [
      {
        term: 'Guessability',
        definition:
          'Attackers do not try every combination in order. They try leaked passwords, words with common substitutions such as @ for a, years and keyboard patterns first. So "P@ssw0rd2024!" is weak despite its symbols. This checker counts each recognised pattern as only a few guesses and every other character at full value.',
      },
      {
        term: 'Crack time',
        definition: 'The estimate assumes an offline attack at ten billion guesses a second, which a single modern graphics card can reach against a fast hash. Online logins are far slower because of rate limits.',
      },
    ],
    why: [
      { h: 'Explains the score', x: 'Each weakness is named, so you know what to change, not just that the password is weak.' },
      { h: 'Private by design', x: 'The check runs entirely in this tab. The password is not sent, stored or logged.' },
      { h: 'Cautious', x: 'It assumes the attacker knows common tricks, so it does not reward predictable substitutions.' },
    ],
    how: [
      { h: 'Type a password into Password Strength Checker.', x: 'The result updates as you type.' },
      { h: 'Read the rating and warnings.', x: 'Very weak and Weak should never be used for anything that matters.' },
      { h: 'Fix it or replace it.', x: 'Make it longer, or use the [Password Generator](/tools/password-generator) for a random one.' },
    ],
    faqs: [
      { q: 'Is it safe to type my real password here?', a: 'The page does not send it anywhere; you can check this by switching off your internet connection first. Even so, it is good practice to test a similar password rather than the real one.' },
      { q: 'Does a strong score mean it has never leaked?', a: 'No. This tool cannot know whether your password appears in a data breach. A leaked password is weak whatever it scores.' },
      { q: 'Why does a long sentence score so high?', a: 'Length counts most. Common words are recognised and counted at a lower value, but a long, unusual sentence really is hard to guess.' },
    ],
    entities: ['Password strength', 'Entropy', 'Dictionary attack', 'Brute-force attack', 'Credential stuffing'],
    keywords: ['password strength checker', 'how strong is my password', 'password checker', 'password strength test', 'time to crack password'],
    metaTitle: 'Password Strength Checker: Time to Crack',
    metaDescription: 'Check how strong a password is: entropy, weak patterns and estimated time to crack. Runs entirely in your browser, so nothing you type is ever sent.',
  },
  {
    slug: 'hash-generator',
    answer:
      'Hash Generator calculates the MD5, SHA-1, SHA-256, SHA-384 and SHA-512 hashes of any text at once, as you type. SHA hashes come from your browser\'s Web Crypto engine and MD5 from a built-in implementation tested against the standard vectors.',
    whatHeading: 'What is a hash?',
    what: [
      {
        term: 'Cryptographic hash',
        definition:
          'A fixed-length fingerprint of data. The same input always gives the same hash, any change gives a completely different one, and you cannot work back from the hash to the input. SHA-256 gives 64 hex characters whatever the input size.',
      },
      {
        term: 'MD5 and SHA-1',
        definition: 'Older hashes for which collisions can now be manufactured. They are still fine for detecting accidental changes, but must not be used to protect against tampering or to store passwords.',
      },
    ],
    why: [
      { h: 'All five at once', x: 'Compare a value against whichever algorithm your system uses without switching tools.' },
      { h: 'Exact bytes', x: 'Text is hashed as UTF-8 exactly as typed, including spaces and line breaks, which is what most programs do.' },
      { h: 'Private', x: 'Hashing happens in your browser, so secret values are never sent anywhere.' },
    ],
    how: [
      { h: 'Type or paste text into Hash Generator.', x: 'Every hash updates as you type.' },
      { h: 'Choose upper or lower case.', x: 'Hex hashes are the same value in either case.' },
      { h: 'Copy the hash you need.', x: 'Each algorithm has its own Copy button.' },
    ],
    faqs: [
      { q: 'Why does my hash differ from another tool?', a: 'Usually a trailing new line or space. Many command-line tools hash the line break that echo adds. Check the input matches byte for byte.' },
      { q: 'Should I store passwords as SHA-256?', a: 'No. Passwords need a slow, salted hash such as Argon2, bcrypt or PBKDF2. Fast hashes like SHA-256 let attackers guess billions of times a second.' },
      { q: 'Can I hash a file?', a: 'Yes, with [File Checksum](/tools/file-checksum), which also compares against an expected value.' },
    ],
    entities: ['MD5', 'SHA-256', 'SHA-1', 'SHA-512', 'Web Crypto API'],
    keywords: ['hash generator', 'sha256 generator', 'md5 generator', 'sha1 hash', 'sha512 online', 'text to hash'],
    metaTitle: 'Hash Generator: MD5, SHA-1, SHA-256 and SHA-512',
    metaDescription: 'Generate MD5, SHA-1, SHA-256, SHA-384 and SHA-512 hashes of any text as you type. Uses Web Crypto in your browser, so your text is never sent.',
  },
  {
    slug: 'file-checksum',
    answer:
      'File Checksum Calculator works out the SHA-256, SHA-512, SHA-1 or MD5 checksum of one or more files and compares it with the value a download page publishes, so you know the file arrived complete and unchanged. Files are never uploaded.',
    whatHeading: 'What is a file checksum?',
    what: [
      {
        term: 'Checksum',
        definition:
          'A hash of a file\'s bytes. Publishers list it next to downloads such as operating system images. If your copy produces the same checksum, it is bit-for-bit identical to theirs; a single changed byte gives a completely different value.',
      },
    ],
    why: [
      { h: 'Catch broken downloads', x: 'A truncated or corrupted file fails the check straight away.' },
      { h: 'Spot tampering', x: 'With SHA-256 from the publisher\'s own site, a matching checksum shows nobody swapped the file on the way.' },
      { h: 'Big files stay local', x: 'Files up to 1 GB are read in your browser. Nothing is uploaded, so it is quick and private.' },
    ],
    how: [
      { h: 'Add files to File Checksum Calculator.', x: 'Drop one or several.' },
      { h: 'Choose the algorithm and paste the expected value.', x: 'Use the one the download page lists, usually SHA-256.' },
      { h: 'Press Calculate checksums.', x: 'The table shows each checksum and whether it matches.' },
    ],
    faqs: [
      { q: 'Is there a file size limit?', a: 'Up to 1 GB per file. The whole file is read into memory, so very large files need a desktop tool such as sha256sum.' },
      { q: 'Which algorithm should I use?', a: 'SHA-256 when there is a choice. MD5 and SHA-1 still catch accidental damage but can be forged deliberately.' },
      { q: 'Does the expected value need a particular format?', a: 'No. Paste just the hash, or a line such as "hash  filename"; the first word is used and case does not matter.' },
    ],
    entities: ['Checksum', 'SHA-256', 'MD5', 'sha256sum', 'File integrity'],
    keywords: ['file checksum', 'sha256 checksum', 'md5 checksum file', 'verify download', 'file hash calculator'],
    metaTitle: 'File Checksum Calculator: SHA-256 and MD5',
    metaDescription: 'Calculate SHA-256, SHA-512, SHA-1 or MD5 checksums of files and compare them with the expected value. Files are never uploaded. Free and fast.',
  },
  {
    slug: 'encrypt-text',
    answer:
      'Encrypt Text locks a message with a password using AES-256-GCM, with the key derived by PBKDF2-SHA256 over 250,000 rounds and a fresh random salt and IV. You get one block of text to send; only the password opens it, with Decrypt Text.',
    whatHeading: 'How does the encryption work?',
    what: [
      {
        term: 'AES-256-GCM',
        definition:
          'The AES cipher with a 256-bit key in Galois/Counter Mode. GCM also adds an authentication tag, so any change to the encrypted text, or a wrong password, is detected and refused rather than producing garbage.',
      },
      {
        term: 'PBKDF2 key stretching',
        definition:
          'Your password is turned into the key by running SHA-256 250,000 times with a random salt. That makes each guess slow for an attacker, and the salt means the same password never gives the same key twice.',
      },
    ],
    why: [
      { h: 'Standard, audited cryptography', x: 'Encryption is done by your browser\'s Web Crypto engine, not by custom code.' },
      { h: 'One block to share', x: 'Version, salt, IV and ciphertext are packed into a single Base64 string you can paste into an email or chat.' },
      { h: 'Never leaves your device', x: 'The text and password stay in this tab. The site never sees either.' },
    ],
    how: [
      { h: 'Type your message into Encrypt Text.', x: 'Any length.' },
      { h: 'Choose a strong password.', x: 'A passphrase of five or more random words is ideal. Share it by a different route from the message.' },
      { h: 'Press Encrypt and copy the block.', x: 'Send it to the recipient, who opens it with [Decrypt Text](/tools/decrypt-text).' },
    ],
    faqs: [
      { q: 'What if I forget the password?', a: 'The text cannot be recovered. There is no back door and no reset.' },
      { q: 'Why does the same message encrypt differently each time?', a: 'A new random salt and IV are used every time. This is deliberate: it hides whether two messages are the same.' },
      { q: 'How strong is it?', a: 'The encryption itself is not the weak point; the password is. A short or common password can be guessed, so use a long one.' },
    ],
    entities: ['AES-256', 'Galois/Counter Mode', 'PBKDF2', 'SHA-256', 'Web Crypto API'],
    keywords: ['encrypt text', 'encrypt message with password', 'aes encryption online', 'text encryption', 'aes 256 gcm'],
    metaTitle: 'Encrypt Text with a Password: AES-256-GCM',
    metaDescription: 'Encrypt a message with a password using AES-256-GCM and PBKDF2 with 250,000 rounds. Get one block of text to share. Runs in your browser only.',
  },
  {
    slug: 'decrypt-text',
    answer:
      'Decrypt Text opens a message that was locked with Encrypt Text. Paste the encrypted block, type the password, and the original text appears. A wrong password or a damaged block is reported clearly instead of producing scrambled text.',
    whatHeading: 'How does decryption work?',
    what: [
      {
        term: 'Authenticated decryption',
        definition:
          'The block holds a version byte, the salt, the IV and the AES-256-GCM ciphertext with its tag. The password and salt rebuild the key, and GCM checks the tag before releasing any text, so a single wrong character in the password or the block is caught.',
      },
    ],
    why: [
      { h: 'Clear failures', x: 'A wrong password says so. You never get half-decrypted nonsense.' },
      { h: 'Tolerant pasting', x: 'Line breaks and spaces added by email or chat apps are ignored.' },
      { h: 'Stays private', x: 'Decryption happens in your browser; neither the text nor the password is sent.' },
    ],
    how: [
      { h: 'Paste the block into Decrypt Text.', x: 'The whole block, from the first character to the last.' },
      { h: 'Type the password.', x: 'Exactly as it was set, including capitals and spaces.' },
      { h: 'Press Decrypt.', x: 'The original message appears, ready to copy.' },
    ],
    faqs: [
      { q: 'It says wrong password but I am sure it is right.', a: 'Check for a missing character at the start or end of the block, an extra space in the password, or a different capital letter. Any difference fails.' },
      { q: 'Can it open text encrypted by other tools?', a: 'No. It reads the format made by [Encrypt Text](/tools/encrypt-text) on this site.' },
      { q: 'Is it slow?', a: 'It takes a fraction of a second, mostly the 250,000 rounds of key stretching that also slow attackers down.' },
    ],
    entities: ['AES-256', 'Galois/Counter Mode', 'PBKDF2', 'Base64', 'Web Crypto API'],
    keywords: ['decrypt text', 'decrypt message', 'aes decrypt online', 'decrypt with password', 'unlock encrypted text'],
    metaTitle: 'Decrypt Text: Open an AES-256 Encrypted Message',
    metaDescription: 'Decrypt a message made with Encrypt Text using its password. Wrong passwords are reported clearly. Runs in your browser, so nothing is sent anywhere.',
  },
  {
    slug: 'encrypt-file',
    answer:
      'Encrypt File locks any file with a password using AES-256-GCM and a key stretched by PBKDF2-SHA256 over 250,000 rounds. You download an .enc file that only the password can open. The original file name is hidden inside the encryption.',
    whatHeading: 'How is a file encrypted?',
    what: [
      {
        term: 'The .enc file',
        definition:
          'It starts with a short marker, then the version, a random salt and a random IV, then the encrypted data. Inside the encryption sit the original file name and its contents, so the name is protected too and is restored on decryption.',
      },
    ],
    why: [
      { h: 'Any file type', x: 'Documents, photos, archives, anything up to 1 GB, several at a time.' },
      { h: 'Tamper-evident', x: 'AES-GCM detects any change to the .enc file and refuses to decrypt it, rather than giving a corrupted result.' },
      { h: 'Nothing uploaded', x: 'Files are encrypted in your browser and saved straight to your device.' },
    ],
    how: [
      { h: 'Add files to Encrypt File.', x: 'Drop one or several.' },
      { h: 'Type a strong password.', x: 'Use a long passphrase and keep it somewhere safe.' },
      { h: 'Press Encrypt files and download.', x: 'Open them later with [Decrypt File](/tools/decrypt-file).' },
    ],
    faqs: [
      { q: 'What if I lose the password?', a: 'The file cannot be recovered by anyone, including us. Keep the password in a password manager.' },
      { q: 'Does the .enc name reveal the original?', a: 'By default it is the original name plus .enc. You can rename it to anything; the real name is stored inside and comes back on decryption.' },
      { q: 'Is the file size limited?', a: 'Each file must be under 1 GB, because the browser holds the whole file in memory while encrypting.' },
    ],
    entities: ['AES-256', 'Galois/Counter Mode', 'PBKDF2', 'File encryption', 'Web Crypto API'],
    keywords: ['encrypt file', 'encrypt file with password', 'file encryption online', 'password protect file', 'aes file encryption'],
    metaTitle: 'Encrypt File with a Password: AES-256 in Browser',
    metaDescription: 'Encrypt any file with a password using AES-256-GCM and PBKDF2. Get an .enc file only the password can open. Files are never uploaded. Free.',
  },
  {
    slug: 'decrypt-file',
    answer:
      'Decrypt File opens an .enc file made with Encrypt File. Add the file, type the password, and download the original under its original name. A wrong password or a damaged file is reported clearly, and nothing is uploaded.',
    whatHeading: 'How does file decryption work?',
    what: [
      {
        term: 'Restoring the original',
        definition:
          'The password and the stored salt rebuild the AES-256 key. AES-GCM checks the authentication tag before returning anything, then the original file name and contents are unpacked, byte for byte identical to what was encrypted.',
      },
    ],
    why: [
      { h: 'Original name back', x: 'The file comes back with the name it had before encryption, even if the .enc file was renamed.' },
      { h: 'Integrity checked', x: 'A file that was changed or cut short is refused, so you never open a silently corrupted copy.' },
      { h: 'Private', x: 'Decryption runs in your browser; the file and password stay on your device.' },
    ],
    how: [
      { h: 'Add the .enc file to Decrypt File.', x: 'Several files that share a password can go together.' },
      { h: 'Type the password.', x: 'Exactly as it was set.' },
      { h: 'Press Decrypt files and download.', x: 'Pictures show a preview before you save them.' },
    ],
    faqs: [
      { q: 'Can it open files encrypted by other programs?', a: 'No. It reads only files made by [Encrypt File](/tools/encrypt-file) on this site, and says so if the file is something else.' },
      { q: 'Why does it say wrong password?', a: 'Either the password differs by at least one character or the file was damaged in transfer. AES-GCM cannot tell which, so check both.' },
      { q: 'Is there a size limit?', a: 'Files must be under 1 GB.' },
    ],
    entities: ['AES-256', 'Galois/Counter Mode', 'PBKDF2', 'File encryption', 'Web Crypto API'],
    keywords: ['decrypt file', 'open enc file', 'decrypt file with password', 'aes file decrypt', 'file decryption online'],
    metaTitle: 'Decrypt File: Open an Encrypted .enc File',
    metaDescription: 'Decrypt an .enc file made with Encrypt File using its password and get the original back under its original name. Runs in your browser. Free.',
  },
  {
    slug: 'exif-viewer',
    answer:
      'EXIF Viewer shows the hidden data stored inside a JPEG, PNG or WebP photo: camera and lens, exposure, ISO, focal length, the date taken and, if recorded, the GPS position where it was taken, converted to decimal coordinates.',
    whatHeading: 'What is EXIF data?',
    what: [
      {
        term: 'EXIF',
        definition:
          'Exchangeable Image File Format: a block of tags that cameras and phones write into photos. It records the device, its settings, the time and often the location. Most sharing sites strip it, but email, cloud links and messaging apps sending files often keep it.',
      },
      {
        term: 'GPS tags',
        definition: 'Latitude and longitude stored as degrees, minutes and seconds with N, S, E or W. Phones usually record them to within a few metres, enough to find a home or a workplace.',
      },
    ],
    why: [
      { h: 'Check before you share', x: 'See whether a photo gives away where you live or where you were.' },
      { h: 'Read the settings', x: 'Learn the shutter speed, aperture, ISO and lens behind a photo you like.' },
      { h: 'Read in your browser', x: 'The file is parsed on your device. A private photo is never uploaded to be inspected.' },
    ],
    how: [
      { h: 'Add a photo to EXIF Viewer.', x: 'JPEG, PNG or WebP.' },
      { h: 'Press Read the metadata.', x: 'Each recorded tag appears as a row.' },
      { h: 'Act on what you find.', x: 'If it shows a GPS position you do not want to share, use [EXIF Remover](/tools/exif-remover).' },
    ],
    faqs: [
      { q: 'Why does my photo show no EXIF?', a: 'Screenshots, edited exports and pictures saved from most social networks usually have none. That is good news for privacy.' },
      { q: 'Does it read HEIC photos from iPhones?', a: 'Not yet. Convert them to JPEG first, or set the iPhone camera to Most Compatible.' },
      { q: 'Does it show every tag?', a: 'It shows the tags people care about: device, lens, settings, dates, orientation, author, copyright and GPS. Maker-specific notes are not decoded.' },
    ],
    entities: ['EXIF', 'GPS', 'JPEG', 'Metadata', 'Geotagging'],
    keywords: ['exif viewer', 'photo metadata viewer', 'view exif data', 'gps location from photo', 'image metadata'],
    metaTitle: 'EXIF Viewer: See Photo Metadata and GPS Location',
    metaDescription: 'See the hidden EXIF data in a JPEG, PNG or WebP photo: camera, settings, date taken and GPS location. Read in your browser, never uploaded.',
  },
  {
    slug: 'exif-remover',
    answer:
      'EXIF Remover strips GPS location, camera details, dates, XMP, IPTC and other hidden metadata from JPEG, PNG and WebP photos without re-compressing them, so quality stays exactly the same. It keeps the orientation flag so photos stay the right way up.',
    whatHeading: 'How does lossless metadata removal work?',
    what: [
      {
        term: 'Removing segments, not re-encoding',
        definition:
          'Metadata lives in separate blocks of the file: APP1 to APP15 segments and comments in a JPEG, text and eXIf chunks in a PNG, EXIF and XMP chunks in a WebP. This tool cuts those blocks out and copies the picture data untouched, rather than redrawing the image, which would lose quality.',
      },
      {
        term: 'What is kept',
        definition:
          'By default, a minimal orientation tag so phone photos do not turn sideways, and the colour profile so colours stay accurate. Neither identifies you. Untick either to remove it too.',
      },
    ],
    why: [
      { h: 'Protect your location', x: 'GPS coordinates in a photo can lead straight to your home. Remove them before sending files or posting them online.' },
      { h: 'No quality loss', x: 'The pixels are copied byte for byte. Nothing is recompressed.' },
      { h: 'Batch and private', x: 'Clean many photos at once, all in your browser, without uploading any.' },
    ],
    how: [
      { h: 'Add photos to EXIF Remover.', x: 'JPEG, PNG or WebP, as many as you like.' },
      { h: 'Choose what to keep.', x: 'Orientation and colour profile are kept by default.' },
      { h: 'Press Remove metadata and download.', x: 'The note lists what was removed from each photo.' },
    ],
    faqs: [
      { q: 'Does it remove the GPS location?', a: 'Yes. All EXIF, including GPS, is removed. Check with [EXIF Viewer](/tools/exif-viewer) afterwards if you want to be sure.' },
      { q: 'What about extra images hidden in iPhone photos?', a: 'Data stored after the main JPEG, such as HDR gain maps and depth maps, is removed too, because it can carry its own metadata.' },
      { q: 'Does it work on HEIC or RAW files?', a: 'No. It handles JPEG, PNG and WebP. Convert other formats first.' },
    ],
    entities: ['EXIF', 'GPS', 'XMP', 'IPTC', 'JPEG'],
    keywords: ['exif remover', 'remove exif data', 'remove gps from photo', 'strip photo metadata', 'remove metadata from image'],
    metaTitle: 'EXIF Remover: Strip GPS and Metadata, No Quality Loss',
    metaDescription: 'Remove GPS location, camera details and other metadata from JPEG, PNG and WebP photos without recompressing them. Batch, private and free.',
  },
  {
    slug: 'random-string-generator',
    answer:
      'Random String Generator creates random strings of any length up to 1,024 characters from letters and digits, hex, Base64URL or your own set of characters, up to 1,000 at a time. It uses cryptographic randomness with no bias toward any character.',
    whatHeading: 'What is a random string used for?',
    what: [
      {
        term: 'Random tokens',
        definition:
          'Random strings serve as API keys, invitation codes, test data, file names and session IDs. For anything security related, they must come from a cryptographic generator, which this tool uses, and be long enough: 32 alphanumeric characters give about 190 bits.',
      },
    ],
    why: [
      { h: 'Secure source', x: 'Characters come from crypto.getRandomValues with rejection sampling, so every character is equally likely.' },
      { h: 'Your own alphabet', x: 'Use a custom set, for example capitals and digits without 0, O, 1 and I for codes people type.' },
      { h: 'Bulk output', x: 'Generate up to 1,000 at once and download them as a text file.' },
    ],
    how: [
      { h: 'Pick the characters in Random String Generator.', x: 'A preset, or your own set.' },
      { h: 'Set the length and how many.', x: 'Up to 1,024 characters and 1,000 strings.' },
      { h: 'Press Generate and copy.', x: 'One string per line.' },
    ],
    faqs: [
      { q: 'How long should a token be?', a: 'For secrets, at least 128 bits: 22 alphanumeric characters, 32 hex characters or 22 Base64URL characters.' },
      { q: 'Are repeated characters in my custom set counted twice?', a: 'No. Duplicates are removed first, so each distinct character has an equal chance.' },
      { q: 'Can two strings come out the same?', a: 'With short lengths and a small set, yes, by chance. With 16 or more characters it is vanishingly unlikely.' },
    ],
    entities: ['Random string', 'Web Crypto API', 'API key', 'Base64URL', 'Hexadecimal'],
    keywords: ['random string generator', 'random token generator', 'random code generator', 'generate random characters', 'random hex string'],
    metaTitle: 'Random String Generator: Secure Tokens and Codes',
    metaDescription: 'Generate secure random strings from letters, digits, hex, Base64URL or your own characters, up to 1,000 at once. Unbiased and runs in your browser.',
  },
  {
    slug: 'text-redactor',
    answer:
      'Text Redactor hides email addresses, phone numbers, card-like numbers, IP addresses and web links in text before you share it. Choose what to find and whether to replace each with a label such as [EMAIL], with [REDACTED], or with solid blocks.',
    whatHeading: 'What does the redactor find?',
    what: [
      {
        term: 'Patterns, not meaning',
        definition:
          'It matches the shape of the data: something@domain for emails, 13 to 19 digits for card numbers, four numbers from 0 to 255 for IPv4, and formatted numbers of 7 to 15 digits for phones. It does not recognise names, street addresses or anything without a fixed pattern.',
      },
    ],
    why: [
      { h: 'Share logs and tickets safely', x: 'Remove customer contact details before posting a support ticket, a log or a chat transcript.' },
      { h: 'Choose the style', x: 'Labels keep the text readable; blocks keep the original length, which suits documents.' },
      { h: 'Nothing uploaded', x: 'The text with the personal data in it never leaves your browser.' },
    ],
    how: [
      { h: 'Paste your text into Text Redactor.', x: 'Emails, logs, transcripts or notes.' },
      { h: 'Tick what to hide.', x: 'Each kind of data has its own box, and the result updates straight away.' },
      { h: 'Read it through, then copy.', x: 'Check for names and addresses yourself, which no pattern can find.' },
    ],
    faqs: [
      { q: 'Will it catch every phone number?', a: 'Most formatted numbers, such as +44 20 7946 0958 or (555) 123-4567. Plain runs of fewer than 10 digits without spaces or a + are left alone so that order numbers and dates are not hidden.' },
      { q: 'Does it check card numbers are valid?', a: 'No. It hides any run of 13 to 19 digits, valid or not, which errs on the side of hiding.' },
      { q: 'Can I redact a PDF?', a: 'For a PDF, use [Redact PDF](/tools/redact-pdf), which removes the text from the page itself.' },
    ],
    entities: ['Redaction', 'Personally identifiable information', 'GDPR', 'Email address', 'IP address'],
    keywords: ['text redactor', 'redact text online', 'remove personal information from text', 'mask email addresses', 'anonymize text'],
    metaTitle: 'Text Redactor: Hide Emails, Phones and Card Numbers',
    metaDescription: 'Redact email addresses, phone numbers, card numbers, IP addresses and links from text with labels or blocks. Runs in your browser, never uploaded.',
  },
  {
    slug: 'totp-generator',
    answer:
      'TOTP Code Generator works out the current two-factor code from a Base32 secret key or an otpauth:// link, exactly as an authenticator app does. It supports 6 or 8 digits, any period and SHA-1, SHA-256 or SHA-512, and shows the next code too.',
    whatHeading: 'What is TOTP?',
    what: [
      {
        term: 'Time-based one-time password',
        definition:
          'Defined in RFC 6238. The secret key and the current time, counted in 30-second steps, are combined with HMAC to produce a short code. Your phone and the server do the same sum, so the codes match without any connection between them.',
      },
    ],
    why: [
      { h: 'Test your own 2FA setup', x: 'Developers can check that a server and an authenticator agree on the code for a test secret.' },
      { h: 'Reads setup links', x: 'Paste the otpauth:// link from a QR code and the digits, period and algorithm are picked up for you.' },
      { h: 'Stays on your device', x: 'The secret is used in this tab only and never sent.' },
    ],
    how: [
      { h: 'Paste the secret into TOTP Code Generator.', x: 'Spaces and lower case are fine.' },
      { h: 'Check digits, period and algorithm.', x: 'Most services use 6 digits, 30 seconds and SHA-1.' },
      { h: 'Read the code.', x: 'It changes every period and this page does not refresh it on its own: edit any field to recompute it.' },
    ],
    faqs: [
      { q: 'Is it safe to paste a real 2FA secret?', a: 'It is not sent anywhere, but a 2FA secret is as sensitive as a password. Anyone who sees it can make your codes. Prefer a proper authenticator app for real accounts.' },
      { q: 'Why does my code not match?', a: 'TOTP depends on the clock. If your device clock is off by more than a few seconds, codes differ. Also check the digits, period and algorithm.' },
      { q: 'Does it support HOTP counter codes?', a: 'No. It makes time-based codes only.' },
    ],
    entities: ['TOTP', 'RFC 6238', 'HMAC', 'Two-factor authentication', 'Base32'],
    keywords: ['totp generator', '2fa code generator', 'totp online', 'authenticator code', 'one time password generator'],
    metaTitle: 'TOTP Code Generator: 2FA Codes from a Secret',
    metaDescription: 'Generate the current TOTP two-factor code from a Base32 secret or otpauth link, with 6 or 8 digits and SHA-1, SHA-256 or SHA-512. Runs in your browser.',
  },
]
