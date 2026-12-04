import type { ToolContent } from '../types'

// Page copy for the image kit tools (logic in src/features/kit/specs/image.ts). Every claim here
// should match the code: limits, defaults and what each tool does not do.

const PRIVATE = { h: 'Your photos stay on your device', x: 'Decoding, editing and saving all happen in this browser tab. Nothing is uploaded, so private or unreleased pictures never reach a server.' }
const EXIF_FAQ = {
  q: 'Is the photo metadata kept?',
  a: 'No. The image is redrawn and saved fresh, so camera details, dates and GPS location stored in the original are not copied over. The rotation flag is applied first, so the picture still comes out the right way up.',
}

export const CONTENT: ToolContent[] = [
  {
    slug: 'image-resizer',
    answer:
      'Image Resizer changes photos to an exact width, height or percentage, or fits them into a box by fitting, filling or stretching. Large reductions are done in halving steps for a sharper result. It handles JPG, PNG, WebP and iPhone HEIC files in batches, entirely in your browser.',
    whatHeading: 'How does resizing an image work?',
    what: [
      {
        term: 'Width, height or percentage',
        definition:
          'Give one side and the other follows, so the picture keeps its proportions. A percentage scales both sides at once, which suits a batch of photos of different sizes.',
      },
      {
        term: 'Fit, fill or stretch',
        definition:
          'With both a width and a height, fit keeps the whole picture inside the box, fill covers the box and crops the overflow from the centre, and stretch forces the exact size even if faces look squashed.',
      },
    ],
    why: [
      { h: 'Meet upload limits', x: 'Forms, marketplaces and email often cap the pixel size. Set the exact width they ask for and every photo in the batch matches.' },
      { h: 'Sharper small copies', x: 'Shrinking in halving steps keeps fine detail such as text and hair from turning jagged, which a single big jump often does.' },
      PRIVATE,
    ],
    how: [
      { h: 'Add your pictures to Image Resizer.', x: 'Drop one image or many. JPG, PNG, WebP, GIF, BMP and HEIC are accepted.' },
      { h: 'Choose how to resize.', x: 'Pick width, height, both or percentage and type the size. Leave "Never make an image larger" ticked unless you really need enlargement.' },
      { h: 'Pick a format and download.', x: 'Keep the original format or switch to PNG, JPG or WebP, press Resize images, then save each file or all of them as a ZIP.' },
    ],
    faqs: [
      { q: 'Will resizing make my file smaller?', a: 'Fewer pixels almost always means a smaller file. To cut the file size further without changing the dimensions, use [Compress Image](/tools/compress-image).' },
      { q: 'Can it make a small image bigger?', a: 'Yes if you untick "Never make an image larger", but enlarging only spreads the existing detail over more pixels. It cannot add detail that was never captured.' },
      { q: 'What is the largest size it can make?', a: 'Up to 16,384 pixels on a side, which is the limit most browsers set for drawing. Very large results may still fail on phones with little memory.' },
      EXIF_FAQ,
    ],
    entities: ['Image resizing', 'Aspect ratio', 'Pixel dimensions', 'HEIC', 'JPEG'],
    keywords: ['image resizer', 'resize image to exact size', 'resize photo by width', 'batch resize images', 'resize image by percentage', 'resize heic'],
    metaTitle: 'Image Resizer: Exact Width, Height or Percent',
    metaDescription: 'Resize JPG, PNG, WebP and HEIC images to an exact width, height or percentage, or fit, fill or stretch to a box. Batch resize, free and private.',
  },
  {
    slug: 'crop-image',
    answer:
      'Crop Image cuts pictures to a square, 16:9, 4:5, 9:16 and other common shapes, keeping the centre, top, bottom, left or right. Or set an exact box in pixels or percent. It crops a whole batch the same way, in your browser.',
    whatHeading: 'What is an aspect ratio?',
    what: [
      {
        term: 'Aspect ratio',
        definition:
          'The shape of a picture written as width to height. 1:1 is square, 16:9 is a widescreen video frame, 4:5 is a tall feed post and 9:16 fills a phone screen for stories and reels.',
      },
      {
        term: 'Anchor',
        definition:
          'When a shape is chosen, the tool cuts the largest box of that shape that fits. The anchor decides which part survives: the centre, or one of the four sides.',
      },
    ],
    why: [
      { h: 'The right shape for every platform', x: 'Social networks crop awkwardly on their own. Crop first and you decide what stays in frame.' },
      { h: 'Same crop for a whole set', x: 'Product photos and team headshots look tidy when they share one shape. Drop them all in and crop them in one go.' },
      PRIVATE,
    ],
    how: [
      { h: 'Add images to Crop Image.', x: 'Drop one picture or a batch, including HEIC photos from an iPhone.' },
      { h: 'Choose a shape and which part to keep.', x: 'Pick 1:1, 16:9, 4:5 and so on with an anchor, or choose Free and type the box position and size in pixels or percent.' },
      { h: 'Crop and download.', x: 'Press Crop images and save the files one by one or as a ZIP.' },
    ],
    faqs: [
      { q: 'Can I drag a box to crop by hand?', a: 'Not here. This tool crops by shape and anchor, or by numbers in the Free mode, which is what makes batch cropping consistent.' },
      { q: 'Does cropping lower the quality?', a: 'The kept pixels are not resampled. Saving as PNG keeps them exactly; JPG and WebP apply the quality you choose.' },
      { q: 'What if my free box runs past the edge?', a: 'It is trimmed to the image. A box that starts outside the picture is refused with a message rather than producing an empty file.' },
    ],
    entities: ['Aspect ratio', 'Cropping', 'Instagram', 'Widescreen 16:9', 'Square image'],
    keywords: ['crop image', 'crop image to square', 'crop photo 16:9', 'crop image 4:5', 'batch crop images', 'crop picture online'],
    metaTitle: 'Crop Image to Square, 16:9, 4:5 or Exact Pixels',
    metaDescription: 'Crop photos to 1:1, 16:9, 4:5, 9:16 and more, choosing which part to keep, or to an exact box in pixels or percent. Batch crop in your browser.',
  },
  {
    slug: 'rotate-flip-image',
    answer:
      'Rotate and Flip Image turns pictures by 90, 180 or 270 degrees, or by any angle to straighten a tilted horizon, and mirrors them horizontally or vertically. Tilted images can keep transparent corners or get a fill colour. Everything runs in your browser.',
    whatHeading: 'Rotating versus flipping',
    what: [
      { term: 'Rotate', definition: 'Turns the picture around its centre. Quarter turns swap the width and height without losing any pixels; other angles make the canvas larger so nothing is cut off.' },
      { term: 'Flip', definition: 'Mirrors the picture. A horizontal flip swaps left and right, like a selfie camera; a vertical flip turns it upside down without rotating.' },
    ],
    why: [
      { h: 'Fix sideways photos', x: 'Some apps ignore the camera rotation flag. Saving a rotated copy bakes the right orientation into the pixels so it shows correctly everywhere.' },
      { h: 'Straighten a horizon', x: 'Enter a small angle such as 1.5 degrees to level a sea or a skyline, then crop away the corners.' },
      PRIVATE,
    ],
    how: [
      { h: 'Add images to Rotate and Flip Image.', x: 'One picture or many; the same turn is applied to each.' },
      { h: 'Choose a rotation and any flips.', x: 'Pick a quarter turn or Any angle, and tick the horizontal or vertical flip if you need a mirror image.' },
      { h: 'Save the result.', x: 'Press Rotate and flip and download the files or a ZIP.' },
    ],
    faqs: [
      { q: 'Why is my tilted image bigger than the original?', a: 'A turned rectangle needs a larger box to fit inside. The extra corners are transparent, or filled with your background colour, so you can crop them off afterwards with [Crop Image](/tools/crop-image).' },
      { q: 'Does rotating by 90 degrees lose quality?', a: 'No pixels are blended in a quarter turn. Saving as PNG keeps them exact; JPG re-encodes at the quality you set.' },
      EXIF_FAQ,
    ],
    entities: ['Image rotation', 'Mirror image', 'EXIF orientation', 'Horizon', 'Degrees'],
    keywords: ['rotate image', 'flip image', 'mirror image online', 'straighten photo', 'rotate picture 90 degrees', 'flip photo horizontally'],
    metaTitle: 'Rotate and Flip Image: Any Angle, Mirror or Upside Down',
    metaDescription: 'Rotate images 90, 180 or any angle, straighten a tilted horizon, and flip them horizontally or vertically. Batch processing, free and private.',
  },
  {
    slug: 'add-text-to-image',
    answer:
      'Add Text to Image writes a caption or title onto your photos at any of nine positions. Choose the font, size, colour, opacity and an outline that keeps text readable on busy backgrounds. Several lines and batches work, and it all runs in your browser.',
    whatHeading: 'What can you set?',
    what: [
      { term: 'Position', definition: 'Nine points: the four corners, the middle of each edge and the centre, with an adjustable distance from the edge.' },
      { term: 'Size and outline', definition: 'Text size is a share of the image width, so the caption looks the same on a small and a large photo. The outline is a stroke around each letter, sized as a share of the text.' },
    ],
    why: [
      { h: 'Readable on any photo', x: 'White text with a dark outline stays legible over sky, snow and crowds alike.' },
      { h: 'One caption, many pictures', x: 'Label a whole set of event photos or product shots at once, in the same spot and style.' },
      PRIVATE,
    ],
    how: [
      { h: 'Add your photos to Add Text to Image.', x: 'Drop one or more pictures.' },
      { h: 'Type the text and style it.', x: 'Press Enter for a new line, then pick a position, font, size, colour, outline and opacity.' },
      { h: 'Add the text and download.', x: 'Press Add the text and save the captioned images.' },
    ],
    faqs: [
      { q: 'Which fonts can I use?', a: 'Common fonts that ship with most computers and phones, such as Arial, Georgia, Times New Roman, Verdana, Courier New and Impact. If a device lacks one, a similar font is used.' },
      { q: 'Can I drag the text around?', a: 'No. Placement uses the nine-point grid and the edge distance, which keeps it identical across a batch.' },
      { q: 'Can I add emoji?', a: 'Yes, if the device has an emoji font, which almost all do. They are drawn in colour where the system supports it.' },
    ],
    entities: ['Caption', 'Typography', 'Text outline', 'Web-safe fonts', 'Meme'],
    keywords: ['add text to image', 'write text on photo', 'caption photo online', 'text on picture', 'add words to image', 'put text on photo'],
    metaTitle: 'Add Text to Image: Captions on Photos, Free',
    metaDescription: 'Write captions and titles on photos at nine positions, with font, size, colour, outline and opacity controls. Works in batches, free and private.',
  },
  {
    slug: 'image-watermark',
    answer:
      'Watermark Image stamps a text mark such as your name or "DRAFT" over photos, either tiled across the whole picture or placed once in a corner. Opacity, angle, size, spacing, colour and font are adjustable, and it processes batches in your browser.',
    whatHeading: 'Tiled or single watermark?',
    what: [
      { term: 'Tiled', definition: 'The text repeats in a staggered pattern over the entire image at the angle you choose. It is far harder to crop out or paint over.' },
      { term: 'Single', definition: 'One mark at a chosen corner, edge or the centre. Less intrusive, and suited to signing finished work.' },
    ],
    why: [
      { h: 'Discourage reuse of proofs', x: 'Photographers and designers can send previews that are obviously not the final files.' },
      { h: 'Brand a whole set at once', x: 'Mark every image in a shoot or catalogue in one pass, with the same look.' },
      PRIVATE,
    ],
    how: [
      { h: 'Add your images to Watermark Image.', x: 'Drop one picture or a batch.' },
      { h: 'Type the watermark and set its look.', x: 'Choose tiled or single, then adjust opacity, angle, size, spacing, colour and font.' },
      { h: 'Apply and download.', x: 'Press Add watermark and save the files or a ZIP.' },
    ],
    faqs: [
      { q: 'Can I use a logo image as the watermark?', a: 'Not in this tool; it places text. Symbols such as © work fine inside the text.' },
      { q: 'Can a watermark be removed?', a: 'Any visible watermark can be edited out with enough effort. A tiled mark at moderate opacity makes that much more work than a small corner mark.' },
      { q: 'Is there a PDF version?', a: 'Yes. To watermark the pages of a PDF, use [Add Watermark](/tools/add-watermark).' },
    ],
    entities: ['Watermark', 'Copyright', 'Photo proof', 'Opacity', 'Branding'],
    keywords: ['watermark image', 'add watermark to photo', 'tiled watermark', 'copyright watermark', 'batch watermark photos', 'text watermark'],
    metaTitle: 'Watermark Image: Tiled or Single Text Mark',
    metaDescription: 'Add a text watermark to photos, tiled across the image or placed once, with opacity, angle, size and colour controls. Batch, free and private.',
  },
  {
    slug: 'image-filters',
    answer:
      'Image Filters applies grayscale, sepia, vintage, warm, cool, high contrast, invert, black and white threshold, posterize and duotone looks, then fine-tunes brightness, contrast, saturation, blur and sharpness. It processes batches of photos in your browser, with nothing uploaded.',
    whatHeading: 'What do the filters do?',
    what: [
      { term: 'Grayscale and threshold', definition: 'Grayscale weighs red, green and blue by how bright they look to the eye (the Rec. 709 formula). Threshold goes further and makes every pixel pure black or pure white.' },
      { term: 'Duotone and posterize', definition: 'Duotone maps shadows to one colour and highlights to another. Posterize cuts each colour channel down to a few levels for a flat, printed look.' },
      { term: 'Sharpen', definition: 'A 3 by 3 sharpening filter that increases contrast between neighbouring pixels, making edges crisper. Too much adds halos.' },
    ],
    why: [
      { h: 'Consistent look across a set', x: 'Apply one filter and the same adjustments to a whole batch of photos for a gallery or a feed.' },
      { h: 'Print-ready black and white', x: 'Threshold turns scans of drawings and signatures into clean black ink on white.' },
      PRIVATE,
    ],
    how: [
      { h: 'Add photos to Image Filters.', x: 'Drop one image or many.' },
      { h: 'Choose a filter and adjust.', x: 'Pick a preset, then move brightness, contrast, saturation, blur or sharpen. Duotone, threshold and posterize show their own settings.' },
      { h: 'Apply and download.', x: 'Press Apply filters and save the results.' },
    ],
    faqs: [
      { q: 'Is there a live preview?', a: 'The result is shown after you press Apply filters. Change a setting and press it again to compare.' },
      { q: 'In what order are the effects applied?', a: 'The preset first, then brightness, contrast and saturation, then blur, then sharpen.' },
      { q: 'Does it keep transparency?', a: 'Yes, filters leave the alpha channel alone. Save as PNG or WebP to keep it; JPG fills transparent areas with your background colour.' },
    ],
    entities: ['Grayscale', 'Sepia', 'Duotone', 'Posterization', 'Unsharp masking'],
    keywords: ['image filters', 'black and white photo', 'sepia filter', 'duotone generator', 'sharpen image online', 'adjust brightness contrast'],
    metaTitle: 'Image Filters: Grayscale, Sepia, Duotone, Sharpen',
    metaDescription: 'Apply grayscale, sepia, vintage, duotone, posterize and threshold filters, and adjust brightness, contrast, saturation, blur and sharpness. Free.',
  },
  {
    slug: 'pixelate-image',
    answer:
      'Pixelate Image turns a picture into large square blocks of colour, from a subtle retro look to blocks that make faces and text unreadable. Each block takes the average colour of the pixels it covers. Choose a block size from 2 to 100 pixels.',
    whatHeading: 'What is pixelation?',
    what: [{ term: 'Pixelation', definition: 'Replacing each square of pixels with one flat colour, the average of that square. Bigger squares hide more detail.' }],
    why: [
      { h: 'Retro and pixel-art style', x: 'Small blocks give photos an 8-bit game look.' },
      { h: 'Hide details before sharing', x: 'Large blocks over a whole screenshot can make text unreadable at a glance.' },
      PRIVATE,
    ],
    how: [
      { h: 'Add images to Pixelate Image.', x: 'Drop one or more pictures.' },
      { h: 'Set the block size.', x: 'Drag the slider: 8 to 16 pixels for a retro look, larger to obscure detail.' },
      { h: 'Pixelate and download.', x: 'Press Pixelate and save the files.' },
    ],
    faqs: [
      { q: 'Can I pixelate just one area, like a face?', a: 'No, this tool pixelates the whole image. For hiding information in documents, a black box is safer: see [Redact PDF](/tools/redact-pdf).' },
      { q: 'Is pixelation a safe way to hide text?', a: 'Not always. Small blocks over short text such as numbers can sometimes be reversed. Use large blocks, or cover the text with a solid box.' },
      { q: 'Does it work with transparent images?', a: 'Yes. Transparent areas are averaged by their opacity, so edges stay clean.' },
    ],
    entities: ['Pixelation', 'Pixel art', 'Mosaic', 'Censorship', '8-bit'],
    keywords: ['pixelate image', 'pixelate photo', 'pixel art converter', 'mosaic effect', 'blur with pixels', 'censor image'],
    metaTitle: 'Pixelate Image: Blocky Pixel Effect Online',
    metaDescription: 'Pixelate photos into big square blocks for a retro look or to obscure detail. Choose the block size, process batches, free and in your browser.',
  },
  {
    slug: 'blur-image',
    answer:
      'Blur Image softens a whole picture evenly, from a gentle smoothing to a heavy frosted look, with a strength from 1 to 60 pixels. It uses a Gaussian-style blur that keeps transparent edges clean, and works on batches of photos in your browser.',
    whatHeading: 'What kind of blur is it?',
    what: [{ term: 'Gaussian-style blur', definition: 'Three quick box blurs in a row, which closely match a true Gaussian blur. Each pixel becomes a weighted mix of its neighbours, nearest counting most.' }],
    why: [
      { h: 'Backgrounds for text', x: 'A blurred photo behind a headline or a slide keeps the mood without fighting the words.' },
      { h: 'Soften noise', x: 'A light blur hides grain and compression blocks in low-quality images.' },
      PRIVATE,
    ],
    how: [
      { h: 'Add images to Blur Image.', x: 'Drop one or more pictures.' },
      { h: 'Choose the strength.', x: 'Small values soften, values above 20 make the picture abstract.' },
      { h: 'Blur and download.', x: 'Press Blur and save the results.' },
    ],
    faqs: [
      { q: 'Can I blur only the background or one area?', a: 'No. The whole image is blurred evenly; there is no subject detection or brush.' },
      { q: 'Can a blur be undone?', a: 'Not reliably. Blurring throws detail away, so keep your original.' },
      { q: 'Why does a big blur take a moment?', a: 'Every pixel is mixed with many neighbours. On a large photo that is millions of sums, done on your own device.' },
    ],
    entities: ['Gaussian blur', 'Box blur', 'Image smoothing', 'Bokeh', 'Background'],
    keywords: ['blur image', 'blur photo online', 'gaussian blur image', 'soften picture', 'frosted background', 'blur picture'],
    metaTitle: 'Blur Image Online: Gaussian Blur, Any Strength',
    metaDescription: 'Blur a whole photo evenly with a smooth Gaussian-style blur from 1 to 60 pixels. Keeps transparent edges clean. Batch, free, nothing uploaded.',
  },
  {
    slug: 'round-corners',
    answer:
      'Round Image Corners gives pictures rounded corners with smooth, anti-aliased edges and saves them with a transparent background as PNG or WebP. Set the radius in pixels or as a percentage of the shorter side; 50% makes a circle or a pill shape.',
    whatHeading: 'How is the radius measured?',
    what: [{ term: 'Corner radius', definition: 'The size of the circle that rounds each corner. In percent it scales with the picture, so a batch of different sizes gets the same look.' }],
    why: [
      { h: 'App icons and cards', x: 'Rounded images match modern interfaces, slides and social cards.' },
      { h: 'Smooth edges', x: 'Corner pixels are partly transparent according to how much of each the curve covers, so edges do not look jagged.' },
      PRIVATE,
    ],
    how: [
      { h: 'Add images to Round Image Corners.', x: 'Drop one or more pictures.' },
      { h: 'Set the radius.', x: 'Choose percent or pixels and type the size.' },
      { h: 'Round and download.', x: 'Press Round the corners and save the transparent PNG or WebP files.' },
    ],
    faqs: [
      { q: 'Why is JPG not offered?', a: 'JPG cannot store transparency, so the rounded corners would be filled with a colour. PNG and WebP keep them clear.' },
      { q: 'How do I make a perfect circle?', a: 'Use 50% on a square image, or use [Circle Crop Image](/tools/circle-crop-image), which crops the square for you.' },
      { q: 'Are the corners really transparent or just white?', a: 'Truly transparent. They show whatever is behind the image on a page or slide.' },
    ],
    entities: ['Border radius', 'Anti-aliasing', 'Alpha channel', 'PNG', 'App icon'],
    keywords: ['round corners image', 'rounded corners png', 'round image corners online', 'border radius image', 'rounded photo'],
    metaTitle: 'Round Image Corners: Transparent Rounded PNG',
    metaDescription: 'Give images smooth rounded corners and a transparent background. Set the radius in pixels or percent and save as PNG or WebP. Free and private.',
  },
  {
    slug: 'circle-crop-image',
    answer:
      'Circle Crop Image cuts a photo into a perfect circle with a transparent background, ready for a profile picture or avatar. It crops the largest square from the centre or a chosen side, can resize it, and can add a coloured ring. Output is PNG or WebP.',
    whatHeading: 'What does circle cropping do?',
    what: [{ term: 'Circle crop', definition: 'A square is cut from the picture, then everything outside the inscribed circle is made transparent, with a smooth edge.' }],
    why: [
      { h: 'Profile pictures that look right', x: 'Prepare a round avatar for a site, email signature or slide where the platform does not crop it for you.' },
      { h: 'Portrait framing', x: 'Choose Top to keep heads in frame on tall photos.' },
      PRIVATE,
    ],
    how: [
      { h: 'Add a photo to Circle Crop Image.', x: 'One or many; each becomes its own circle.' },
      { h: 'Choose the part to keep, the size and a ring.', x: 'Pick the anchor, set an output size or 0 for full resolution, and add a ring width if you want a border.' },
      { h: 'Crop and download.', x: 'Press Crop to a circle and save the PNG or WebP.' },
    ],
    faqs: [
      { q: 'Can I move the circle to a face?', a: 'You can keep the centre, top, bottom, left or right of the picture. To aim more precisely, crop first with [Crop Image](/tools/crop-image).' },
      { q: 'What size should a profile picture be?', a: 'Most platforms show avatars small but accept 400 to 800 pixels. Set Output size to 512 for a sharp, light file.' },
      { q: 'Is the background really transparent?', a: 'Yes. Outside the circle every pixel is fully transparent in the PNG or WebP.' },
    ],
    entities: ['Profile picture', 'Avatar', 'Transparent PNG', 'Circle', 'Anti-aliasing'],
    keywords: ['circle crop image', 'crop image to circle', 'round profile picture maker', 'circular avatar', 'circle photo png'],
    metaTitle: 'Circle Crop Image: Round Profile Picture PNG',
    metaDescription: 'Crop photos into a circle with a transparent background for profile pictures and avatars. Choose the part to keep, size and an optional ring.',
  },
  {
    slug: 'add-border-to-image',
    answer:
      'Add Border to Image puts a solid coloured frame around photos, sized in pixels or as a percentage of the shorter side. An optional second band inside the border gives a matted, gallery look. It works on batches and runs entirely in your browser.',
    whatHeading: 'Border and padding',
    what: [
      { term: 'Border', definition: 'A solid band of colour added outside the picture. The image is never covered; the canvas grows to make room.' },
      { term: 'Padding', definition: 'An optional second band between the picture and the border, in its own colour, like a mount in a picture frame.' },
    ],
    why: [
      { h: 'Make photos stand out', x: 'A white border separates a photo from a white page or a busy feed.' },
      { h: 'Even frames on mixed sizes', x: 'Percent mode gives every photo in a batch a frame of the same proportion.' },
      PRIVATE,
    ],
    how: [
      { h: 'Add images to Add Border to Image.', x: 'Drop one or more pictures.' },
      { h: 'Set the border and padding.', x: 'Choose pixels or percent, the border width and colour, and optional padding with its own colour.' },
      { h: 'Apply and download.', x: 'Press Add border and save the framed images.' },
    ],
    faqs: [
      { q: 'Does the border cover part of my picture?', a: 'No. The output is larger than the original by twice the border and padding, so every pixel of the photo is kept.' },
      { q: 'Can I make a square photo for social media with a border?', a: 'Yes in two steps: crop it square with [Crop Image](/tools/crop-image), then add the border here.' },
      { q: 'Can the border be rounded?', a: 'Not in this tool. For rounded edges use [Round Image Corners](/tools/round-corners).' },
    ],
    entities: ['Photo frame', 'Border', 'Matting', 'Padding', 'Instagram'],
    keywords: ['add border to image', 'photo border online', 'add frame to picture', 'white border photo', 'image padding'],
    metaTitle: 'Add Border to Image: Photo Frames in Any Colour',
    metaDescription: 'Add a solid border around photos in pixels or percent, with an optional inner band in a second colour. Works on batches, free and in your browser.',
  },
  {
    slug: 'image-to-base64',
    answer:
      'Image to Base64 encodes a picture as text you can paste into code: a data URL, the bare base64, an HTML img tag, a CSS background rule or Markdown. It detects the real file type from the bytes and runs in your browser.',
    whatHeading: 'What is a base64 data URL?',
    what: [
      { term: 'Base64', definition: 'A way of writing binary data with 64 plain text characters. The text is about a third larger than the file it encodes.' },
      { term: 'Data URL', definition: 'A link that carries the file inside itself, such as data:image/png;base64,... It works wherever an image address is accepted, with no separate file to host.' },
    ],
    why: [
      { h: 'Fewer requests for small icons', x: 'Inline tiny images in HTML or CSS so the page does not fetch them separately.' },
      { h: 'Images in emails and single files', x: 'Embed a logo in a self-contained HTML file, a test fixture or a JSON payload.' },
      { h: 'Nothing leaves your device', x: 'The encoding happens in this tab; the image is not uploaded anywhere.' },
    ],
    how: [
      { h: 'Add an image to Image to Base64.', x: 'Drop a PNG, JPG, GIF, WebP, SVG or other image file.' },
      { h: 'Choose the output form.', x: 'Pick a data URL, bare base64, an img tag, a CSS rule or Markdown. The text updates straight away.' },
      { h: 'Copy or download.', x: 'Press Copy, or save it as a text file.' },
    ],
    faqs: [
      { q: 'Should I inline every image?', a: 'No. Base64 is larger than the file and cannot be cached separately, so it suits small icons only. Keep photos as normal files.' },
      { q: 'Is there a size limit?', a: 'Files up to 15 MB are accepted. Beyond that the text becomes too large to paste anywhere useful.' },
      { q: 'How do I turn base64 back into a picture?', a: 'Paste it into [Base64 to Image](/tools/base64-to-image).' },
    ],
    entities: ['Base64', 'Data URI', 'MIME type', 'HTML', 'CSS'],
    keywords: ['image to base64', 'convert image to base64', 'png to base64', 'image to data url', 'base64 encode image', 'img src base64'],
    metaTitle: 'Image to Base64: Data URL, img Tag and CSS',
    metaDescription: 'Convert an image to a base64 data URL, an HTML img tag, a CSS background rule or Markdown. Detects the real file type. Free and runs in your browser.',
  },
  {
    slug: 'base64-to-image',
    answer:
      'Base64 to Image decodes a base64 string or data URL back into an image file you can preview and download. Paste it bare, as a full data URL, or still inside an img tag or CSS rule. The real format is read from the bytes.',
    whatHeading: 'What can you paste?',
    what: [
      { term: 'Accepted input', definition: 'A data URL such as data:image/png;base64,..., the base64 text alone, URL-safe base64, or a snippet of HTML or CSS that contains a data URL. Line breaks inside the text are ignored.' },
      { term: 'Recognised formats', definition: 'PNG, JPEG, GIF, WebP, BMP, ICO, TIFF, AVIF, HEIC and SVG, identified from the file signature, not from the label in the data URL.' },
    ],
    why: [
      { h: 'Inspect embedded images', x: 'See what a data URL in a stylesheet, an email or an API response actually contains.' },
      { h: 'Recover the file', x: 'Save an inlined icon as a normal file again so it can be edited or cached.' },
      { h: 'Private by design', x: 'Decoding happens in this tab. The text you paste is never sent anywhere.' },
    ],
    how: [
      { h: 'Paste the text into Base64 to Image.', x: 'Or press Try an example to see a small red circle.' },
      { h: 'Name the file if you like.', x: 'The right extension is added for you.' },
      { h: 'Decode and download.', x: 'Press Decode image to preview it, then save the file.' },
    ],
    faqs: [
      { q: 'Why does it say the bytes are not an image?', a: 'The text decoded correctly but the result is not a recognised image format. It may be a PDF, a font or plain text that was base64 encoded.' },
      { q: 'What if the data URL says JPEG but it is a PNG?', a: 'The tool trusts the bytes and saves it as PNG with the right extension.' },
      { q: 'Can I go the other way?', a: 'Yes, [Image to Base64](/tools/image-to-base64) encodes a picture as a data URL.' },
    ],
    entities: ['Base64', 'Data URI', 'File signature', 'PNG', 'SVG'],
    keywords: ['base64 to image', 'base64 to png', 'decode base64 image', 'data url to image', 'convert base64 to jpg'],
    metaTitle: 'Base64 to Image: Decode a Data URL to a File',
    metaDescription: 'Paste a base64 string or data URL and get the image back as a file. Detects PNG, JPEG, GIF, WebP, SVG and more from the bytes. Free and private.',
  },
  {
    slug: 'favicon-generator',
    answer:
      'Favicon Generator turns one logo into a full icon set: a favicon.ico holding 16, 32 and 48 pixel images, a 180 pixel Apple touch icon, 192 and 512 pixel Android icons, a site.webmanifest and the HTML to paste into your pages. It runs in your browser.',
    whatHeading: 'What is in a favicon set?',
    what: [
      { term: 'favicon.ico', definition: 'The classic browser tab icon. This one holds three PNG images inside one ICO file, so each browser picks the size it needs.' },
      { term: 'Apple touch icon and web manifest', definition: 'iPhones use a 180 pixel PNG when a site is added to the home screen. Android and installable web apps read the manifest, which points at 192 and 512 pixel icons.' },
    ],
    why: [
      { h: 'Every size from one file', x: 'No need to export six sizes by hand. Small sizes are scaled down in steps so they stay crisp.' },
      { h: 'No black boxes on iPhone', x: 'The Apple icon gets a solid background colour, because iOS shows transparency as black.' },
      PRIVATE,
    ],
    how: [
      { h: 'Add your logo to Favicon Generator.', x: 'A square PNG or SVG of at least 512 pixels gives the best result.' },
      { h: 'Set the fit, padding, colours and site name.', x: 'Non-square logos can be fitted with transparent space or cropped to the middle square.' },
      { h: 'Download the ZIP and add the snippet.', x: 'Upload the files to the root of your site and paste the HTML into the head of each page.' },
    ],
    faqs: [
      { q: 'Do I still need favicon.ico?', a: 'It is still the file browsers and many tools look for first at /favicon.ico, so it is worth including alongside the PNG icons.' },
      { q: 'Can I use an SVG logo?', a: 'Yes. It is drawn at each size, which gives sharp results. The tool makes PNG and ICO files; it does not output an SVG favicon.' },
      { q: 'Why does my small icon look blurry?', a: 'Detailed logos lose detail at 16 pixels. A simplified mark or a single letter reads better in a browser tab.' },
    ],
    entities: ['Favicon', 'ICO file format', 'Apple touch icon', 'Web app manifest', 'Progressive web app'],
    keywords: ['favicon generator', 'favicon ico generator', 'png to ico', 'apple touch icon generator', 'site webmanifest', 'website icon'],
    metaTitle: 'Favicon Generator: ICO, Apple and Android Icons',
    metaDescription: 'Make favicon.ico (16, 32, 48 px), an Apple touch icon, Android icons, a web manifest and the HTML snippet from one logo. Free and in your browser.',
  },
  {
    slug: 'color-palette-extractor',
    answer:
      'Color Palette Extractor finds the 5 to 12 main colours in an image and shows each as a hex code with its share of the picture. Copy one colour or the whole palette as CSS variables. It uses the median cut method and runs in your browser.',
    whatHeading: 'How are the colours chosen?',
    what: [{ term: 'Median cut', definition: 'All the colours in a scaled-down copy of the image are put in one box, which is split again and again along its widest colour range until there are as many boxes as colours you asked for. Each colour is the average of its box.' }],
    why: [
      { h: 'Brand and design palettes', x: 'Pull a colour scheme from a photo, a logo or a mood board in seconds.' },
      { h: 'Ready for code', x: 'Copy the palette as CSS custom properties and paste it straight into a stylesheet.' },
      PRIVATE,
    ],
    how: [
      { h: 'Add an image to Color Palette Extractor.', x: 'Any photo, artwork or screenshot.' },
      { h: 'Choose how many colours.', x: 'Between 5 and 12. The palette updates as you move the slider.' },
      { h: 'Copy the colours.', x: 'Click a swatch to copy its hex code, or Copy as CSS for all of them.' },
    ],
    faqs: [
      { q: 'Why is a colour I can see missing?', a: 'Small accents cover few pixels, so they may be merged into a larger nearby colour. Ask for more colours to separate them.' },
      { q: 'Are transparent areas counted?', a: 'No. Pixels that are mostly transparent are ignored.' },
      { q: 'What do the percentages mean?', a: 'Roughly how much of the visible picture each colour group covers.' },
    ],
    entities: ['Color palette', 'Median cut', 'Hex color code', 'CSS custom properties', 'Color quantization'],
    keywords: ['color palette from image', 'extract colors from image', 'color palette generator', 'image color picker', 'dominant colors', 'hex codes from photo'],
    metaTitle: 'Color Palette Extractor: Hex Codes From Any Image',
    metaDescription: 'Extract the 5 to 12 dominant colours from a photo as hex codes, with how much of the image each covers. Copy as CSS variables. Free and private.',
  },
  {
    slug: 'image-to-ascii',
    answer:
      'Image to ASCII Art turns a picture into text art made of characters, at a width of 20 to 300 characters. Choose a character set from simple to detailed or block shading, and invert it for light text on a dark background. Copy or download the result.',
    whatHeading: 'How does ASCII art work?',
    what: [{ term: 'Character ramp', definition: 'A list of characters ordered from light to dark, such as a space, a dot and finally @. Each cell of the picture is matched to the character whose density fits its brightness.' }],
    why: [
      { h: 'Code comments and READMEs', x: 'Add a logo or a banner to a terminal tool, a source file or a plain text document.' },
      { h: 'Fun for chats and posts', x: 'Text art pastes anywhere that accepts plain text, with a monospaced font.' },
      PRIVATE,
    ],
    how: [
      { h: 'Add an image to Image to ASCII Art.', x: 'High-contrast pictures and simple shapes give the clearest results.' },
      { h: 'Set the width and characters.', x: 'Pick how many characters wide, a character set, and Invert if it will be shown light on dark.' },
      { h: 'Copy or download.', x: 'The text updates as you change settings. Copy it or save it as a .txt file.' },
    ],
    faqs: [
      { q: 'Why does it look stretched in my editor?', a: 'ASCII art needs a monospaced font, where every character is the same width. Rows are already halved to allow for characters being about twice as tall as wide.' },
      { q: 'Does it keep colour?', a: 'No, it produces plain text, which has no colour. Only brightness is used.' },
      { q: 'How are transparent pixels treated?', a: 'As white, so they become spaces in normal mode.' },
    ],
    entities: ['ASCII art', 'Monospaced font', 'Character ramp', 'Text art', 'Luminance'],
    keywords: ['image to ascii', 'ascii art generator', 'picture to text art', 'convert image to ascii', 'ascii art from photo'],
    metaTitle: 'Image to ASCII Art Generator, Free',
    metaDescription: 'Turn a picture into ASCII text art, 20 to 300 characters wide, with several character sets and an inverted mode. Copy or download, in your browser.',
  },
  {
    slug: 'image-collage',
    answer:
      'Image Collage Maker joins several pictures into one image: side by side in a row, stacked in a column, or in a grid with as many columns as you like. Set the gap, the background colour and the maximum size, and save as JPG, PNG or WebP.',
    whatHeading: 'Layouts',
    what: [
      { term: 'Row and column', definition: 'Pictures sit side by side or one above another. With matching on, they share one height (row) or one width (column), scaled down to the smallest so nothing is enlarged.' },
      { term: 'Grid', definition: 'Equal cells sized from the typical picture. With matching on, each cell is filled and the overflow cropped from the centre; with it off, pictures are fitted whole with space around them.' },
    ],
    why: [
      { h: 'Before and after', x: 'Put two photos side by side for a comparison, a tutorial or a listing.' },
      { h: 'One post, many photos', x: 'Combine a set of pictures into a single image for platforms that allow only one.' },
      PRIVATE,
    ],
    how: [
      { h: 'Add your images to Image Collage Maker.', x: 'Add at least two, in the order you want them. Remove one from the list to change it.' },
      { h: 'Pick a layout and spacing.', x: 'Choose row, column or grid, the number of columns, the gap, the background colour and the largest side.' },
      { h: 'Make the collage and download.', x: 'Press Make the collage and save the single image.' },
    ],
    faqs: [
      { q: 'Can I drag pictures around in the collage?', a: 'No. They are placed in the order you added them. Remove and add them again to reorder.' },
      { q: 'How big can the collage be?', a: 'You set the longest side, up to 16,384 pixels. Bigger layouts are scaled down to fit that limit.' },
      { q: 'Can I join PDF pages instead?', a: 'For documents, use [Merge PDF](/tools/merge-pdf), which keeps pages as pages.' },
    ],
    entities: ['Photo collage', 'Grid layout', 'Before and after', 'JPEG', 'Social media post'],
    keywords: ['image collage maker', 'combine images into one', 'photo grid maker', 'put photos side by side', 'merge images online', 'stitch photos'],
    metaTitle: 'Image Collage Maker: Combine Photos Into One',
    metaDescription: 'Join several images into one: side by side, stacked or in a grid, with gaps and a background colour. Save as JPG, PNG or WebP. Free and private.',
  },
  {
    slug: 'split-image',
    answer:
      'Split Image cuts a picture into a grid of tiles, from 1 by 2 up to 20 by 20. Use 1 row by 3 columns to turn a panorama into a seamless three-slide carousel, or 3 by 3 for a grid post. Download the tiles as a ZIP.',
    whatHeading: 'How are the tiles cut?',
    what: [{ term: 'Grid tiles', definition: 'The image is divided into equal rows and columns. When the size does not divide evenly, the spare pixels are spread so tiles differ by one pixel at most, and no pixel is lost or repeated.' }],
    why: [
      { h: 'Seamless carousels', x: 'A wide photo split into slides scrolls as one continuous picture.' },
      { h: 'Print in pieces', x: 'Split a poster into tiles that fit on ordinary sheets of paper.' },
      PRIVATE,
    ],
    how: [
      { h: 'Add an image to Split Image.', x: 'Several images are each split the same way.' },
      { h: 'Choose rows and columns.', x: 'For example 1 by 3 for a carousel or 3 by 3 for a grid.' },
      { h: 'Split and download the ZIP.', x: 'Tiles are numbered in reading order: left to right, top to bottom.' },
    ],
    faqs: [
      { q: 'What size should a carousel image be?', a: 'For three square slides, start with an image three times as wide as it is tall, such as 3240 by 1080 pixels. Crop it first with [Crop Image](/tools/crop-image) if needed.' },
      { q: 'How are the files named?', a: 'One row or column gives photo-1, photo-2 and so on. A full grid gives photo-r1c1, photo-r1c2 and so on.' },
      { q: 'Is quality lost?', a: 'Tiles are cut without resampling. PNG keeps them exact; JPG and WebP use the quality you set.' },
    ],
    entities: ['Image tiling', 'Instagram carousel', 'Grid', 'Panorama', 'ZIP'],
    keywords: ['split image', 'split image into grid', 'instagram carousel splitter', 'cut image into pieces', 'image splitter', 'panorama split'],
    metaTitle: 'Split Image Into Grid Tiles and Carousel Slides',
    metaDescription: 'Cut an image into a grid of equal tiles, such as 1 by 3 for a seamless carousel or 3 by 3 for a grid. Download the tiles as a ZIP. Free and private.',
  },
  {
    slug: 'remove-white-background',
    answer:
      'Remove White Background makes the white or near-white background of a logo, signature or product shot transparent and saves a PNG or WebP. It works on colour, not AI: it clears pixels close to white, with a soft edge. Best on plain white backgrounds.',
    whatHeading: 'How does it decide what to remove?',
    what: [
      { term: 'Tolerance', definition: 'How far from pure white a pixel may be and still count as background. Raise it for cream paper, shadows or JPG noise.' },
      { term: 'Edge softness and edges only', definition: 'Pixels just past the tolerance fade out gradually, with the white taken back out of their colour so no pale halo remains. With edges only on, just the white connected to the border is removed, so white inside the subject stays.' },
    ],
    why: [
      { h: 'Logos on any background', x: 'Place a logo saved on white over a coloured slide or website without a white box around it.' },
      { h: 'Clean signatures', x: 'Scan or photograph a signature on white paper and get transparent ink to place on documents.' },
      PRIVATE,
    ],
    how: [
      { h: 'Add images to Remove White Background.', x: 'Pictures on a plain white or very light background work best.' },
      { h: 'Adjust tolerance and softness.', x: 'Start with the defaults. Raise the tolerance if grey-white remains; lower it if light parts of the subject disappear.' },
      { h: 'Remove and download.', x: 'Press Remove the white and save the transparent PNG or WebP.' },
    ],
    faqs: [
      { q: 'Can it remove a busy or coloured background?', a: 'No. It only removes white and near-white. Separating a person from a street scene needs subject detection, which this tool does not do.' },
      { q: 'Why did white parts of my subject disappear?', a: 'They touch the white background, so they are connected to it. Lower the tolerance, or add a thin outline around the subject before using the tool.' },
      { q: 'My signature photo has a grey background. What now?', a: 'Phone photos of paper are often grey. Raise the tolerance to 25 to 40 percent, or brighten it first with [Image Filters](/tools/image-filters).' },
    ],
    entities: ['Transparency', 'Alpha channel', 'Chroma key', 'PNG', 'Electronic signature'],
    keywords: ['remove white background', 'make white background transparent', 'transparent logo png', 'remove white from image', 'signature transparent background'],
    metaTitle: 'Remove White Background: Transparent PNG Online',
    metaDescription: 'Turn the white background of logos, signatures and product photos transparent. Colour based with a soft edge, saved as PNG or WebP. Free and private.',
  },
  {
    slug: 'image-info',
    answer:
      'Image Info shows an image\'s pixel dimensions, megapixels, aspect ratio, orientation, real file type, file size, whether it has transparency, and its average colour. The file type is read from the bytes, not the name. Drop several images to compare them in a table.',
    whatHeading: 'What does each detail mean?',
    what: [
      { term: 'Real file type', definition: 'Read from the first bytes of the file, its signature. A PNG renamed to .jpg is still reported as PNG.' },
      { term: 'Megapixels and aspect ratio', definition: 'Megapixels is width times height in millions. The aspect ratio is reduced to the simplest form, such as 16:9, or marked as approximately a common ratio when it is close.' },
    ],
    why: [
      { h: 'Check before you upload', x: 'Confirm a photo meets a minimum size or ratio before sending it to a print shop, a form or a marketplace.' },
      { h: 'Spot wrong extensions', x: 'Find files whose name does not match their real format, a common cause of upload errors.' },
      PRIVATE,
    ],
    how: [
      { h: 'Add images to Image Info.', x: 'One image gives a list; several give a table you can download as CSV.' },
      { h: 'Read the details.', x: 'They appear straight away. Click Copy next to any value.' },
      { h: 'Act on what you find.', x: 'Resize with [Image Resizer](/tools/image-resizer) or change the format with [Image Converter](/tools/image-converter).' },
    ],
    faqs: [
      { q: 'Does it show camera settings or GPS location?', a: 'No. It reports the picture itself, not the EXIF metadata a camera writes.' },
      { q: 'Why are the dimensions swapped compared with my computer?', a: 'Phones often store photos sideways with a rotation flag. These dimensions are after the flag is applied, so they match how the photo is displayed.' },
      { q: 'How is the average colour worked out?', a: 'From a scaled-down copy, averaging visible pixels weighted by their opacity.' },
    ],
    entities: ['Image resolution', 'Megapixel', 'Aspect ratio', 'File signature', 'Alpha channel'],
    keywords: ['image info', 'check image size', 'image dimensions checker', 'photo resolution checker', 'what file type is this image', 'image aspect ratio'],
    metaTitle: 'Image Info: Dimensions, Type, Size and Ratio',
    metaDescription: 'See an image\'s pixel dimensions, megapixels, aspect ratio, real file type, file size, transparency and average colour. Compare several. Free.',
  },
  {
    slug: 'photo-to-sketch',
    answer:
      'Photo to Sketch turns a photo into a pencil drawing effect. It converts the picture to grey, blends it with an inverted and blurred copy using colour dodge, and lets you set how fine and how dark the lines are. Works on batches in your browser.',
    whatHeading: 'How is the sketch made?',
    what: [{ term: 'Colour dodge sketch', definition: 'A classic darkroom-style trick: the grey photo is brightened by a blurred negative of itself. Flat areas turn white like paper and only edges remain as pencil-like lines.' }],
    why: [
      { h: 'Artwork from photos', x: 'Make line-drawing style images for cards, posters and colouring pages.' },
      { h: 'Quick and repeatable', x: 'Apply the same look to a whole set of pictures.' },
      PRIVATE,
    ],
    how: [
      { h: 'Add photos to Photo to Sketch.', x: 'Clear, well-lit photos with distinct edges give the best drawings.' },
      { h: 'Set line softness and darkness.', x: 'Small softness gives fine pencil lines, larger values give broad shading. Raise darkness for bolder lines.' },
      { h: 'Make the sketch and download.', x: 'Press Make the sketch and save the results.' },
    ],
    faqs: [
      { q: 'Is it hand-drawn or AI generated?', a: 'Neither. It is a fixed image filter, so the same photo and settings always give the same sketch.' },
      { q: 'Why is my sketch almost blank?', a: 'Low-contrast photos have weak edges. Raise the darkness, or increase contrast first with [Image Filters](/tools/image-filters).' },
      { q: 'Can I keep the colours?', a: 'No. The result is greyscale, like a pencil drawing.' },
    ],
    entities: ['Pencil sketch', 'Color dodge', 'Blend mode', 'Line art', 'Grayscale'],
    keywords: ['photo to sketch', 'pencil sketch effect', 'convert photo to drawing', 'sketch filter online', 'picture to line drawing'],
    metaTitle: 'Photo to Sketch: Pencil Drawing Effect, Free',
    metaDescription: 'Turn photos into pencil sketches with a colour dodge filter. Adjust line softness and darkness, process batches, all in your browser, free.',
  },
]
