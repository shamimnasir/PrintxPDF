# PrintxPDF WordPress.org release and maintenance

**Status: LIVE on October 5, 2026.** WordPress.org approved the `printxpdf` slug for
account `affglad`. The first release is published at
https://wordpress.org/plugins/printxpdf/. SVN trunk was committed as revision 3728871
and version 1.0.0 was tagged as revision 3728877. The listing currently serves version
1.0.0 and reports fewer than 10 active installations.

`node scripts/build-wp-plugin.mjs` builds the package at
`dist-wp/printxpdf-wordpress-plugin-v<version>.zip` and copies the website download.

## Release 1.0.1: ready, not yet published

Version 1.0.1 is prepared in this repository and has **not** been committed to SVN.
`Version: 1.0.1` in `printxpdf/printxpdf.php`, the `PRINTXPDF_VERSION` constant,
`Stable tag: 1.0.1` in `printxpdf/readme.txt` and the POT header all agree, and
`readme.txt` carries a 1.0.1 changelog and upgrade notice.

What changed: the new PX logo on the directory icon and banners. The plugin's PHP, CSS and
JS are unchanged; the front-end buttons keep their neutral black-and-white styling, and the
settings screen keeps WordPress's own admin blue, which is WordPress's colour, not ours.

What goes where:

| Destination | Source in this repository |
| --- | --- |
| SVN `trunk/` | `wordpress-plugin/printxpdf/` (the contents, not the folder) |
| SVN `tags/1.0.1/` | a copy of `trunk/`, made by `svn copy` after trunk is committed |
| SVN `assets/` | `wordpress-plugin/assets/`: `icon-128x128.png`, `icon-256x256.png`, `banner-772x250.png`, `banner-1544x500.png`, `screenshot-1.png`, `screenshot-2.png`, `screenshot-3.png` |

The three screenshots show WordPress itself (Twenty Twenty-Five and wp-admin), not the
printxpdf.com design, so they did not need refreshing. The icon and banners already carry
the new logo.

To publish, run this on your own Mac from the repository root:

```sh
bash wordpress-plugin/release-1.0.1.sh
```

It checks that `svn` is installed (and prints `brew install subversion` if not), validates
the plugin with `scripts/build-wp-plugin.mjs`, checks out the SVN repository into a temporary
folder, rsyncs `trunk/` and `assets/`, adds new files and removes deleted ones, sets
`svn:mime-type image/png` on every PNG in `assets/`, shows `svn status`, and waits for you to
type `yes`. Then it commits trunk and assets, runs `svn copy trunk tags/1.0.1`, and commits
the tag. svn asks for the username `affglad` and the SVN password itself; the script never
handles the password and passes `--no-auth-cache`, so you are asked once per commit. It
refuses to run if `tags/1.0.1` already exists.

The ZIP `dist-wp/printxpdf-wordpress-plugin-v1.0.1.zip` is not uploaded anywhere for a
release: WordPress.org builds its own download from the SVN tag. The same file is copied to
`public/downloads/printxpdf-wordpress-plugin.zip` for the website's manual-download link.

---

## Review outcome and first release status

The review email requested brand/ownership clarification and removal of an
unnecessary `load_plugin_textdomain()` call. The submission was subsequently approved,
so those questions are resolved for this approved slug. Do not resubmit under another
account or request another slug.

The SVN repository is:

`https://plugins.svn.wordpress.org/printxpdf/`

The approved WordPress.org account is `affglad` (case-sensitive). SVN authentication
uses the WordPress.org username and an SVN password generated from the account
profile, not the account email or normal password. The initial release is complete;
future releases should follow the version and tagging procedure below.

## Historical ownership verification requested during review

`wordpress-plugin/printxpdf/readme.txt` reads:

```
Contributors: affglad
```

`affglad` is the WordPress.org username used for the approved listing.

The reviewer offered the DNS TXT value `wordpressorg-affglad-verification` as one
possible proof while the submission was pending. The later approval supersedes this
pending-review checklist; do not add DNS records solely on the basis of this old note.

## Directory artwork

These images live in the SVN `assets/` directory, **not** inside the plugin ZIP.
The prepared assets are in this repository's `wordpress-plugin/assets/` directory.

