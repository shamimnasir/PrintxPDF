import type { ToolMeta } from '../../pdf/toolsMeta'

// Listing only: name, one-line summary, description and search words. Logic lives in specs/image.ts.
// Image Converter and Compress Image are older bespoke tools listed in toolsMeta, not here.
const ACCEPT = 'image/*,.heic,.heif'

const t = (slug: string, name: string, short: string, description: string, icon: string, tags: string[], multiple = true, accept = ACCEPT): ToolMeta => ({
  slug,
  name,
  short,
  description,
  icon,
  category: 'image',
  status: 'real',
  accept,
  multiple,
  custom: 'kit',
  tags,
})

const TOOLS: ToolMeta[] = [
  t('image-resizer', 'Image Resizer', 'Exact width, height or percent', 'Resize photos to an exact width, height or percentage, or fit them into a box, with sharp high-quality downscaling. Handles a whole batch at once.', '↔', ['resize image', 'resize photo', 'change image size', 'scale image', 'image dimensions', 'make image smaller', 'pixels']),
  t('crop-image', 'Crop Image', 'Square, 16:9, 4:5 or free', 'Crop pictures to a square, 16:9, 4:5 and other common shapes, or to an exact box in pixels or percent. Works on many images at once.', '⌗', ['crop photo', 'square crop', 'aspect ratio', 'instagram crop', 'trim image', 'cut image']),
  t('rotate-flip-image', 'Rotate and Flip Image', 'Turn, straighten or mirror', 'Rotate images by 90 or 180 degrees or any angle to straighten a horizon, and flip them horizontally or vertically.', '⟳', ['rotate image', 'flip image', 'mirror image', 'straighten photo', 'turn picture', 'upside down']),
  t('add-text-to-image', 'Add Text to Image', 'Captions on photos', 'Write a caption or title on a photo, placed at any of nine points, with your choice of font, colour, outline and opacity.', 'T+', ['caption', 'text on photo', 'write on image', 'meme text', 'title on picture', 'label image']),
  t('image-watermark', 'Watermark Image', 'Tiled or single text mark', 'Stamp a text watermark across photos, tiled over the whole picture or placed once, with adjustable opacity, angle and size.', '©', ['watermark photo', 'copyright image', 'protect photo', 'stamp image', 'logo text', 'proof watermark']),
  t('image-filters', 'Image Filters', 'Grayscale, sepia, duotone', 'Apply grayscale, sepia, vintage, duotone, posterize and other filters, then fine-tune brightness, contrast, saturation, blur and sharpness.', 'Fx', ['black and white', 'grayscale', 'sepia', 'photo effects', 'sharpen image', 'brightness contrast', 'duotone', 'invert colors']),
  t('pixelate-image', 'Pixelate Image', 'Big blocky pixels', 'Turn a picture into large square blocks of colour, for a retro look or to make details unreadable.', '▦', ['pixel art', 'mosaic', 'censor image', 'pixelate photo', '8 bit']),
  t('blur-image', 'Blur Image', 'Soft blur, any strength', 'Blur a whole image evenly, from a gentle softening to a strong frosted background.', '◌', ['blur photo', 'gaussian blur', 'soft focus', 'background blur', 'defocus']),
  t('round-corners', 'Round Image Corners', 'Rounded or pill-shaped PNG', 'Give images rounded corners with smooth, anti-aliased edges and save them as transparent PNG or WebP.', '▢', ['rounded corners', 'round image', 'border radius', 'app icon corners', 'transparent png']),
  t('circle-crop-image', 'Circle Crop Image', 'Round profile pictures', 'Crop a photo into a circle with a transparent background, ready for a profile picture or avatar, with an optional ring.', '◯', ['circle crop', 'round profile picture', 'avatar maker', 'circular image', 'crop to circle']),
  t('add-border-to-image', 'Add Border to Image', 'Frame photos with colour', 'Put a solid border around photos, in pixels or as a share of the image, with an optional second inner band.', '▣', ['photo border', 'frame image', 'image padding', 'add margin', 'white border']),
  t('image-to-base64', 'Image to Base64', 'Data URL, <img> or CSS', 'Encode an image as a base64 data URL, ready to paste as an HTML img tag, a CSS background or Markdown.', 'B64', ['base64 encode', 'data uri', 'data url', 'embed image', 'inline image', 'image to text'], false),
  t('base64-to-image', 'Base64 to Image', 'Decode a data URL to a file', 'Paste a base64 string or data URL and get the image back as a file you can preview and download.', '64→', ['base64 decode', 'data uri to image', 'data url to png', 'decode image', 'base64 to png'], false, ''),
  t('favicon-generator', 'Favicon Generator', 'favicon.ico and app icons', 'Turn one logo into favicon.ico, an Apple touch icon, Android icons and a web manifest, plus the HTML to paste.', '★', ['favicon', 'favicon ico', 'apple touch icon', 'site icon', 'web manifest', 'pwa icons'], false),
  t('color-palette-extractor', 'Color Palette Extractor', 'Main colours from a photo', 'Find the 5 to 12 main colours in an image and copy them as hex codes or CSS variables.', '◐', ['color palette', 'colour picker from image', 'dominant colors', 'hex codes from image', 'color scheme'], false),
  t('image-to-ascii', 'Image to ASCII Art', 'Pictures made of characters', 'Turn a picture into ASCII art at the width you choose, with several character sets and an inverted mode for dark backgrounds.', '#@', ['ascii art', 'text art', 'image to text art', 'ascii generator', 'character art'], false),
  t('image-collage', 'Image Collage Maker', 'Several photos, one image', 'Join several images into one: side by side, stacked, or in a grid, with even gaps and a background colour.', '▤', ['collage', 'combine images', 'merge photos', 'photo grid', 'side by side', 'stitch images']),
  t('split-image', 'Split Image', 'Grid tiles and carousels', 'Cut an image into a grid of equal tiles, such as three slides for a seamless carousel post.', '⊞', ['split photo', 'image grid', 'instagram carousel', 'slice image', 'tile image', 'panorama split']),
  t('remove-white-background', 'Remove White Background', 'White to transparent PNG', 'Make the white or near-white background of a logo, signature or product shot transparent. Colour based, not AI.', '⬚', ['transparent background', 'remove white', 'logo transparent', 'signature png', 'make background transparent']),
  t('image-info', 'Image Info', 'Size, type, ratio, colours', 'See an image\'s pixel dimensions, megapixels, aspect ratio, real file type, file size, transparency and average colour.', 'i', ['image size', 'image dimensions', 'photo resolution', 'check image', 'file type', 'aspect ratio checker']),
  t('photo-to-sketch', 'Photo to Sketch', 'Pencil drawing effect', 'Turn a photo into a pencil sketch, with control over how fine and how dark the lines are.', '✎', ['pencil sketch', 'drawing effect', 'sketch filter', 'photo to drawing', 'line art']),
]

export default TOOLS
