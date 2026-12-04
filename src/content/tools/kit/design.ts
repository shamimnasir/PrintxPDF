import type { ToolContent } from '../types'

export const CONTENT: ToolContent[] = [
  {
    slug: 'color-converter',
    answer:
      'Color Converter reads any CSS colour, from a hex code, rgb(), hsl(), hwb() or oklch() value to a name such as teal, and shows it as HEX, RGB, HSL, HSV, HWB, CMYK and OKLCH, plus the nearest CSS colour name. It runs in your browser.',
    whatHeading: 'What are the common colour formats?',
    what: [
      { term: 'HEX and RGB', definition: 'Both describe a colour as amounts of red, green and blue from 0 to 255. HEX writes them as three pairs of base-16 digits, so rgb(255, 99, 71) is #ff6347.' },
      { term: 'HSL, HSV and HWB', definition: 'These describe the same colours by hue (an angle on the colour wheel) plus how saturated, light or mixed with white and black it is. They are easier to adjust by hand than RGB.' },
      { term: 'OKLCH and CMYK', definition: 'OKLCH is a newer CSS format where equal steps in lightness look equal to the eye. CMYK is the ink mix used in print; here it comes from a plain formula with no printer profile, so it is a starting point, not a proof.' },
    ],
    why: [
      { h: 'Paste anything', x: 'Copy a colour from a design file, a stylesheet or a brand guide in whatever format it uses and get every other format at once.' },
      { h: 'Name a colour', x: 'The nearest CSS name is measured in OKLab, so the suggestion matches what you see rather than raw RGB distance.' },
      { h: 'Copy one value', x: 'Every row has its own Copy button, so you take exactly the format your code or tool needs.' },
    ],
    how: [
      { h: 'Type or paste a colour into Color Converter.', x: 'Hex with or without #, rgb(), rgba(), hsl(), hwb(), oklch() or one of the 148 CSS names all work.' },
      { h: 'Read the formats.', x: 'The results update as you type, with the hex code shown large at the top.' },
      { h: 'Copy the one you need.', x: 'Press Copy next to any row to put that value on your clipboard.' },
    ],
    faqs: [
      { q: 'Is the CMYK value ready for print?', a: 'No. It uses the simple RGB to CMYK formula without an ink or paper profile, so real print colours will differ. Ask your printer for a proof or convert with their profile.' },
      { q: 'Does it keep transparency?', a: 'Yes. A colour with alpha, such as #ff634780 or rgba(255, 99, 71, 0.5), keeps it in the HEX, RGB, HSL and OKLCH rows.' },
      { q: 'Why is the nearest name not an exact match?', a: 'Only 148 colours have CSS names. When yours is not one of them, the tool shows the closest one and its hex code so you can judge the difference.' },
    ],
    entities: ['Hex colour code', 'RGB', 'HSL', 'CMYK', 'OKLCH', 'CSS named colours'],
    keywords: ['color converter', 'hex to rgb', 'rgb to hex', 'hsl to hex', 'hex to cmyk', 'oklch converter'],
    metaTitle: 'Color Converter: HEX, RGB, HSL, CMYK and OKLCH',
    metaDescription: 'Convert any CSS colour between HEX, RGB, HSL, HSV, HWB, CMYK and OKLCH, and find the nearest CSS colour name. Free and runs in your browser.',
  },
  {
    slug: 'color-palette-generator',
    answer:
      'Color Palette Generator takes one colour and builds a matching scheme from colour wheel rules: complementary, analogous, triadic, tetradic, square, split complementary or monochrome. Copy any swatch, or copy the whole palette as CSS custom properties. It runs in your browser.',
    whatHeading: 'What is a colour harmony?',
    what: [
      { term: 'Colour harmony', definition: 'A rule for picking colours that sit at fixed angles on the colour wheel. Complementary colours are opposite (180 degrees apart), triadic ones are a third of the wheel apart, and analogous ones are close neighbours.' },
      { term: 'How this tool builds it', definition: 'It turns the hue of your colour around the HSL wheel and keeps its saturation and lightness. Monochrome keeps the hue and changes only lightness, giving five steps from darker to lighter.' },
    ],
    why: [
      { h: 'Start from your brand colour', x: 'Get colours that sit well with the one you already have instead of guessing.' },
      { h: 'Compare schemes quickly', x: 'Switch the harmony and the swatches change at once, so you can see which feels right.' },
      { h: 'Paste straight into CSS', x: 'Copy as CSS gives a :root block of variables with your chosen prefix and a comment naming each role.' },
    ],
    how: [
      { h: 'Pick a base colour in Color Palette Generator.', x: 'Use the colour picker or type a hex code.' },
      { h: 'Choose a harmony.', x: 'Complementary, analogous, triadic, tetradic, square, split complementary or monochrome.' },
      { h: 'Copy the colours.', x: 'Click a swatch to copy its hex code, or press Copy as CSS for the whole set as variables.' },
    ],
    faqs: [
      { q: 'Which colour wheel does it use?', a: 'The HSL wheel used on screens, where red, green and blue are 120 degrees apart. Painters often use a red, yellow and blue wheel, which gives slightly different complements.' },
      { q: 'Will every colour have good contrast?', a: 'Not necessarily. Harmonies keep lightness the same, so check text and background pairs with the [Contrast Checker](/tools/contrast-checker).' },
      { q: 'Can I get lighter and darker versions?', a: 'Yes. Pick Monochrome here for five quick steps, or use the [Color Shades Generator](/tools/color-shades-generator) for a full 50 to 950 scale.' },
    ],
    entities: ['Colour wheel', 'Complementary colours', 'Triadic colour scheme', 'HSL', 'CSS custom properties'],
    keywords: ['color palette generator', 'color scheme generator', 'complementary color', 'triadic colors', 'analogous colors', 'color harmony'],
    metaTitle: 'Color Palette Generator: Complementary, Triadic and More',
    metaDescription: 'Build a complementary, analogous, triadic, tetradic or monochrome palette from one colour and copy it as CSS variables. Free and runs in your browser.',
  },
  {
    slug: 'color-shades-generator',
    answer:
      'Color Shades Generator turns one colour into an eleven-step scale from 50 to 950, the way Tailwind palettes are laid out. Your colour stays exactly as it is at the step you choose, and the lighter and darker steps are spaced evenly in OKLCH.',
    whatHeading: 'What are tints and shades?',
    what: [
      { term: 'Tints and shades', definition: 'A tint is a colour mixed toward white and a shade is mixed toward black. A design system usually keeps a numbered set of both, from 50 (almost white) to 950 (almost black).' },
      { term: 'Why OKLCH', definition: 'OKLCH measures lightness the way eyes see it, so the steps look evenly spaced. The tool keeps the hue, eases off the colourfulness near white and black, and pulls any colour a screen cannot show back into range.' },
    ],
    why: [
      { h: 'Your colour is kept exactly', x: 'The base sits unchanged at the step you pick, 500 by default, so the brand colour in your scale is the real one.' },
      { h: 'Room for light and dark colours', x: 'Put a pale colour at 200 or a deep one at 700 and the scale spreads out around it instead of bunching up.' },
      { h: 'Ready-made variables', x: 'Copy as CSS gives --name-50 to --name-950 in a :root block, named however you like.' },
    ],
    how: [
      { h: 'Pick a base colour in Color Shades Generator.', x: 'Use the picker or paste a hex code.' },
      { h: 'Choose where it sits.', x: 'Keep it at 500, or move it lower for a light colour and higher for a dark one. Give the scale a name for the variables.' },
      { h: 'Copy the scale.', x: 'Click any swatch for its hex code, or press Copy as CSS for all eleven.' },
    ],
    faqs: [
      { q: 'Are these the same as the Tailwind colours?', a: 'They follow the same 50 to 950 numbering and a similar lightness curve, but they are generated from your colour, so they will not match the built-in Tailwind palette exactly.' },
      { q: 'Why do the lightest steps look greyer?', a: 'Very light and very dark colours cannot be as vivid on a screen, so the tool lowers colourfulness there to stay inside the sRGB range rather than shifting the hue.' },
      { q: 'Can I use it for Tailwind config?', a: 'Yes. Copy the hex codes into the colours section of your theme, or use the CSS variables directly with Tailwind 4.' },
    ],
    entities: ['Tailwind CSS', 'OKLCH', 'Design tokens', 'CSS custom properties', 'sRGB'],
    keywords: ['color shades generator', 'tint and shade generator', 'tailwind color generator', 'color scale', 'shades of a color'],
    metaTitle: 'Color Shades Generator: 50 to 950 Tints and Shades',
    metaDescription: 'Turn one colour into an eleven-step 50 to 950 scale like Tailwind, evenly spaced in OKLCH, and copy it as CSS variables. Free and runs in your browser.',
  },
  {
    slug: 'gradient-generator',
    answer:
      'CSS Gradient Generator builds a linear, radial or conic gradient from two to four colours with positions you set. It shows a live preview, gives you the CSS background line to copy, and can also save the gradient as a PNG image up to 6000 pixels a side.',
    whatHeading: 'What kinds of CSS gradient are there?',
    what: [
      { term: 'Linear gradient', definition: 'Colours blend along a straight line at an angle. 0 degrees runs bottom to top and 90 degrees runs left to right.' },
      { term: 'Radial and conic gradients', definition: 'A radial gradient spreads out from the centre as a circle or an ellipse. A conic gradient sweeps around the centre like the hands of a clock, starting at the angle you choose.' },
    ],
    why: [
      { h: 'See it as you build it', x: 'Every change to colours, positions or angle updates the preview straight away.' },
      { h: 'Code or image', x: 'Copy the CSS for a website, or switch the output to PNG for slides, social posts or wallpapers.' },
      { h: 'Exact geometry', x: 'The PNG follows the same rules browsers use for CSS gradients, so the image matches the CSS.' },
    ],
    how: [
      { h: 'Choose a type in CSS Gradient Generator.', x: 'Linear, radial or conic, then set the angle or shape.' },
      { h: 'Set your colours.', x: 'Pick two, three or four colours and give each a position from 0 to 100 percent.' },
      { h: 'Copy the CSS or save a PNG.', x: 'Leave the output on CSS code and press Copy text, or choose PNG image, enter a size and download it.' },
    ],
    faqs: [
      { q: 'How large can the PNG be?', a: 'Up to 6000 by 6000 pixels. Very large images take a moment to draw, because the work happens in your browser.' },
      { q: 'Why will the conic PNG not save?', a: 'Drawing conic gradients to an image needs a recent browser. If yours is older, copy the CSS instead or update the browser.' },
      { q: 'Does the CSS work in every browser?', a: 'Linear and radial gradients work in every current browser. Conic gradients work in all current versions of Chrome, Edge, Firefox and Safari.' },
    ],
    entities: ['CSS gradient', 'linear-gradient', 'radial-gradient', 'conic-gradient', 'PNG'],
    keywords: ['css gradient generator', 'gradient background', 'linear gradient css', 'radial gradient', 'conic gradient', 'gradient png'],
    metaTitle: 'CSS Gradient Generator: Linear, Radial, Conic and PNG',
    metaDescription: 'Make a linear, radial or conic gradient with up to four colours, copy the CSS or save it as a PNG up to 6000px. Free and runs in your browser.',
  },
  {
    slug: 'box-shadow-generator',
    answer:
      'Box Shadow Generator lets you set the horizontal and vertical offset, blur, spread, colour and opacity of a CSS shadow, inside or outside the box. It shows the shadow on a live preview card and gives you the box-shadow line to copy.',
    whatHeading: 'What does each box-shadow value do?',
    what: [
      { term: 'Offset, blur and spread', definition: 'The offsets move the shadow right and down (negative values move it left and up). Blur softens its edge, and spread grows or shrinks it before blurring. A negative spread with a large blur gives the soft, lifted look common in modern interfaces.' },
      { term: 'Inset', definition: 'An inset shadow is drawn inside the box instead of behind it, which makes the box look pressed in.' },
    ],
    why: [
      { h: 'Tune by eye', x: 'Sliders move the shadow live, so you stop guessing numbers in the stylesheet.' },
      { h: 'Opacity done for you', x: 'The colour and opacity are combined into one rgba() value ready to paste.' },
      { h: 'Check on your colours', x: 'Change the preview box colour to see the shadow against your own card.' },
    ],
    how: [
      { h: 'Open Box Shadow Generator and move the sliders.', x: 'Set offset, blur and spread, and tick Inset if you want the shadow inside.' },
      { h: 'Pick the shadow colour and opacity.', x: 'A dark colour at 15 to 30 percent opacity looks natural on light backgrounds.' },
      { h: 'Copy the CSS.', x: 'Press Copy text to take the box-shadow line.' },
    ],
    faqs: [
      { q: 'Can I add more than one shadow?', a: 'This tool makes one shadow at a time. To layer them, copy each value and join them with commas in a single box-shadow property.' },
      { q: 'Why does my shadow look harsh?', a: 'Increase the blur and lower the opacity. A small negative spread also keeps the shadow tucked under the box.' },
      { q: 'Does box-shadow slow a page down?', a: 'Not in normal use. Very large blurs on many elements that move or animate can cost some drawing time on slow phones.' },
    ],
    entities: ['CSS box-shadow', 'rgba', 'Inset shadow', 'Drop shadow'],
    keywords: ['box shadow generator', 'css box shadow', 'box-shadow css generator', 'drop shadow css', 'inset shadow'],
    metaTitle: 'Box Shadow Generator: CSS box-shadow with Live Preview',
    metaDescription: 'Set offset, blur, spread, colour and opacity, see the shadow live on a card and copy the box-shadow CSS. Free and it runs in your browser.',
  },
  {
    slug: 'border-radius-generator',
    answer:
      'Border Radius Generator sets the rounding of each corner of a box in pixels, percent or rem, shows the shape live and gives you the shortest border-radius CSS for it. Equal corners collapse to one value. It runs in your browser.',
    whatHeading: 'How does border-radius work?',
    what: [
      { term: 'border-radius', definition: 'The CSS property that rounds the corners of a box. Values go clockwise from the top left: top left, top right, bottom right, bottom left. When pairs match, CSS lets you write fewer values.' },
      { term: 'Pixels versus percent', definition: 'A pixel radius stays the same size on any box. A percent radius scales with the box, so 50% on a square makes a circle and on a rectangle makes an ellipse.' },
    ],
    why: [
      { h: 'Each corner separately', x: 'Make tabs, speech bubbles or leaf shapes by rounding only some corners.' },
      { h: 'Shortest CSS', x: 'The tool writes one, two, three or four values depending on which corners match.' },
      { h: 'See the shape', x: 'The preview updates as you type, so you know the result before you paste it.' },
    ],
    how: [
      { h: 'Choose a unit in Border Radius Generator.', x: 'Pixels, percent or rem.' },
      { h: 'Set the four corners.', x: 'Type a value for top left, top right, bottom right and bottom left.' },
      { h: 'Copy the CSS.', x: 'Press Copy text to take the border-radius line.' },
    ],
    faqs: [
      { q: 'How do I make a circle?', a: 'Set all four corners to 50 percent on a square element.' },
      { q: 'Does it support elliptical corners with a slash?', a: 'No. Each corner here has one radius. For elliptical corners, write the slash form, such as 40px / 20px, by hand.' },
      { q: 'Why does a huge pixel radius stop growing?', a: 'Browsers scale radii down when they are bigger than the box can fit, so a very large value ends up as a pill or circle shape.' },
    ],
    entities: ['CSS border-radius', 'Rounded corners', 'CSS shorthand'],
    keywords: ['border radius generator', 'css border radius', 'rounded corners css', 'border-radius'],
    metaTitle: 'Border Radius Generator: Rounded Corners in CSS',
    metaDescription: 'Set each corner in px, percent or rem, preview the rounded shape and copy the shortest border-radius CSS. Free and it runs in your browser.',
  },
  {
    slug: 'text-shadow-generator',
    answer:
      'Text Shadow Generator sets the offset, blur, colour and opacity of a CSS text shadow and shows it on your own words, text colour and background. Copy the finished text-shadow line straight into your stylesheet. It runs in your browser.',
    whatHeading: 'What is a CSS text shadow?',
    what: [
      { term: 'text-shadow', definition: 'A CSS property that draws a copy of the text behind it, moved by an offset and softened by a blur. Unlike box-shadow it has no spread value.' },
      { term: 'Glow and lift', definition: 'Zero offsets with a blur make a glow. A small offset with little blur gives a crisp drop shadow that lifts text off a busy background.' },
    ],
    why: [
      { h: 'Preview on your own text', x: 'Type the heading you are styling and see how the shadow sits on its letters.' },
      { h: 'Match your colours', x: 'Set the preview text and background colours to your design.' },
      { h: 'Ready to paste', x: 'Colour and opacity become one rgba() value in the CSS.' },
    ],
    how: [
      { h: 'Open Text Shadow Generator and set the offsets and blur.', x: 'Use the sliders on the right.' },
      { h: 'Pick a shadow colour and opacity.', x: 'Change the preview text, text colour and background to match your page.' },
      { h: 'Copy the CSS.', x: 'Press Copy text to take the text-shadow line.' },
    ],
    faqs: [
      { q: 'Can I stack several shadows?', a: 'This tool makes one shadow. To combine, copy each value and separate them with commas in one text-shadow property.' },
      { q: 'Does a shadow help readability?', a: 'It can on photos and busy backgrounds. It does not count toward the WCAG contrast ratio, so still check the text and background with the [Contrast Checker](/tools/contrast-checker).' },
      { q: 'Which fonts does the preview use?', a: 'Your system font, in bold. The shadow values work the same with any font.' },
    ],
    entities: ['CSS text-shadow', 'rgba', 'Typography'],
    keywords: ['text shadow generator', 'css text shadow', 'text glow css', 'font shadow'],
    metaTitle: 'Text Shadow Generator: CSS text-shadow with Preview',
    metaDescription: 'Set the offset, blur, colour and opacity of a text shadow, preview it on your own words and copy the text-shadow CSS. Free and runs in your browser.',
  },
  {
    slug: 'contrast-checker',
    answer:
      'Contrast Checker measures the contrast ratio between a text colour and its background with the WCAG 2 formula, and shows pass or fail for AA and AAA, for normal and large text, and for interface parts. It runs in your browser.',
    whatHeading: 'What is a WCAG contrast ratio?',
    what: [
      { term: 'Contrast ratio', definition: 'A number from 1:1 (no difference) to 21:1 (black on white), worked out from the relative luminance of the two colours. The Web Content Accessibility Guidelines set minimums so text stays readable for people with low vision.' },
      { term: 'AA and AAA', definition: 'AA asks for 4.5:1 for normal text and 3:1 for large text and interface parts such as icons and input borders. AAA asks for 7:1 and 4.5:1. Large means at least 24px regular or 18.66px bold.' },
    ],
    why: [
      { h: 'Honest rounding', x: 'The ratio is cut to two decimals rather than rounded up, so 4.499 shows as 4.49 and fails, just as an audit would.' },
      { h: 'Every level at once', x: 'See all five checks together instead of looking up each threshold.' },
      { h: 'Any colour format', x: 'Type a hex code, rgb(), hsl() or a CSS name into either box.' },
    ],
    how: [
      { h: 'Enter the text colour in Contrast Checker.', x: 'Use the picker or type any CSS colour.' },
      { h: 'Enter the background colour.', x: 'The ratio and the pass or fail results update at once.' },
      { h: 'Adjust until it passes.', x: 'Darken the text or lighten the background until the levels you need pass.' },
    ],
    faqs: [
      { q: 'Does it handle transparent colours?', a: 'No. Colours are compared as solid, so blend a transparent colour onto its real background first and check the result.' },
      { q: 'Is this the same formula auditors use?', a: 'Yes. It uses the WCAG 2.x relative luminance formula and the thresholds from success criteria 1.4.3, 1.4.6 and 1.4.11.' },
      { q: 'What about the newer APCA method?', a: 'This tool uses WCAG 2.x, which is the version written into law and procurement rules today. APCA is a proposal for a future version and gives different numbers.' },
    ],
    entities: ['WCAG 2.1', 'Contrast ratio', 'Web accessibility', 'Relative luminance', 'APCA'],
    keywords: ['contrast checker', 'wcag contrast checker', 'color contrast checker', 'accessibility contrast', 'contrast ratio calculator'],
    metaTitle: 'Contrast Checker: WCAG AA and AAA Colour Contrast',
    metaDescription: 'Check the contrast ratio of text and background colours against WCAG AA and AAA for normal text, large text and UI parts. Free, runs in your browser.',
  },
  {
    slug: 'px-to-rem',
    answer:
      'PX to REM Converter turns pixel values into rem and rem back into pixels, one value or a whole list at once, using the root font size you set. It also shows points. Values typed with a unit, such as 24px or 1.5rem, are read in that unit.',
    whatHeading: 'What is a rem?',
    what: [
      { term: 'rem', definition: 'A CSS unit equal to the font size of the root element. Browsers default to 16px, so 1rem is 16px and 24px is 1.5rem unless the root size has been changed.' },
      { term: 'Why use rem', definition: 'Sizes in rem grow when a reader raises the text size in their browser settings, while pixel sizes do not. That makes rem the better choice for type and spacing.' },
    ],
    why: [
      { h: 'Convert a list', x: 'Paste every size from a design file at once, separated by spaces, commas or new lines, and get a table back.' },
      { h: 'Any root size', x: 'Set the root to 10px, 18px or whatever your site uses.' },
      { h: 'Export as CSV', x: 'Copy or download the table to drop into a spreadsheet or design token file.' },
    ],
    how: [
      { h: 'Type your values into PX to REM Converter.', x: 'One number or many. Add px, rem, em or pt to any value to say which unit it is.' },
      { h: 'Choose the direction and root size.', x: 'Plain numbers are read as px or rem depending on the direction. The root size defaults to 16px.' },
      { h: 'Copy the results.', x: 'The table updates as you type. Use Copy CSV or Download CSV.' },
    ],
    faqs: [
      { q: 'Is em the same as rem?', a: 'Not always. An em is relative to the parent element, a rem to the root. This tool treats em values as rem, which is right only when the parent uses the root font size.' },
      { q: 'How are points worked out?', a: 'CSS defines 1px as 0.75pt, so 16px is 12pt.' },
      { q: 'Should I set the root to 62.5 percent?', a: 'That makes 1rem equal 10px for easy maths. If you do, set the root size here to 10.' },
    ],
    entities: ['rem', 'CSS pixel', 'Root font size', 'em', 'Point (typography)'],
    keywords: ['px to rem', 'rem to px', 'px to rem converter', 'pixel to rem', 'css units converter'],
    metaTitle: 'PX to REM Converter: Pixels to rem and Back',
    metaDescription: 'Convert pixels to rem and rem to pixels in bulk with any root font size, with points too. Copy or download as CSV. Free and runs in your browser.',
  },
  {
    slug: 'aspect-ratio-calculator',
    answer:
      'Aspect Ratio Calculator finds the simplified ratio of any width and height, such as 1920 by 1080 becoming 16:9, and names the closest common ratio. It can also work out the missing width or height for a ratio and one known side.',
    whatHeading: 'What is an aspect ratio?',
    what: [
      { term: 'Aspect ratio', definition: 'The proportion of width to height, written as two numbers such as 16:9. Any size with the same ratio has the same shape, whether it is 1280 by 720 or 3840 by 2160.' },
      { term: 'Common ratios', definition: '16:9 is HD video and most screens, 4:3 is older screens and iPads, 3:2 is classic photos, 9:16 is vertical video for Stories and Reels, and 4:5 is an Instagram portrait post.' },
    ],
    why: [
      { h: 'Resize without stretching', x: 'Enter the new width and get the height that keeps the same shape.' },
      { h: 'Identify odd sizes', x: 'See how far a size is from the nearest standard ratio.' },
      { h: 'CSS ready', x: 'Get an aspect-ratio line to paste into your stylesheet.' },
    ],
    how: [
      { h: 'Choose a mode in Aspect Ratio Calculator.', x: 'Find the ratio of a size, or find the missing side.' },
      { h: 'Enter your numbers.', x: 'A width and height, or a ratio such as 16:9 plus the side you know.' },
      { h: 'Read the result.', x: 'The ratio or the missing side appears at once, with whole-pixel rounding.' },
    ],
    faqs: [
      { q: 'Can I type a decimal ratio?', a: 'Yes. Ratios such as 2.39:1 or a single number such as 1.85 work, and decimal sizes are simplified too, so 2.35 by 1 becomes 47:20.' },
      { q: 'Why is my ratio not 16:9?', a: 'Some sizes are close but not exact, such as 1366 by 768. The tool shows the exact simplified ratio and how far it is from the nearest common one.' },
      { q: 'Does it resize the image itself?', a: 'No. It only does the maths. Use the image tools on this site to resize a file.' },
    ],
    entities: ['Aspect ratio', '16:9', 'Resolution', 'CSS aspect-ratio'],
    keywords: ['aspect ratio calculator', '16:9 calculator', 'ratio calculator', 'image aspect ratio', 'video resolution calculator'],
    metaTitle: 'Aspect Ratio Calculator: 16:9, 4:3 and Missing Sides',
    metaDescription: 'Simplify any width and height to a ratio such as 16:9, find the nearest common ratio, or work out a missing side. Free and runs in your browser.',
  },
  {
    slug: 'css-clamp-generator',
    answer:
      'CSS Clamp Generator writes a fluid clamp() value that grows in a straight line from your smallest size at one screen width to your largest size at another, and stays fixed outside that range. It uses rem so browser text settings still apply.',
    whatHeading: 'What is CSS clamp()?',
    what: [
      { term: 'clamp()', definition: 'A CSS function with three parts: a minimum, a preferred value and a maximum. The browser uses the preferred value but never goes below the minimum or above the maximum.' },
      { term: 'Fluid type', definition: 'When the preferred value mixes rem and vw, text grows smoothly with the screen width instead of jumping at breakpoints. The tool works out the slope and starting point for you.' },
    ],
    why: [
      { h: 'No media queries', x: 'One line replaces a stack of breakpoint font sizes.' },
      { h: 'Accessible by design', x: 'The rem parts respect the reader\'s browser text size, which vw alone would ignore.' },
      { h: 'Check the middle', x: 'See the size at the midpoint width to confirm the curve feels right.' },
    ],
    how: [
      { h: 'Enter the sizes in CSS Clamp Generator.', x: 'The smallest and largest size in pixels.' },
      { h: 'Enter the screen widths.', x: 'The viewport width where each size applies, and your root font size.' },
      { h: 'Copy the CSS line.', x: 'Use the Copy button on the CSS row. Change the property name for spacing or other values.' },
    ],
    faqs: [
      { q: 'Can the size shrink as the screen grows?', a: 'Yes. Make the largest size smaller than the smallest and the tool writes a clamp() that decreases with width.' },
      { q: 'Does it work for spacing as well as fonts?', a: 'Yes. Change the CSS property to padding, gap or any length property.' },
      { q: 'Which browsers support clamp()?', a: 'All current versions of Chrome, Edge, Firefox and Safari.' },
    ],
    entities: ['CSS clamp()', 'Fluid typography', 'Viewport width', 'rem'],
    keywords: ['css clamp generator', 'fluid typography calculator', 'clamp font size', 'responsive font size css'],
    metaTitle: 'CSS Clamp Generator: Fluid Font Sizes with clamp()',
    metaDescription: 'Give a smallest and largest size and the screen widths between them, and get a fluid CSS clamp() value in rem and vw. Free and runs in your browser.',
  },
  {
    slug: 'type-scale-generator',
    answer:
      'Type Scale Generator builds a modular font size scale from a base size and a ratio, from the minor second to the golden ratio. It lists nine steps, two below the base and six above, in pixels and rem, or as CSS variables.',
    whatHeading: 'What is a modular type scale?',
    what: [
      { term: 'Modular scale', definition: 'A set of font sizes where each is the one before multiplied by the same ratio. With a 16px base and a 1.25 ratio, the next sizes are 20px, 25px and 31.25px.' },
      { term: 'Ratios', definition: 'Small ratios such as 1.125 suit dense interfaces. Larger ones such as 1.5 or the golden ratio (1.618) give dramatic headings for editorial pages.' },
    ],
    why: [
      { h: 'Consistent hierarchy', x: 'Headings, body and captions all relate to each other instead of being picked one by one.' },
      { h: 'Two outputs', x: 'Show a table to read, or CSS variables (--step-n2 to --step-6) to paste.' },
      { h: 'rem values included', x: 'Each size is converted with your root font size.' },
    ],
    how: [
      { h: 'Set the base size in Type Scale Generator.', x: 'Usually your body text size, such as 16px.' },
      { h: 'Pick a ratio.', x: 'From minor second (1.067) to golden ratio (1.618).' },
      { h: 'Copy the scale.', x: 'Copy the table as CSV, or switch to CSS variables and copy those.' },
    ],
    faqs: [
      { q: 'Which ratio should I choose?', a: 'For apps and dashboards, 1.125 to 1.2. For blogs and marketing pages, 1.25 to 1.333. Larger ratios make big headings very big on phones.' },
      { q: 'Why are the sizes not whole numbers?', a: 'A scale multiplies exactly. Round them if you prefer; the rem values are kept to four decimals.' },
      { q: 'Can I make the steps fluid?', a: 'Yes. Take two sizes from the scale and use the [CSS Clamp Generator](/tools/css-clamp-generator) to grow between them.' },
    ],
    entities: ['Modular scale', 'Typography', 'Golden ratio', 'CSS custom properties'],
    keywords: ['type scale generator', 'modular scale', 'font size scale', 'typography scale calculator'],
    metaTitle: 'Type Scale Generator: Modular Font Size Scale',
    metaDescription: 'Build a modular type scale from a base size and a ratio such as the major third or golden ratio, in px, rem and CSS variables. Free, in your browser.',
  },
  {
    slug: 'glassmorphism-generator',
    answer:
      'Glassmorphism Generator makes the frosted glass look: a see-through panel that blurs whatever sits behind it, with a light border and optional soft shadow. Set the colour, transparency, blur, border and corner radius, watch the preview and copy the CSS.',
    whatHeading: 'What is glassmorphism?',
    what: [
      { term: 'Glassmorphism', definition: 'A style where cards look like frosted glass laid over a colourful background. It relies on a semi-transparent fill and the CSS backdrop-filter blur.' },
      { term: 'backdrop-filter', definition: 'A CSS property that blurs what is behind an element, not the element itself. The tool also writes the -webkit- prefixed line for older Safari.' },
    ],
    why: [
      { h: 'Instant preview', x: 'See the card over a colourful scene so the blur is obvious.' },
      { h: 'Complete CSS', x: 'Background, blur, prefixed blur, border, radius and shadow in one block.' },
      { h: 'Tune for readability', x: 'Raise the opacity until text on the card is comfortable to read.' },
    ],
    how: [
      { h: 'Pick a glass colour in Glassmorphism Generator.', x: 'White is the classic choice; tinted glass works on dark designs.' },
      { h: 'Adjust transparency, blur and border.', x: 'More blur hides busy backgrounds; a faint border catches the light at the edges.' },
      { h: 'Copy the CSS.', x: 'Press Copy text and paste the block into your card style.' },
    ],
    faqs: [
      { q: 'Why does the blur not show on my page?', a: 'There must be something colourful behind the card. On a plain background, frosted glass looks like a flat tint.' },
      { q: 'Is it accessible?', a: 'Only if the text on it has enough contrast against the blurred background behind it. Check with the [Contrast Checker](/tools/contrast-checker).' },
      { q: 'Does backdrop-filter work everywhere?', a: 'It works in current versions of Chrome, Edge, Firefox and Safari. Older browsers simply show the semi-transparent colour.' },
    ],
    entities: ['Glassmorphism', 'CSS backdrop-filter', 'UI design', 'rgba'],
    keywords: ['glassmorphism generator', 'frosted glass css', 'backdrop filter blur', 'glass effect css'],
    metaTitle: 'Glassmorphism Generator: Frosted Glass CSS',
    metaDescription: 'Make a frosted glass card with backdrop blur, transparency, a light border and shadow, preview it live and copy the CSS. Free and runs in your browser.',
  },
  {
    slug: 'placeholder-image-generator',
    answer:
      'Placeholder Image Generator makes a stand-in image of any size up to 8000 pixels a side, with your own background colour, text colour and label, which defaults to the width and height. Save it as PNG, JPG or SVG. It runs in your browser.',
    whatHeading: 'What is a placeholder image?',
    what: [
      { term: 'Placeholder image', definition: 'A plain image of the right size used in a mockup or a page under construction until the real photo or artwork is ready. Showing the size on it tells everyone what the final image must be.' },
      { term: 'PNG, JPG or SVG', definition: 'PNG and JPG are pixel images drawn in your browser. SVG is a tiny text file that stays sharp at any size; it uses the viewer\'s system font, so the lettering can look slightly different between computers.' },
    ],
    why: [
      { h: 'No outside service', x: 'The file is made in your tab, so your mockups do not depend on a placeholder website staying online.' },
      { h: 'Exact sizes', x: 'Make social banners, ad slots or hero images at the precise pixel size.' },
      { h: 'Your own label', x: 'Write "Hero image" or "Product photo" so the purpose is clear.' },
    ],
    how: [
      { h: 'Set the size in Placeholder Image Generator.', x: 'Width and height in pixels.' },
      { h: 'Choose colours, text and format.', x: 'Leave the text blank to show the dimensions. Pick PNG, JPG or SVG.' },
      { h: 'Press Make the image and download it.', x: 'A preview appears with a download link.' },
    ],
    faqs: [
      { q: 'How big can the image be?', a: 'Up to 8000 by 8000 pixels. Long labels shrink to fit the width.' },
      { q: 'Which font is used?', a: 'Your system font, such as Segoe UI, San Francisco or Roboto. In the SVG, the font is chosen by whatever program opens it.' },
      { q: 'Can I add an image or icon?', a: 'No. It makes a flat colour with one line of centred text.' },
    ],
    entities: ['Placeholder image', 'PNG', 'JPEG', 'SVG', 'Wireframe'],
    keywords: ['placeholder image generator', 'dummy image generator', 'placeholder png', 'blank image generator', 'mockup image'],
    metaTitle: 'Placeholder Image Generator: PNG, JPG or SVG, Any Size',
    metaDescription: 'Make a placeholder image of any size with your own colours and text, then save it as PNG, JPG or SVG. Free and made in your browser, nothing uploaded.',
  },
  {
    slug: 'color-blindness-simulator',
    answer:
      'Color Blindness Simulator shows how an image looks to people with protanopia, deuteranopia, tritanopia and achromatopsia. It makes one PNG for each type using published research matrices, all in your browser, so the image is never uploaded.',
    whatHeading: 'What are the types of colour blindness?',
    what: [
      { term: 'Protanopia and deuteranopia', definition: 'Missing red or green cones. Reds and greens become hard to tell apart. Red-green colour blindness affects roughly 1 in 12 men and 1 in 200 women.' },
      { term: 'Tritanopia and achromatopsia', definition: 'Tritanopia is missing blue cones, which confuses blues with greens and yellows with pinks. Achromatopsia is seeing no colour at all, only light and dark.' },
      { term: 'How it is simulated', definition: 'Each pixel is converted to linear light and passed through the full-severity matrices from Machado, Oliveira and Fernandes (2009). Achromatopsia uses the standard luminance weights.' },
    ],
    why: [
      { h: 'Check charts and maps', x: 'See whether a legend or colour scale still works when red and green look alike.' },
      { h: 'Review designs early', x: 'Spot buttons or status colours that rely on hue alone before they ship.' },
      { h: 'Private', x: 'Screenshots of unreleased work stay on your computer.' },
    ],
    how: [
      { h: 'Add an image to Color Blindness Simulator.', x: 'Drop a JPG, PNG, WebP or GIF, such as a screenshot or chart.' },
      { h: 'Choose the largest side.', x: 'Big photos are scaled down to this size first so the four versions are made quickly. Pick Full size to keep every pixel.' },
      { h: 'Press Simulate and compare.', x: 'Four previews appear. Download any of them or all at once.' },
    ],
    faqs: [
      { q: 'Is this exactly what a colour blind person sees?', a: 'It is a close model of the strongest form of each type. Many people have a milder form, so treat the results as the worst case.' },
      { q: 'What about transparency?', a: 'Transparent areas keep their transparency; only the colours are changed.' },
      { q: 'Does it work for animated GIFs?', a: 'Only the first frame is used, and the output is a still PNG.' },
    ],
    entities: ['Colour blindness', 'Protanopia', 'Deuteranopia', 'Tritanopia', 'Achromatopsia'],
    keywords: ['color blindness simulator', 'colour blind test image', 'protanopia simulator', 'deuteranopia simulator', 'cvd simulator'],
    metaTitle: 'Color Blindness Simulator: Protanopia, Deuteranopia',
    metaDescription: 'See how an image looks with protanopia, deuteranopia, tritanopia and achromatopsia, one PNG for each. Free, private and it runs in your browser.',
  },
]
