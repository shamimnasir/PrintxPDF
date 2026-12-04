#!/usr/bin/env bash
# Publish PrintxPDF 1.0.1 to the WordPress.org plugin directory.
#
#   bash wordpress-plugin/release-1.0.1.sh
#
# Follows "Releasing later versions" in wordpress-plugin/SUBMISSION.md:
#   1. validate the plugin with scripts/build-wp-plugin.mjs (fails if Version and Stable tag disagree)
#   2. check out https://plugins.svn.wordpress.org/printxpdf/ into a temporary folder
#   3. rsync wordpress-plugin/printxpdf/ into trunk/ and wordpress-plugin/assets/ into assets/
#   4. show `svn status` and ask before anything is sent
#   5. commit trunk and assets, then `svn copy trunk tags/1.0.1` and commit the tag
#
# svn asks for the WordPress.org username (affglad) and the SVN password itself. This script
# never reads, stores or prints a password, and passes --no-auth-cache so svn does not save
# it either; you will be asked once per commit.
set -euo pipefail

VERSION="1.0.1"
SVN_URL="https://plugins.svn.wordpress.org/printxpdf/"
SVN_USER="affglad"

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO="$(cd "$HERE/.." && pwd)"
PLUGIN="$REPO/wordpress-plugin/printxpdf"
ASSETS="$REPO/wordpress-plugin/assets"

say() { printf '\n==> %s\n' "$*"; }
die() { printf '\nERROR: %s\n' "$*" >&2; exit 1; }

# ---------------------------------------------------------------- prerequisites
if ! command -v svn >/dev/null 2>&1; then
  echo "Subversion (svn) is not installed. Install it with:"
  echo
  echo "  brew install subversion"
  echo
  echo "then run this script again. Homebrew no longer builds it for Intel Macs; there, use Docker:"
  echo
  echo "  bash wordpress-plugin/release-docker.sh"
  exit 1
fi
command -v rsync >/dev/null 2>&1 || die "rsync is not installed."
# PXP_SKIP_VALIDATE=1 when the validation already ran on the host (the Docker route below)
if [ "${PXP_SKIP_VALIDATE:-}" != 1 ]; then
  command -v node >/dev/null 2>&1 || die "node is not installed; it is needed to validate the plugin first."
fi

[ -f "$PLUGIN/printxpdf.php" ] || die "cannot find $PLUGIN/printxpdf.php"
[ -d "$ASSETS" ] || die "cannot find $ASSETS"

# ---------------------------------------------------------------- version check
php_version="$(sed -n 's/^ \* Version:[[:space:]]*//p' "$PLUGIN/printxpdf.php" | head -n 1 | tr -d '[:space:]')"
stable_tag="$(sed -n 's/^Stable tag:[[:space:]]*//p' "$PLUGIN/readme.txt" | head -n 1 | tr -d '[:space:]')"
[ "$php_version" = "$VERSION" ] || die "printxpdf.php says Version $php_version, expected $VERSION"
[ "$stable_tag" = "$VERSION" ] || die "readme.txt says Stable tag $stable_tag, expected $VERSION"
grep -q "^= $VERSION =" "$PLUGIN/readme.txt" || die "readme.txt has no changelog entry for $VERSION"

if [ "${PXP_SKIP_VALIDATE:-}" != 1 ]; then
  say "Validating the plugin with scripts/build-wp-plugin.mjs"
  (cd "$REPO" && node scripts/build-wp-plugin.mjs)
fi

# ---------------------------------------------------------------- checkout
WORK="$(mktemp -d "${TMPDIR:-/tmp}/printxpdf-svn.XXXXXX")"
cleanup() { rm -rf "$WORK"; }
trap cleanup EXIT

say "Checking out $SVN_URL into $WORK"
svn checkout --non-interactive "$SVN_URL" "$WORK/printxpdf-svn"
cd "$WORK/printxpdf-svn"

if [ -e "tags/$VERSION" ]; then
  die "tags/$VERSION already exists in SVN. A released tag is never overwritten; bump the version instead."
fi

# ---------------------------------------------------------------- copy files in
say "Copying wordpress-plugin/printxpdf/ into trunk/"
mkdir -p trunk assets
rsync -a --delete --exclude '.svn' --exclude '.DS_Store' --exclude '.*' "$PLUGIN/" trunk/

say "Copying wordpress-plugin/assets/ into assets/"
rsync -a --delete --exclude '.svn' --exclude '.DS_Store' --exclude '.*' "$ASSETS/" assets/

# new files get added, files that disappeared get removed
svn status trunk assets | while IFS= read -r line; do
  code="${line:0:1}"
  path="${line:8}"
  case "$code" in
    '?') svn add --quiet --parents "$path" ;;
    '!') svn delete --quiet "$path" ;;
  esac
done

# PNGs must be served as images, not downloads
found_png=0
for png in assets/*.png; do
  [ -e "$png" ] || continue
  found_png=1
  svn propset --quiet svn:mime-type image/png "$png"
done
[ "$found_png" = 1 ] || die "no PNG files ended up in assets/"
for jpg in assets/*.jpg assets/*.jpeg; do
  [ -e "$jpg" ] || continue
  svn propset --quiet svn:mime-type image/jpeg "$jpg"
done

# ---------------------------------------------------------------- review
say "svn status (A added, M modified, D deleted, blank first column with M after it = property change)"
svn status trunk assets

if [ -z "$(svn status trunk assets)" ]; then
  die "nothing changed in trunk or assets; is $VERSION already committed?"
fi

echo
echo "About to commit trunk/ and assets/ as PrintxPDF $VERSION, then create tags/$VERSION."
echo "svn will ask for the password of WordPress.org user '$SVN_USER'."
printf 'Type yes to continue: '
read -r answer
if [ "$answer" != "yes" ]; then
  echo "Stopped. Nothing was sent to WordPress.org."
  exit 1
fi

# ---------------------------------------------------------------- commit
say "Committing trunk and assets"
svn commit --username "$SVN_USER" --no-auth-cache \
  -m "Release PrintxPDF $VERSION: new logo and directory artwork" trunk assets

say "Tagging $VERSION"
svn update --quiet
svn copy trunk "tags/$VERSION"
svn commit --username "$SVN_USER" --no-auth-cache -m "Tag $VERSION" "tags/$VERSION"

say "Done. PrintxPDF $VERSION is in trunk and tags/$VERSION."
echo "The directory usually updates within a few minutes: https://wordpress.org/plugins/printxpdf/"
