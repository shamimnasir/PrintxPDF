import type { ToolContent } from '../types'

const DECODE_FAQ = {
  q: 'Which file formats can I open?',
  a: 'Whatever your browser can play. MP3, WAV, AAC/M4A, Ogg and FLAC work in current Chrome, Edge, Firefox and Safari. Some formats, such as WMA, AMR or AC-3 sound, may not open, and the tool will say so rather than produce a broken file.',
}
const WAV_FAQ = {
  q: 'Why is the result a WAV file and not an MP3?',
  a: 'Browsers can decode MP3 but have no built-in MP3 encoder. WAV is uncompressed, so nothing is lost and every editor and player accepts it. The trade-off is size: about 10 MB per minute of stereo at 44,100 Hz.',
}
const LOCAL_WHY = { h: 'Your recordings stay on your device', x: 'The file is decoded and processed in this browser tab. It is never uploaded, so private voice notes and unreleased tracks stay private.' }

export const CONTENT: ToolContent[] = [
  {
    slug: 'audio-converter',
    answer:
      'Audio to WAV Converter turns MP3, M4A, Ogg, FLAC and other audio your browser can play into uncompressed 16-bit PCM WAV. You can keep the original sample rate or pick 48, 44.1, 22.05 or 16 kHz, and mix down to mono. Files never leave your device.',
    whatHeading: 'What is a WAV file?',
    what: [
      {
        term: 'WAV (16-bit PCM)',
        definition:
          'WAV stores sound as plain samples with no compression. 16-bit PCM is the CD standard and opens in every audio editor, video editor, sampler and speech service. It is large but loses nothing further when you edit and save again.',
      },
      {
        term: 'Sample rate',
        definition:
          'How many times per second the sound is measured. 44,100 Hz is CD audio, 48,000 Hz is the norm for video, and 16,000 Hz is enough for speech and is what most transcription services expect.',
      },
    ],
    why: [
      { h: 'Make audio editor friendly', x: 'Some editors, samplers and older software accept WAV but not M4A or Ogg.' },
      { h: 'Prepare speech for transcription', x: '16,000 Hz mono WAV is small and is exactly the input many speech-to-text tools ask for.' },
      LOCAL_WHY,
    ],
    how: [
      { h: 'Drop your files into the Audio to WAV Converter.', x: 'You can add several at once; each becomes its own WAV.' },
      { h: 'Choose the sample rate and channels.', x: 'Keep the original unless you need a specific rate or a mono file.' },
      { h: 'Press Convert to WAV.', x: 'Download each file, or all of them together as a ZIP.' },
    ],
    faqs: [
      WAV_FAQ,
      DECODE_FAQ,
      { q: 'Does converting to WAV improve the quality?', a: 'No. An MP3 converted to WAV sounds exactly like the MP3, because detail removed by compression cannot come back. WAV only stops further loss.' },
      { q: 'What does Keep the original sample rate do?', a: 'For WAV, FLAC, MP3, Ogg Vorbis and Opus the tool reads the rate from the file header and keeps it. For other formats, such as M4A, it cannot read the rate and uses 48,000 Hz.' },
    ],
    entities: ['WAV', 'Pulse-code modulation', 'MP3', 'Sample rate', 'Web Audio API'],
    keywords: ['audio converter', 'mp3 to wav', 'm4a to wav', 'convert audio to wav', 'flac to wav', 'ogg to wav'],
    metaTitle: 'Audio to WAV Converter: MP3, M4A, FLAC to WAV',
    metaDescription: 'Convert MP3, M4A, Ogg, FLAC and more to 16-bit WAV in your browser. Choose the sample rate or mix to mono. Free, and your files are never uploaded.',
  },
  {
    slug: 'audio-trimmer',
    answer:
      'Audio Trimmer cuts a section out of an audio file between a start and end time you type, adds an optional fade in and fade out, and saves the clip as a WAV file. It works on MP3, M4A, WAV and other formats your browser can play, without uploading anything.',
    whatHeading: 'How does trimming work?',
    what: [
      {
        term: 'Start and end times',
        definition: 'Write times in seconds (75.5) or as minutes and seconds (1:15.5). Leave the end empty to keep everything after the start. The note under the result shows the length of the original so you can check your numbers.',
      },
      {
        term: 'Fades',
        definition: 'A fade raises or lowers the volume smoothly at the edges of the clip. Even a short fade of 0.05 seconds removes the click you can hear when sound is cut mid-wave.',
      },
    ],
    why: [
      { h: 'Make a ringtone or a sound clip', x: 'Keep just the part you want, with gentle fades so it starts and ends cleanly.' },
      { h: 'Cut silence and mistakes', x: 'Remove a long intro or the chatter before a recording starts.' },
      LOCAL_WHY,
    ],
    how: [
      { h: 'Drop your file into Audio Trimmer.', x: 'Any format your browser can play.' },
      { h: 'Type the start and end.', x: 'For example 0:12 and 0:42. Add fade in and fade out lengths if you want them.' },
      { h: 'Press Trim the audio and download the WAV.', x: 'Not quite right? Change the times and press it again.' },
    ],
    faqs: [
      WAV_FAQ,
      DECODE_FAQ,
      { q: 'Is there a waveform to drag?', a: 'No. You type the times. To see where the loud parts are, draw the file with [Audio Waveform Image](/tools/audio-waveform-image) first.' },
      { q: 'How precise is the cut?', a: 'Accurate to a single sample, which is a fraction of a millisecond.' },
    ],
    entities: ['Audio editing', 'Fade (audio engineering)', 'WAV', 'Ringtone'],
    keywords: ['audio trimmer', 'cut audio online', 'trim mp3', 'audio cutter', 'mp3 cutter', 'ringtone maker'],
    metaTitle: 'Audio Trimmer: Cut Audio and Add Fades Online',
    metaDescription: 'Cut a clip from any audio file by start and end time, add a fade in or fade out, and save it as WAV. Free, and it runs entirely in your browser.',
  },
  {
    slug: 'audio-volume-booster',
    answer:
      'Audio Volume Booster raises or lowers the volume of an audio file by up to 12 dB, or normalises it so the loudest peak sits at -1 dBFS. A limiter stops boosted peaks from clipping. The result is a WAV file, made in your browser.',
    whatHeading: 'What do dB and normalising mean?',
    what: [
      {
        term: 'Decibels (dB)',
        definition: 'A change of +6 dB doubles the signal level and -6 dB halves it. Most people hear about +10 dB as twice as loud.',
      },
      {
        term: 'Normalising and limiting',
        definition:
          'Normalising scales the whole file so its loudest moment sits just below the maximum, at -1 dBFS. When you boost by a set amount instead, a limiter turns down only the peaks that would go over, so the sound never clips and crackles.',
      },
    ],
    why: [
      { h: 'Fix a quiet recording', x: 'Lift a voice memo, lecture or interview that was recorded too far from the microphone.' },
      { h: 'Match levels', x: 'Bring several clips to the same peak level before you put them together.' },
      LOCAL_WHY,
    ],
    how: [
      { h: 'Drop your file into Audio Volume Booster.', x: 'Any format your browser can play.' },
      { h: 'Choose a change in dB, or tick Normalise.', x: 'Start with +6 dB for a quiet recording.' },
      { h: 'Press Change the volume and download the WAV.', x: 'The note shows the peak level before and after, and how much the limiter had to work.' },
    ],
    faqs: [
      { q: 'Will boosting add distortion?', a: 'Not clipping, because the limiter catches every peak. With big boosts on already loud audio the limiter works hard, which can flatten the punch of drums; use a smaller boost if you hear that.' },
      { q: 'Why does normalising not make my file louder?', a: 'Normalising works from the single loudest peak. If one moment already reaches the top, there is no room to raise the rest. Use a dB boost instead and let the limiter handle that peak.' },
      WAV_FAQ,
      DECODE_FAQ,
    ],
    entities: ['Decibel', 'dBFS', 'Audio normalization', 'Limiter', 'Clipping (audio)'],
    keywords: ['audio volume booster', 'make audio louder', 'increase mp3 volume', 'normalize audio', 'amplify audio online'],
    metaTitle: 'Audio Volume Booster: Make Audio Louder, No Clipping',
    metaDescription: 'Boost or lower audio volume by up to 12 dB, or normalise to -1 dBFS, with a limiter so nothing clips. Free, and your file never leaves your browser.',
  },
  {
    slug: 'reverse-audio',
    answer:
      'Reverse Audio flips an audio file so it plays backwards from the last sound to the first, and saves the result as a WAV file. It works with MP3, M4A, WAV and anything else your browser can play, and the file is processed on your device.',
    whatHeading: 'What does reversing audio do?',
    what: [
      {
        term: 'Reversed audio',
        definition:
          'Every sample is played in the opposite order. Speech turns into strange, swelling sounds, a piano note swells up and stops dead, and a cymbal becomes the rising whoosh often used in music production.',
      },
    ],
    why: [
      { h: 'Sound effects in seconds', x: 'Reversed cymbals, vocals and reverb tails are classic risers and transitions.' },
      { h: 'Check a hidden message', x: 'Hear what a clip sounds like backwards, for fun or curiosity.' },
      LOCAL_WHY,
    ],
    how: [
      { h: 'Drop your file into Reverse Audio.', x: 'Any format your browser can play.' },
      { h: 'Press Reverse it.', x: 'All channels are reversed together, so stereo stays in place.' },
      { h: 'Download the WAV.', x: 'Listen to it right away in the download list.' },
    ],
    faqs: [
      { q: 'Does reversing change the quality?', a: 'No. The samples are the same, just in the opposite order, and WAV adds no further compression.' },
      { q: 'Can I reverse only part of a file?', a: 'Cut the part out first with [Audio Trimmer](/tools/audio-trimmer), then reverse the clip.' },
      WAV_FAQ,
      DECODE_FAQ,
    ],
    entities: ['Backmasking', 'Reverse audio', 'Sound effect', 'WAV'],
    keywords: ['reverse audio', 'play audio backwards', 'reverse mp3', 'reverse sound online', 'backwards audio'],
    metaTitle: 'Reverse Audio: Play Any Sound Backwards Online',
    metaDescription: 'Reverse an MP3, M4A or WAV so it plays backwards and download it as WAV. Free, quick, and the file is processed in your browser, never uploaded.',
  },
  {
    slug: 'audio-speed-changer',
    answer:
      'Audio Speed Changer plays audio faster or slower, anywhere from half speed to double speed, and saves the result as WAV. The pitch moves with the speed, like a tape or record, so faster sounds higher and slower sounds deeper. It runs in your browser.',
    whatHeading: 'Why does the pitch change with the speed?',
    what: [
      {
        term: 'Resampling',
        definition:
          'This tool changes speed the way a turntable does: the same samples are played back faster or slower. Sound waves are squeezed or stretched along with time, so 2x is one octave higher and 0.5x is one octave lower. Keeping the pitch while changing speed needs a different method that this tool does not use.',
      },
    ],
    why: [
      { h: 'Nightcore and slowed edits', x: 'Faster and higher, or slower and deeper, is exactly the sound those styles use.' },
      { h: 'Shorten a long recording', x: 'At 1.25x a 40-minute recording takes 32 minutes, with voices still easy to follow.' },
      LOCAL_WHY,
    ],
    how: [
      { h: 'Drop your file into Audio Speed Changer.', x: 'Any format your browser can play.' },
      { h: 'Set the speed with the slider.', x: 'From 0.5x to 2x in steps of 0.05.' },
      { h: 'Press Change the speed and download the WAV.', x: 'The note shows the old and new lengths.' },
    ],
    faqs: [
      { q: 'Can I keep the original pitch?', a: 'No. This tool changes pitch along with speed. Time-stretching without a pitch change is a different process it does not offer.' },
      { q: 'How much higher is 1.5x?', a: 'About seven semitones, a musical fifth. Each doubling of speed is one octave.' },
      WAV_FAQ,
      DECODE_FAQ,
    ],
    entities: ['Playback speed', 'Pitch (music)', 'Sample-rate conversion', 'Nightcore'],
    keywords: ['audio speed changer', 'speed up audio', 'slow down audio', 'change audio speed online', 'nightcore maker'],
    metaTitle: 'Audio Speed Changer: Speed Up or Slow Down Audio',
    metaDescription: 'Speed audio up or slow it down from 0.5x to 2x and download it as WAV. Pitch follows the speed like a record. Free and it runs in your browser.',
  },
  {
    slug: 'extract-audio-from-video',
    answer:
      'Extract Audio from Video pulls the sound track out of an MP4, WebM or MOV file and saves it as an uncompressed WAV, using your browser\'s own decoder. You can pick a sample rate and mix to mono. The video is never uploaded.',
    whatHeading: 'How is the sound taken out of a video?',
    what: [
      {
        term: 'Sound track',
        definition:
          'A video file is a container holding a picture track and usually a sound track, each compressed with its own codec. The browser decodes the sound track to plain samples, and this tool writes those samples to a WAV file.',
      },
    ],
    why: [
      { h: 'Get the audio for editing or transcription', x: 'Pull an interview, lecture or song out of a video and use it on its own.' },
      { h: 'No software to install', x: 'Works in any current browser on Windows, Mac, Linux and Chromebook.' },
      { h: 'Private by design', x: 'Video files are big and often personal. Nothing is uploaded, so there is no wait and no copy on a server.' },
    ],
    how: [
      { h: 'Drop your video into Extract Audio from Video.', x: 'MP4 and WebM work almost everywhere; MOV works in most browsers.' },
      { h: 'Choose the sample rate and channels.', x: 'Pick 16,000 Hz mono for speech recognition, or keep the original for music.' },
      { h: 'Press Extract the audio and download the WAV.', x: 'If the browser cannot read the sound track, you get a plain message instead of an empty file.' },
    ],
    faqs: [
      { q: 'Why did my video fail?', a: 'Either it has no sound, or its audio codec is one the browser cannot decode, such as AC-3 or DTS in many browsers. MP4 with AAC sound and WebM with Opus are the safest.' },
      { q: 'Is there a size limit?', a: 'Up to 500 MB. The whole sound track is decoded in memory, so very long videos need a computer with plenty of RAM.' },
      WAV_FAQ,
    ],
    entities: ['MP4', 'WebM', 'Advanced Audio Coding', 'WAV', 'Audio codec'],
    keywords: ['extract audio from video', 'video to audio', 'mp4 to wav', 'get audio from video', 'rip audio from mp4'],
    metaTitle: 'Extract Audio from Video: MP4 and WebM to WAV',
    metaDescription: 'Pull the sound track out of an MP4, WebM or MOV video and save it as WAV, right in your browser. Free, and your video is never uploaded anywhere.',
  },
  {
    slug: 'tone-generator',
    answer:
      'Tone Generator makes a test tone at any frequency from 20 Hz to 20,000 Hz, as a sine, square, sawtooth or triangle wave, from 0.1 seconds to 10 minutes long. It renders a 44.1 kHz WAV file in your browser with soft edges so it does not click.',
    whatHeading: 'What are the different waveforms?',
    what: [
      { term: 'Sine', definition: 'A pure tone with a single frequency and no overtones. Use it for tuning, hearing checks and testing speakers.' },
      { term: 'Square, sawtooth and triangle', definition: 'Tones with overtones that make them sound buzzier: square is hollow and reedy, sawtooth is bright, triangle sits between square and sine. They are rendered band-limited, so they do not alias.' },
    ],
    why: [
      { h: 'Test speakers and headphones', x: 'Play a low tone to check a subwoofer, or a high one to find where your hearing or your speakers stop.' },
      { h: 'Tune instruments', x: '440 Hz is the standard A. Make it as long as you need.' },
      { h: 'A real file, not a web page', x: 'Download the WAV and use it in an editor, a video or a test rig.' },
    ],
    how: [
      { h: 'Set the frequency in Tone Generator.', x: 'Anything from 20 to 20,000 Hz.' },
      { h: 'Choose the waveform, length and volume.', x: 'Start quiet, especially with headphones on.' },
      { h: 'Press Make the tone and download the WAV.', x: 'Play it right away from the download list.' },
    ],
    faqs: [
      { q: 'Why can I not hear very high or very low tones?', a: 'Most adults hear up to about 15,000 to 17,000 Hz, and many small speakers cannot reproduce anything below about 80 Hz.' },
      { q: 'Is the frequency exact?', a: 'Yes, to within a tiny fraction of a hertz. The tone is computed at 44,100 samples per second by the browser\'s audio engine.' },
      { q: 'Can it play two tones at once?', a: 'No, one tone per file.' },
    ],
    entities: ['Sine wave', 'Square wave', 'Sawtooth wave', 'Hertz', 'A440 (pitch standard)'],
    keywords: ['tone generator', 'online tone generator', 'frequency generator', 'sine wave generator', '440 hz tone', 'test tone wav'],
    metaTitle: 'Tone Generator: Sine, Square and Sawtooth WAV',
    metaDescription: 'Generate a test tone from 20 Hz to 20 kHz as a sine, square, sawtooth or triangle wave and download it as WAV. Free and made in your browser.',
  },
  {
    slug: 'noise-generator',
    answer:
      'Noise Generator makes white, pink or brown noise of any length from 1 second to 30 minutes and saves it as a 44.1 kHz WAV file. Use it for sleep, focus, masking background chatter or testing audio gear. It is generated in your browser.',
    whatHeading: 'White, pink and brown noise: what is the difference?',
    what: [
      { term: 'White noise', definition: 'Equal energy at every frequency. It sounds like a bright hiss, similar to an untuned radio.' },
      { term: 'Pink noise', definition: 'Energy falls by half with each octave, so it sounds softer and more natural, like steady rain. It is made here with Paul Kellet\'s well-known filter.' },
      { term: 'Brown noise', definition: 'Energy falls even faster, leaving a deep rumble like a waterfall or the inside of a plane.' },
    ],
    why: [
      { h: 'Sleep and focus', x: 'Steady noise covers sudden sounds that would otherwise wake or distract you.' },
      { h: 'Test speakers and rooms', x: 'Pink noise is the standard signal for checking frequency balance.' },
      { h: 'Yours to keep', x: 'A real WAV file you can loop on any device, offline, with no app or account.' },
    ],
    how: [
      { h: 'Pick a colour in Noise Generator.', x: 'White, pink or brown.' },
      { h: 'Set the length and volume.', x: 'Up to 30 minutes. Most players can loop a shorter file without a gap.' },
      { h: 'Press Make the noise and download the WAV.', x: 'Ten minutes of noise is about 53 MB.' },
    ],
    faqs: [
      { q: 'Which colour is best for sleep?', a: 'It is personal. Many people find pink or brown noise more pleasant than white, because there is less harsh high-frequency hiss.' },
      { q: 'Will the file loop smoothly?', a: 'The ends fade in and out over 10 ms, so there is no click, though a tiny dip at the loop point is possible.' },
      { q: 'Is the noise truly random?', a: 'It comes from the browser\'s random number generator, which is more than random enough for listening and testing.' },
    ],
    entities: ['White noise', 'Pink noise', 'Brownian noise', 'Sound masking'],
    keywords: ['noise generator', 'white noise generator', 'pink noise', 'brown noise', 'white noise wav download', 'sleep noise'],
    metaTitle: 'Noise Generator: White, Pink and Brown Noise WAV',
    metaDescription: 'Generate white, pink or brown noise up to 30 minutes long and download it as WAV, for sleep, focus or testing. Free and made in your browser.',
  },
  {
    slug: 'video-frame-extractor',
    answer:
      'Video Frame Extractor saves still images from a video as PNG or JPG: either a set number of frames spread evenly through it, or one every few seconds, up to 300 at a time. It uses your browser\'s video player, so the file is never uploaded.',
    whatHeading: 'How are the frames chosen?',
    what: [
      {
        term: 'Evenly spread or every few seconds',
        definition:
          'A set number places each frame in the middle of an equal slice of the video, which skips black frames at the very start and end. Every few seconds takes the first frame at 0:00 and then one at each interval.',
      },
      { term: 'PNG or JPG', definition: 'PNG is lossless and larger, good for screenshots of text or graphics. JPG is much smaller and fine for photos and thumbnails.' },
    ],
    why: [
      { h: 'Thumbnails and storyboards', x: 'Pick the best still for a cover image, or lay out a scene shot by shot.' },
      { h: 'Grab a moment you paused on', x: 'Every image is full resolution unless you choose a smaller size.' },
      { h: 'Private and fast', x: 'The video is read in this tab, so there is no upload to wait for.' },
    ],
    how: [
      { h: 'Drop your video into Video Frame Extractor.', x: 'MP4 and WebM work almost everywhere.' },
      { h: 'Choose how many frames, or how often.', x: 'Then pick PNG or JPG and a size.' },
      { h: 'Press Extract the frames.', x: 'Preview them, then download one at a time or all as a ZIP.' },
    ],
    faqs: [
      { q: 'Can I get every single frame?', a: 'Not in this tool. The limit is 300 images per run, and browsers do not report the frame rate, so frames are picked by time.' },
      { q: 'Why does my video not open?', a: 'The browser must be able to play it. MKV, AVI and some HEVC files do not play in every browser; MP4 with H.264 is the safest.' },
      { q: 'Are the times in the file names exact?', a: 'They are the times the tool asked for. The browser shows the nearest frame, which is usually within one frame.' },
    ],
    entities: ['Video frame', 'Thumbnail', 'PNG', 'JPEG', 'MP4'],
    keywords: ['video frame extractor', 'extract frames from video', 'video to jpg', 'video to png', 'video screenshot', 'video thumbnail'],
    metaTitle: 'Video Frame Extractor: Save Video Frames as JPG or PNG',
    metaDescription: 'Save still frames from a video as PNG or JPG, spread evenly or one every few seconds, up to 300 at once. Free, and the video stays in your browser.',
  },
  {
    slug: 'video-to-gif',
    answer:
      'Video to GIF turns up to 15 seconds of a video into a looping animated GIF. Choose the start time, length, 5 to 15 frames per second and a width from 240 to 640 pixels. The GIF is encoded in your browser, so the video is never uploaded.',
    whatHeading: 'How is the GIF made?',
    what: [
      {
        term: 'Animated GIF',
        definition:
          'A GIF is a series of pictures shown in turn, each limited to 256 colours, with no sound. It plays automatically and loops almost anywhere, which is why it is still used for reactions, demos and email.',
      },
      {
        term: 'Colours and dithering',
        definition:
          'Each frame is mapped onto a fixed palette of 252 colours. Dithering mixes neighbouring colours in a fine pattern so gradients look smooth instead of banded, at the cost of a slightly larger file.',
      },
    ],
    why: [
      { h: 'Share a moment anywhere', x: 'GIFs play inline in chats, documents, slides and README files where video often does not.' },
      { h: 'Control the file size', x: 'Width, frame rate and length are the three things that decide size. The note under the result shows the final size.' },
      { h: 'Nothing uploaded', x: 'The frames are captured and encoded in this tab.' },
    ],
    how: [
      { h: 'Drop your video into Video to GIF.', x: 'MP4 and WebM work almost everywhere.' },
      { h: 'Set the start and length.', x: 'Write the start in seconds or as minutes:seconds. The length can be up to 15 seconds.' },
      { h: 'Choose frames per second and width.', x: '10 fps at 400 px wide is a good balance of smoothness and size.' },
      { h: 'Press Make the GIF and download it.', x: 'The preview shows it playing.' },
    ],
    faqs: [
      { q: 'Why is my GIF so large?', a: 'GIF compresses moving images poorly. Lower the width, the frame rate or the length; halving the width makes the file roughly four times smaller.' },
      { q: 'Does the GIF keep the sound?', a: 'No. The GIF format cannot hold sound.' },
      { q: 'Why do the colours look a little different?', a: 'GIF allows 256 colours per frame, and this tool uses one fixed palette for every frame. Skin tones and smooth skies show it most; dithering helps.' },
    ],
    entities: ['GIF', 'Animated GIF', 'Dither', 'Frame rate', 'MP4'],
    keywords: ['video to gif', 'mp4 to gif', 'gif maker', 'convert video to gif', 'make a gif from video', 'webm to gif'],
    metaTitle: 'Video to GIF: Make a Looping GIF from a Video',
    metaDescription: 'Turn up to 15 seconds of an MP4 or WebM video into a looping GIF. Choose start, length, frame rate and width. Free, made in your browser.',
  },
  {
    slug: 'media-info',
    answer:
      'Media Info shows the details of an audio or video file: duration, picture size and aspect ratio, the container read from the file itself, estimated bitrate, and for audio the channels, peak level and, where the header states it, the sample rate. Nothing is uploaded.',
    whatHeading: 'What do the details mean?',
    what: [
      { term: 'Container', definition: 'The file format wrapping the tracks, such as MP4, WebM, WAV or MP3. It is read from the first bytes of the file, so a renamed file is still identified correctly.' },
      { term: 'Estimated bitrate', definition: 'File size divided by duration. It covers every track plus the container, so for a video it is the picture and sound together.' },
    ],
    why: [
      { h: 'Check a file before you send it', x: 'Confirm the length and resolution a platform asks for without opening an editor.' },
      { h: 'Spot a mislabelled file', x: 'A .mp3 that is really an M4A, or a video with no sound track, shows up straight away.' },
      { h: 'Private', x: 'The file is inspected in this tab and never uploaded.' },
    ],
    how: [
      { h: 'Drop a file into Media Info.', x: 'Audio or video. Sound is analysed for files up to 200 MB.' },
      { h: 'Press Read the details.', x: 'Each line can be copied on its own.' },
      { h: 'Use the numbers.', x: 'Change what you need with the [Audio to WAV Converter](/tools/audio-converter) or [Video to GIF](/tools/video-to-gif).' },
    ],
    faqs: [
      { q: 'Why is the frame rate or codec not shown?', a: 'Browsers do not tell web pages the frame rate or codec names, and guessing would be unreliable, so they are left out.' },
      { q: 'Why is the sample rate missing for some files?', a: 'It is read from the file header for WAV, FLAC, MP3, Ogg Vorbis and Opus. MP4 and M4A store it in a deeper structure this tool does not read.' },
      { q: 'What does peak level mean?', a: 'The loudest single moment in the sound, in dBFS. 0 dBFS is the maximum a digital file can hold; -1 dBFS or lower leaves safe headroom.' },
    ],
    entities: ['Container format', 'Bit rate', 'Display resolution', 'Sampling (signal processing)'],
    keywords: ['media info', 'video info online', 'check video resolution', 'audio file info', 'video bitrate checker', 'file duration'],
    metaTitle: 'Media Info: Duration, Resolution and Bitrate of a File',
    metaDescription: 'See the duration, resolution, container, bitrate, channels and sample rate of an audio or video file. Free, and the file never leaves your browser.',
  },
  {
    slug: 'audio-waveform-image',
    answer:
      'Audio Waveform Image draws the waveform of an audio file as a PNG picture, in rounded bars or as a solid wave. Choose the width, height, colours and a transparent background, and scale it to fill the height. The audio is decoded in your browser.',
    whatHeading: 'What does a waveform show?',
    what: [
      {
        term: 'Waveform',
        definition:
          'A picture of loudness over time. Each bar or column covers a short slice of the audio and is as tall as the loudest moment in that slice, so speech shows as clusters, music as a dense band, and silence as a flat line.',
      },
    ],
    why: [
      { h: 'Artwork for podcasts and music', x: 'A waveform is a simple, recognisable graphic for episode covers, social posts and merch.' },
      { h: 'See a recording at a glance', x: 'Spot silences, clipping and quiet sections before you edit.' },
      { h: 'Transparent PNG', x: 'Drop it straight onto a design in any colour.' },
    ],
    how: [
      { h: 'Drop your file into Audio Waveform Image.', x: 'Any format your browser can play.' },
      { h: 'Set the size, style and colours.', x: 'Tick Transparent background for overlays.' },
      { h: 'Press Draw the waveform and download the PNG.', x: 'Change a colour and draw it again if you like.' },
    ],
    faqs: [
      { q: 'Can I get an SVG instead?', a: 'Not here. The output is a PNG up to 4,000 pixels wide, sharp enough for print at moderate sizes.' },
      { q: 'Are stereo channels drawn separately?', a: 'No. Channels are mixed together and drawn as one wave.' },
      DECODE_FAQ,
    ],
    entities: ['Waveform', 'Podcast', 'PNG', 'Audio visualization'],
    keywords: ['audio waveform image', 'waveform generator', 'sound wave image', 'waveform png', 'audio to waveform', 'podcast waveform'],
    metaTitle: 'Audio Waveform Image: Turn Sound into a PNG',
    metaDescription: 'Draw the waveform of any audio file as a PNG, in bars or a solid wave, with your own size and colours or a transparent background. Free and private.',
  },
]