| File | Size | Notes |
| --- | --- | --- |
| `icon-128x128.png` | 128 × 128 | Shown in search results and the plugin installer. |
| `icon-256x256.png` | 256 × 256 | Retina variant. Same artwork, same crop. |
| `banner-772x250.png` | 772 × 250 | Header on the plugin page. |
| `banner-1544x500.png` | 1544 × 500 | Retina variant. |

`.jpg` is accepted for banners; `icon.svg` is accepted in place of the two PNGs.
Artwork must be family friendly and must not use anyone else's trademarks or logos.

## Directory screenshots

`readme.txt` declares three screenshots. Each numbered item must have a matching
image file in the SVN `assets/` directory or the listing shows a broken image.

| Caption in `== Screenshots ==` | Required file |
| --- | --- |
| 1. The button row below a post, using the plugin's own minimal styling. | `screenshot-1.png` |
| 2. Settings > PrintxPDF, with placement, buttons, post types and alignment. | `screenshot-2.png` |
| 3. The external service disclosure on the settings screen. | `screenshot-3.png` |

These were captured from a real WordPress Playground install with the plugin active.

## Release validation and remaining compatibility checks

- **`Tested up to: 7.1`** — the public directory currently displays 7.1.2, its current
  patch release. Only change this field to a newer major/minor series after testing the
  plugin against that series; never claim a version that has not been tested.
  <https://developer.wordpress.org/plugins/wordpress-org/plugin-developer-faq/>
