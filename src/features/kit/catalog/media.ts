import type { ToolMeta } from '../../pdf/toolsMeta'

// Listing only. Logic lives in specs/media.ts.
const AUDIO = 'audio/*,.mp3,.wav,.ogg,.oga,.opus,.flac,.m4a,.aac,.aif,.aiff,.caf,.weba,.webm'
const VIDEO = 'video/*,.mp4,.m4v,.mov,.webm,.mkv,.ogv'

const t = (slug: string, name: string, short: string, description: string, icon: string, accept: string, tags: string[], multiple = false): ToolMeta => ({
  slug,
  name,
  short,
  description,
  icon,
  category: 'media',
  status: 'real',
  accept,
  ...(multiple ? { multiple } : {}),
  custom: 'kit',
  tags,
})

const TOOLS: ToolMeta[] = [
  t('audio-converter', 'Audio to WAV Converter', 'Any audio to 16-bit WAV', 'Convert MP3, M4A, Ogg, FLAC and other audio your browser can play into uncompressed 16-bit WAV, with optional sample rate and mono.', 'WAV', AUDIO, ['mp3 to wav', 'm4a to wav', 'flac to wav', 'ogg to wav', 'convert audio', 'wav converter'], true),
  t('audio-trimmer', 'Audio Trimmer', 'Cut a clip, add fades', 'Cut a section out of an audio file by start and end time, with optional fade in and fade out, and save it as WAV.', 'Cut', AUDIO, ['cut audio', 'trim mp3', 'audio cutter', 'ringtone maker', 'fade in fade out']),
  t('audio-volume-booster', 'Audio Volume Booster', 'Louder or quieter, no clipping', 'Raise or lower the volume of an audio file by up to 12 dB, or normalise it, with a limiter so the result never clips.', 'dB', AUDIO, ['increase volume', 'make audio louder', 'normalize audio', 'amplify mp3', 'volume booster']),
  t('reverse-audio', 'Reverse Audio', 'Play a sound backwards', 'Reverse any audio file so it plays backwards, and save the result as WAV.', 'Rev', AUDIO, ['backwards audio', 'reverse mp3', 'reverse sound', 'play backwards']),
  t('audio-speed-changer', 'Audio Speed Changer', '0.5x to 2x, pitch follows', 'Speed audio up or slow it down between half and double speed. The pitch changes with the speed, like a tape.', 'Spd', AUDIO, ['speed up audio', 'slow down audio', 'nightcore', 'change tempo', 'audio speed']),
  t('extract-audio-from-video', 'Extract Audio from Video', 'Video sound track to WAV', 'Pull the sound track out of an MP4, WebM or MOV video and save it as a WAV file, in your browser.', 'Aud', VIDEO, ['video to audio', 'mp4 to wav', 'rip audio', 'get sound from video', 'video to wav']),
  t('tone-generator', 'Tone Generator', 'Sine, square, saw, triangle', 'Make a test tone at any frequency from 20 Hz to 20 kHz as a WAV file, as a sine, square, sawtooth or triangle wave.', 'Hz', '', ['test tone', 'frequency generator', 'sine wave', '440 hz', 'hearing test tone']),
  t('noise-generator', 'Noise Generator', 'White, pink or brown noise', 'Generate white, pink or brown noise of any length up to 30 minutes as a WAV file, for sleep, focus or testing.', 'Nz', '', ['white noise', 'pink noise', 'brown noise', 'sleep sound', 'static noise']),
  t('video-frame-extractor', 'Video Frame Extractor', 'Save stills as PNG or JPG', 'Save still frames from a video as PNG or JPG images, either a set number spread evenly or one every few seconds.', 'Frm', VIDEO, ['video to images', 'video to jpg', 'screenshot video', 'extract frames', 'thumbnail from video']),
  t('video-to-gif', 'Video to GIF', 'Short looping GIF from a clip', 'Turn up to 15 seconds of a video into a looping animated GIF, with your choice of start, frame rate and width.', 'GIF', VIDEO, ['mp4 to gif', 'gif maker', 'make a gif', 'animated gif', 'webm to gif']),
  t('media-info', 'Media Info', 'Duration, size, bitrate', 'See the duration, picture size, container, estimated bitrate, sample rate and channels of an audio or video file.', 'i', `${AUDIO},${VIDEO}`, ['video info', 'audio info', 'file duration', 'bitrate', 'metadata viewer', 'resolution checker']),
  t('audio-waveform-image', 'Audio Waveform Image', 'Draw a sound wave as PNG', 'Draw the waveform of an audio file as a PNG image, with your own size, colours and bar style.', 'Wv', AUDIO, ['waveform generator', 'sound wave image', 'audio visualizer', 'waveform png', 'podcast waveform']),
]

export default TOOLS
