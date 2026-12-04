import type { ToolContent } from '../types'

export const CONTENT: ToolContent[] = [
  {
    slug: 'social-character-counter',
    answer:
      'Social Media Character Counter checks one post against nine limits at once: X 280, Threads 500, Instagram caption 2,200, LinkedIn post 3,000, Facebook post 63,206, TikTok caption 4,000, YouTube title 100 and description 5,000, and a 160 character meta description. Links are counted the way X counts them.',
    whatHeading: 'How does X count characters?',
    what: [
      {
        term: 'Weighted counting on X',
        definition:
          'X shortens every link, so any link costs 23 characters however long or short it is. Emoji count as 2, and so do most Chinese, Japanese and Korean characters. Latin, Cyrillic, Greek, Arabic and Hebrew letters count as 1. This counter applies those rules to the X row.',
      },
      {
        term: 'Other platforms',
        definition:
          'Instagram, LinkedIn, Facebook, TikTok, Threads and YouTube are counted one per visible character, so an emoji with a skin tone counts once. Their apps can differ slightly on some emoji, so leave a few characters spare when you are close to a limit.',
      },
    ],
    why: [
      { h: 'Write once, check everywhere', x: 'See at a glance which platforms a post fits and which need a shorter version.' },
      { h: 'Long links stop being a problem', x: 'A 120 character link costs 23 on X. The counter shows the real figure, not the raw length.' },
      { h: 'Drafts stay private', x: 'Counting happens in your browser. Unpublished posts are never uploaded.' },
    ],
    how: [
      { h: 'Write or paste your post into Social Media Character Counter.', x: 'Include the links and hashtags you plan to use.' },
      { h: 'Read each platform\'s row.', x: 'Every row shows characters used against the limit, and how many are left or over.' },
      { h: 'Trim or split.', x: 'Edit until each row fits, or split a long post with the [Thread Splitter](/tools/thread-splitter).' },
    ],
    faqs: [
      { q: 'Is the X limit 280 for everyone?', a: '280 is the limit for standard accounts. Paid X accounts can post much longer text, but only the first 280 characters show before "Show more".' },
      { q: 'Why does my X count look lower than the character count?', a: 'Because a long link is counted as 23. It can also look higher, since emoji and many Asian characters count as 2.' },
      { q: 'Is the meta description limit exact?', a: 'No. Search engines cut descriptions by pixel width, which is roughly 150 to 160 characters. Treat 160 as a guide.' },
    ],
    entities: ['X (Twitter)', 'Instagram', 'LinkedIn', 'Facebook', 'TikTok', 'YouTube', 'Threads'],
    keywords: ['social media character counter', 'twitter character counter', 'tweet length checker', 'instagram caption character limit', 'linkedin character limit'],
    metaTitle: 'Social Media Character Counter: X, Instagram, LinkedIn',
    metaDescription: 'Check one post against X, Instagram, LinkedIn, Facebook, TikTok, YouTube and Threads limits at once, with links counted as X does. Free.',
  },
  {
    slug: 'instagram-line-breaks',
    answer:
      'Instagram Line Breaks keeps the spacing in your captions and bios. Instagram removes empty lines between paragraphs, so this tool puts an invisible character on each blank line and trims trailing spaces. Paste the result into Instagram and your paragraphs stay apart.',
    whatHeading: 'Why does Instagram remove line breaks?',
    what: [
      {
        term: 'Collapsed blank lines',
        definition:
          'Instagram treats a line with nothing on it, or only spaces, as empty and squeezes it out, so separate paragraphs run together. A line holding a character Instagram does not strip survives. This tool uses the Braille blank, U+2800, which looks like nothing at all.',
      },
    ],
    why: [
      { h: 'Readable captions', x: 'Short paragraphs with space between them are easier to read on a phone than one long block.' },
      { h: 'Hashtags set apart', x: 'Keep a gap between your caption and the hashtags at the end.' },
      { h: 'No apps or accounts', x: 'Paste, copy and post. The text never leaves your browser.' },
    ],
    how: [
      { h: 'Write your caption in Instagram Line Breaks.', x: 'Leave blank lines wherever you want space.' },
      { h: 'Copy the result.', x: 'Each blank line now carries an invisible character.' },
      { h: 'Paste it into Instagram.', x: 'The spacing appears in the caption, the bio or a comment just as you wrote it.' },
    ],
    faqs: [
      { q: 'Will people see the invisible character?', a: 'No. It shows as an empty line. If you prefer something visible, choose a small dot or a full stop instead.' },
      { q: 'Does it work for bios and comments?', a: 'Yes. The same rule applies everywhere in Instagram, so the same fix works.' },
      { q: 'Does it count towards the 2,200 character limit?', a: 'Yes, one character per blank line. Check the total with the [Social Media Character Counter](/tools/social-character-counter).' },
    ],
    entities: ['Instagram', 'Caption', 'Unicode', 'Braille Pattern Blank'],
    keywords: ['instagram line breaks', 'instagram caption spacing', 'line break generator instagram', 'instagram paragraph spacing'],
    metaTitle: 'Instagram Line Breaks: Keep Spacing in Captions',
    metaDescription: 'Keep blank lines in Instagram captions and bios. Adds an invisible character to each empty line so the spacing survives. Free and in your browser.',
  },
  {
    slug: 'thread-splitter',
    answer:
      'Thread Splitter turns a long post into a numbered thread for X, Threads, Bluesky or Mastodon. It breaks at paragraph and sentence ends where it can, then between words, and counts the number label so no post runs over the limit. Each post has its own copy button.',
    whatHeading: 'How is the text split?',
    what: [
      {
        term: 'Natural break points',
        definition:
          'Posts are filled sentence by sentence. A new post starts at a paragraph break once the current one is half full, so ideas stay together. Only a sentence longer than a whole post is split between words, and only a word longer than a post is cut.',
      },
    ],
    why: [
      { h: 'Never over the limit', x: 'The "1/5" label is counted too, and the split is redone if the number of posts changes the label\'s width.' },
      { h: 'Counted the X way', x: 'With the X setting, links count as 23 and emoji as 2, exactly as X counts them.' },
      { h: 'Your numbering style', x: 'Put the number at the start or end, with or without brackets, or leave numbers off.' },
    ],
    how: [
      { h: 'Paste your text into Thread Splitter.', x: 'Keep your paragraphs; they guide where posts break.' },
      { h: 'Pick the platform and numbering.', x: 'X, Threads, Bluesky, Mastodon or a custom length, and a numbering style.' },
      { h: 'Copy each post in turn.', x: 'Every post shows its own length next to it.' },
    ],
    faqs: [
      { q: 'Does it post the thread for me?', a: 'No. It prepares the posts so you can copy them into the app one by one. It never connects to your accounts.' },
      { q: 'Why is the last post short?', a: 'Posts are filled in order, so whatever is left goes in the last one. Moving a sentence between paragraphs changes where the breaks fall.' },
      { q: 'Are line breaks kept?', a: 'Yes. Paragraph breaks and single line breaks inside a post are kept as you wrote them.' },
    ],
    entities: ['X (Twitter)', 'Threads', 'Bluesky', 'Mastodon', 'Thread'],
    keywords: ['thread splitter', 'tweet splitter', 'twitter thread maker', 'split text into tweets', 'thread generator'],
    metaTitle: 'Thread Splitter: Long Text Into Numbered Posts',
    metaDescription: 'Split long text into a numbered thread for X, Threads, Bluesky or Mastodon, breaking at sentence ends so no post runs over. Free and private.',
  },
  {
    slug: 'hashtag-formatter',
    answer:
      'Hashtag Formatter turns a list of words and phrases into clean hashtags. It removes spaces and punctuation, drops duplicates even when the capitals differ, skips tags made only of numbers, and can capitalise each word, as in #SmallBusiness. Set a maximum, such as Instagram\'s 30.',
    whatHeading: 'What makes a hashtag valid?',
    what: [
      {
        term: 'Hashtag rules',
        definition:
          'A hashtag is # followed by letters, numbers or underscores, with no spaces or punctuation. A space or a full stop ends it, and a tag made only of digits, such as #2025, does not become a link on most platforms. Accented letters are fine.',
      },
    ],
    why: [
      { h: 'Easier to read', x: 'Capitalising each word, #SocialMediaTips rather than #socialmediatips, helps people and screen readers.' },
      { h: 'No wasted tags', x: 'Duplicates and digit-only tags are dropped, so each one you post counts.' },
      { h: 'Stay under the limit', x: 'Cap the list at 30 for Instagram, or fewer if you prefer.' },
    ],
    how: [
      { h: 'Paste your words into Hashtag Formatter.', x: 'One phrase per line or separated by commas. Existing # signs are fine.' },
      { h: 'Choose the style.', x: 'Capitalise each word or use lower case, treat every word as its own tag, set the maximum and the separator.' },
      { h: 'Copy the hashtags.', x: 'Paste them at the end of your caption.' },
    ],
    faqs: [
      { q: 'How many hashtags can I use?', a: 'Instagram allows up to 30 on a post. Other platforms have no hard cap, but a few relevant tags usually work better than many.' },
      { q: 'Does it suggest hashtags?', a: 'No. It formats the words you give it. It does not look up popular or trending tags.' },
      { q: 'Why was my hashtag dropped?', a: 'Either it duplicated an earlier one, ignoring capitals, or it had no letters at all.' },
    ],
    entities: ['Hashtag', 'Instagram', 'CamelCase', 'Screen reader'],
    keywords: ['hashtag formatter', 'hashtag generator', 'camelcase hashtags', 'instagram hashtags', 'hashtag maker'],
    metaTitle: 'Hashtag Formatter: Clean CamelCase Hashtags',
    metaDescription: 'Turn words and phrases into clean hashtags: punctuation removed, duplicates dropped, CamelCase for readability and a maximum count. Free.',
  },
  {
    slug: 'url-cleaner',
    answer:
      'URL Cleaner removes tracking parameters from links: utm tags, fbclid, gclid, msclkid, mc_eid, HubSpot and Matomo tags, and share codes from YouTube, X, Amazon and TikTok. Paste one link, a list, or text containing links. Everything else in the address is left exactly as it was.',
    whatHeading: 'What are tracking parameters?',
    what: [
      {
        term: 'Tracking parameters',
        definition:
          'Extra pieces added after the ? in a link, such as utm_source=newsletter or fbclid=IwAR0..., that tell the site where a visitor came from. They do not change the page you see, so removing them gives a shorter, cleaner link that still works.',
      },
    ],
    why: [
      { h: 'Share tidy links', x: 'A link without a long string of codes looks trustworthy and fits better in a post.' },
      { h: 'Share less about yourself', x: 'Some share codes tie a link back to the account that shared it. Cleaning removes them.' },
      { h: 'Nothing else changes', x: 'Parameters the page needs, such as a product id or a search term, are kept, as are the path and the #section.' },
    ],
    how: [
      { h: 'Paste links into URL Cleaner.', x: 'One per line, or a whole message with links inside it.' },
      { h: 'Read the count.', x: 'It says how many tracking parameters were removed from how many links.' },
      { h: 'Copy the clean text.', x: 'The surrounding text is kept, only the links change.' },
    ],
    faqs: [
      { q: 'Could cleaning break a link?', a: 'Rarely. Only known tracking names are removed. Short codes such as si or ref are removed only on sites where they are known to be tracking, like YouTube and Amazon.' },
      { q: 'Does it expand short links such as bit.ly?', a: 'No. That would mean visiting the link. Only the text of the address is changed.' },
      { q: 'Can I add my own campaign tags instead?', a: 'Yes, with the [UTM Builder](/tools/utm-builder).' },
    ],
    entities: ['UTM parameters', 'Facebook Click Identifier', 'Google Click Identifier', 'Query string', 'Privacy'],
    keywords: ['url cleaner', 'remove utm parameters', 'remove tracking from url', 'clean link', 'remove fbclid', 'strip query parameters'],
    metaTitle: 'URL Cleaner: Remove utm, fbclid and Tracking Codes',
    metaDescription: 'Remove utm tags, fbclid, gclid and other tracking parameters from one link or a whole list, leaving the rest intact. Free and in your browser.',
  },
  {
    slug: 'utm-builder',
    answer:
      'UTM Builder adds campaign tags to a link so your analytics can tell where visits came from. Enter the page address, source, medium and campaign, plus an optional term and content, and get a tagged link ready to paste. Existing tags are replaced, other parameters kept.',
    whatHeading: 'What are UTM parameters?',
    what: [
      {
        term: 'UTM tags',
        definition:
          'Five standard labels added to a link: utm_source (where, such as newsletter), utm_medium (what kind, such as email), utm_campaign (which promotion), utm_term (a paid keyword) and utm_content (which link in a message). Google Analytics and most other analytics tools read them.',
      },
    ],
    why: [
      { h: 'Know which posts work', x: 'Tag each link and your reports show visits from each newsletter, post or ad separately.' },
      { h: 'Consistent naming', x: 'Lower case and underscores by default, so "Email" and "email" do not become two sources in your reports.' },
      { h: 'Safe with existing links', x: 'Old utm tags are replaced, while the page\'s own parameters and #section stay in place.' },
    ],
    how: [
      { h: 'Enter the page address in UTM Builder.', x: 'With or without https://.' },
      { h: 'Fill in source, medium and campaign.', x: 'Add a term or content label if you need to tell links apart.' },
      { h: 'Copy the tagged link.', x: 'It updates as you type. To remove tags later, use the [URL Cleaner](/tools/url-cleaner).' },
    ],
    faqs: [
      { q: 'Which fields are required?', a: 'Source is the one analytics needs most. Medium and campaign are strongly recommended. Term and content are optional.' },
      { q: 'Should I tag links to my own site from my own site?', a: 'No. Tags on internal links start a new session in many analytics tools and hide where the visitor really came from. Use them on links from outside.' },
      { q: 'Does this shorten the link?', a: 'No. It only adds the tags. Use any link shortener afterwards if you want a short version.' },
    ],
    entities: ['UTM parameters', 'Google Analytics', 'Campaign tracking', 'Query string'],
    keywords: ['utm builder', 'utm link generator', 'campaign url builder', 'utm parameters', 'google analytics utm'],
    metaTitle: 'UTM Builder: Campaign Link Generator',
    metaDescription: 'Build a campaign link with utm_source, utm_medium, utm_campaign, utm_term and utm_content for Google Analytics. Free and runs in your browser.',
  },
  {
    slug: 'social-image-resizer',
    answer:
      'Social Media Image Resizer makes pictures the exact size each platform wants: Instagram posts and stories, X, LinkedIn, Facebook covers, YouTube thumbnails and banners, Pinterest pins and Open Graph previews. Fill the frame by cropping, or fit the whole picture on a coloured background.',
    whatHeading: 'Cover or contain?',
    what: [
      {
        term: 'Fill the frame (cover)',
        definition:
          'The picture is scaled until it covers the whole frame, then centred, so the edges that stick out are cropped. Nothing is stretched. Best for photos.',
      },
      {
        term: 'Show the whole picture (contain)',
        definition:
          'The picture is scaled until it fits inside the frame, and the space left over is filled with a colour you choose. Nothing is cropped. Best for logos, charts and screenshots.',
      },
    ],
    why: [
      { h: 'Twelve sizes ready to pick', x: 'From 1080 by 1080 for an Instagram post to 2560 by 1440 for a YouTube banner, with no numbers to look up.' },
      { h: 'Several pictures at once', x: 'Drop a batch and download them all, one by one or as a ZIP.' },
      { h: 'Your photos stay with you', x: 'Resizing happens in your browser. Pictures are never uploaded.' },
    ],
    how: [
      { h: 'Drop your pictures into Social Media Image Resizer.', x: 'JPG, PNG, WebP and GIF all work.' },
      { h: 'Choose the size and fit.', x: 'Pick the platform, then crop to fill or pad to fit, and JPG or PNG.' },
      { h: 'Press Resize the pictures and download.', x: 'A preview of each appears above the download list.' },
    ],
    faqs: [
      { q: 'Can I choose which part is cropped?', a: 'Not here: the crop is always centred. If the subject is off to one side, crop the picture roughly first, then resize it here.' },
      { q: 'Will a small picture look sharp?', a: 'A picture smaller than the frame is enlarged and may look soft. The result tells you when that happened.' },
      { q: 'Can it open HEIC photos from an iPhone?', a: 'Only in browsers that can already show HEIC, such as Safari. Elsewhere, convert them to JPG first.' },
    ],
    entities: ['Instagram', 'YouTube thumbnail', 'LinkedIn banner', 'Open Graph', 'Pinterest', 'Aspect ratio'],
    keywords: ['social media image resizer', 'resize image for instagram', 'youtube thumbnail size', 'linkedin banner size', 'instagram post size'],
    metaTitle: 'Social Media Image Resizer: Every Platform Size',
    metaDescription: 'Resize pictures to exact sizes for Instagram, X, LinkedIn, Facebook, YouTube, Pinterest and Open Graph, cropped or padded. Free and private.',
  },
  {
    slug: 'og-image-maker',
    answer:
      'Open Graph Image Maker draws a 1200 by 630 link preview image from your title, subtitle and site name, in your own background, text and accent colours, with four layouts. Long titles wrap and shrink to fit. Download it as a PNG for the og:image tag.',
    whatHeading: 'What is an Open Graph image?',
    what: [
      {
        term: 'og:image',
        definition:
          'The picture that appears when a link is shared on social networks and in chat apps. A page sets it with a meta tag, og:image. The common size is 1200 by 630 pixels, a ratio of about 1.91 to 1, which suits Facebook, LinkedIn, X and most messengers.',
      },
    ],
    why: [
      { h: 'Every page gets a proper preview', x: 'Pages without an image share as a bare link. A clear title card gets more clicks.' },
      { h: 'Text always fits', x: 'Titles wrap onto several lines and the size steps down until they fit, ending with an ellipsis only if the title is very long.' },
      { h: 'No design app needed', x: 'Type, pick colours, download. It is drawn in your browser.' },
    ],
    how: [
      { h: 'Enter your title in Open Graph Image Maker.', x: 'Add a subtitle and a site name if you like.' },
      { h: 'Choose a layout and colours.', x: 'Left aligned, centred, a band along the bottom or a panel on the left.' },
      { h: 'Press Make the image and download the PNG.', x: 'Upload it to your site and point the og:image tag at it.' },
    ],
    faqs: [
      { q: 'Which font does it use?', a: 'Your device\'s standard system font, so the image looks slightly different on a Mac, Windows or Android.' },
      { q: 'Can I add a logo or a photo?', a: 'Not in this tool. It makes text cards. To fit a photo to 1200 by 630, use the [Social Media Image Resizer](/tools/social-image-resizer) with the Open Graph size.' },
      { q: 'Does it add the meta tag to my site?', a: 'No. Upload the image to your site and add the og:image tag yourself, or set it in your CMS.' },
    ],
    entities: ['Open Graph protocol', 'og:image', 'Link preview', 'Twitter card', 'PNG'],
    keywords: ['open graph image generator', 'og image maker', 'social share image', 'link preview image', 'og:image size'],
    metaTitle: 'Open Graph Image Maker: 1200 x 630 Link Previews',
    metaDescription: 'Make a 1200 by 630 link preview image with your title, subtitle and colours, in four layouts, and download it as a PNG. Free and in your browser.',
  },
  {
    slug: 'profile-picture-maker',
    answer:
      'Profile Picture Maker crops a photo into a circle, a rounded square or a square, centred, at 400, 800 or 1024 pixels. Zoom in, move the crop up or down, and add a coloured border if you like. The PNG has a transparent background outside the shape.',
    whatHeading: 'Why a transparent PNG?',
    what: [
      {
        term: 'Transparency',
        definition:
          'A PNG can store see-through pixels. Outside the circle or rounded square the image is empty, so it sits cleanly on any background, light or dark, in a slide, a website or an email signature, without a white box around it.',
      },
    ],
    why: [
      { h: 'Ready for any profile', x: 'Square sizes that every platform accepts, already cropped to the shape most of them show.' },
      { h: 'Frame your face', x: 'Zoom in and move the crop up or down to keep your face in the middle.' },
      { h: 'Private', x: 'Your photo is cropped in this browser tab and never uploaded.' },
    ],
    how: [
      { h: 'Drop your photo into Profile Picture Maker.', x: 'JPG, PNG and WebP all work.' },
      { h: 'Choose the shape, size and framing.', x: 'Zoom, move the crop and add a border if you want one.' },
      { h: 'Press Make the picture and download.', x: 'Check the preview, and adjust and press again if needed.' },
    ],
    faqs: [
      { q: 'Do platforms need a round picture?', a: 'Most crop your upload to a circle themselves. A pre-cropped PNG is handy where they do not, such as slides, signatures and websites.' },
      { q: 'Can I move the crop sideways?', a: 'Not yet. The crop is centred left to right and can move up or down. Crop the photo first if your face is far to one side.' },
      { q: 'Which size should I pick?', a: '800 suits almost every platform. Use 1024 for a sharp picture on large screens, and 400 for email signatures.' },
    ],
    entities: ['Profile picture', 'Avatar', 'PNG', 'Transparency'],
    keywords: ['profile picture maker', 'circle crop image', 'round profile picture', 'avatar maker', 'pfp maker'],
    metaTitle: 'Profile Picture Maker: Circle Crop With Border',
    metaDescription: 'Crop a photo into a round or rounded square profile picture with a transparent background and an optional border, up to 1024 pixels. Free.',
  },
]