- **Run Plugin Check.** Install the official
  [Plugin Check (PCP)](https://wordpress.org/plugins/plugin-check/) plugin on a test
  site, run it against PrintxPDF, and clear anything it reports. The review team runs
  it. This repository's linter approximates PCP but is not a substitute for it.
- **Run with `WP_DEBUG` and `WP_DEBUG_LOG` on.** The review checklist requires zero
  PHP notices and zero JS console errors.
- **Validate the readme** at <https://wordpress.org/plugins/developers/readme-validator/>.
- **Confirm the service pages are live**: <https://printxpdf.com/terms> and
  <https://printxpdf.com/privacy> must resolve, because `readme.txt` and the settings
  screen both link to them as the external-service disclosure. If either 404s at
  review time, the submission is rejected under the serviceware requirements.

---

## Step 1 — build the submission ZIP

```sh
node scripts/build-wp-plugin.mjs        # must exit 0, with no --draft
```

Produces:

- `dist-wp/printxpdf-wordpress-plugin-v1.0.1.zip`: the reviewable package (1.0.0 was the file uploaded for review)
- `public/downloads/printxpdf-wordpress-plugin.zip` — copy for the website

The archive contains exactly one top-level directory, `printxpdf/`. Confirm with
`unzip -l dist-wp/printxpdf-wordpress-plugin-v1.0.1.zip`.

Do **not** put icons, banners or screenshots in this ZIP. They go in SVN `assets/`.

## Historical step 2 — submit for review

1. Go to <https://wordpress.org/plugins/developers/add/> while signed in.
2. Upload the ZIP. The uploader runs an automated check immediately and will reject
   obvious problems (bad readme, duplicate slug, missing headers) before a human sees it.
3. The requested slug is derived from `Plugin Name:` in the main file. Ours resolves to
   `printxpdf`. Confirm the slug shown on the confirmation screen is `printxpdf` — if
   it is anything else, the text domain, `languages/printxpdf.pot`, option prefix and
   directory name all assume `printxpdf` and would need changing.

**Naming / trademark note (Guideline 17).** "PrintxPDF" is our own brand and the slug
begins with it, which is exactly what the guideline requires: a slug may not *begin*
with someone else's trademark. "PDF" is a generic file format, not a protected mark in
this context, and it does not lead the slug. If the automated check ever objects to a
term in the display name, the fix is to edit `Plugin Name:` in **both**
`printxpdf/printxpdf.php` and the `=== ... ===` line of `readme.txt` so they match.
<https://developer.wordpress.org/plugins/wordpress-org/detailed-plugin-guidelines/>

## Historical step 3 — wait for the review

- An automated confirmation email arrives at once. That is **not** approval.
- A human review follows. Expect days to several weeks; the queue length varies and
  no SLA is published.
- The team emails findings from Help Scout. Reply **to that email thread** with a
  fixed ZIP attached — do not resubmit through the form, and do not open a second
  submission. Each round trip restarts the wait.
- Approval mail contains your SVN URL:
  `https://plugins.svn.wordpress.org/printxpdf/`
  At that stage, nothing was public until the first SVN commit and tag. That initial
  release is now live at https://wordpress.org/plugins/printxpdf/.

## First SVN release (completed)

```sh
svn checkout https://plugins.svn.wordpress.org/printxpdf/ printxpdf-svn
cd printxpdf-svn
```

The checkout has three top-level directories:

```
printxpdf-svn/
  trunk/     <- the plugin's current source
  tags/      <- one immutable directory per released version
  branches/  <- unused for this plugin
  assets/    <- icons, banners, screenshots (created by you; NOT in the ZIP)
```

Populate them:

```sh
# 1. trunk = the contents of wordpress-plugin/printxpdf/ (not the folder itself)
rsync -a --delete ../wordpress-plugin/printxpdf/ trunk/

# 2. assets = the artwork from Blockers 2 and 3
mkdir -p assets
cp /path/to/icon-128x128.png   assets/
cp /path/to/icon-256x256.png   assets/
cp /path/to/banner-772x250.png assets/
cp /path/to/banner-1544x500.png assets/
cp /path/to/screenshot-1.png   assets/
cp /path/to/screenshot-2.png   assets/
cp /path/to/screenshot-3.png   assets/

svn add --force trunk assets
svn commit -m "Initial release: PrintxPDF 1.0.0"
```

Then tag the release. The tag is what users actually install, because `Stable tag`
in `trunk/readme.txt` points at it:

```sh
svn copy trunk tags/1.0.0
svn commit -m "Tag 1.0.0"
```

`Stable tag: 1.0.0` must appear in **both** `trunk/readme.txt` and
`tags/1.0.0/readme.txt`, and must equal `Version: 1.0.0` in `printxpdf.php`.
The build linter enforces the version/stable-tag match; keeping the tagged copy in
sync is on you. <https://developer.wordpress.org/plugins/wordpress-org/how-your-readme-txt-works/>

The initial trunk commit completed at r3728871 and the `1.0.0` tag at r3728877 on
October 5, 2026. The listing is live at https://wordpress.org/plugins/printxpdf/.

The commands above are retained as a record of the release process. Do not repeat the
initial-release commit or tag; use the later-version process below for future updates.

## Releasing later versions

1. Bump `Version:` in `printxpdf.php` **and** `Stable tag:` in `readme.txt` together.
2. Add a `== Changelog ==` entry and an `== Upgrade Notice ==` entry.
3. `node scripts/build-wp-plugin.mjs` — it fails if the two versions disagree.
4. `rsync` into `trunk/`, commit, then `svn copy trunk tags/<version>` and commit.
   `wordpress-plugin/release-1.0.1.sh` does this step for 1.0.1; copy it and change
   `VERSION` for the next release.

Commit releases, not work in progress: Guideline 14 asks you not to use SVN as a
development repository. Readme-only and artwork-only changes do not need a version bump.

---

## What an agent could not verify

These need a running WordPress install and are unverified as of this writing:

- The settings screen rendering inside real `wp-admin` styling.
- `the_content` placement against a real theme, and the print stylesheet's effect on
  real theme chrome.
- Behaviour under `WP_DEBUG` on WordPress 7.1.
- The output of the official Plugin Check plugin.
- Multisite activation and the per-site uninstall loop in `uninstall.php`.
- Interaction with caching and script-optimisation plugins.

## Decisions a human still owns

- The WordPress.org username, and whether to list more than one contributor.
- Whether to add a `Donate link:` header (currently absent, deliberately).
- Whether to add a custom Gutenberg block in a later version. 1.0.0 deliberately ships
  none: an earlier draft registered one from an inline `wp.*` script that nobody could
  test in a real editor, which risks exactly the JS errors the review checklist
  prohibits. The Shortcode block covers the block editor today, and the FAQ says so.
  If a block is added later it should use a real `block.json` with an enqueued
  `editorScript`, and it must be exercised in a live editor before release.
- Whether `Requires at least: 6.0` is still the floor you want to support.
