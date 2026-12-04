#!/usr/bin/env bash
# Runs release-1.0.1.sh inside a throwaway Alpine container that has svn, for Macs where Homebrew
# cannot install Subversion (Intel). The plugin is validated on this machine first; the container
# only checks out, copies and commits. svn asks for the password inside the container, and
# --no-auth-cache in the release script keeps it from being saved.
set -euo pipefail
REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
(cd "$REPO" && node scripts/build-wp-plugin.mjs)
docker run --rm -it -e PXP_SKIP_VALIDATE=1 -v "$REPO/wordpress-plugin:/repo/wordpress-plugin:ro" alpine:3.20 \
  sh -c 'apk add --no-cache --quiet subversion rsync bash && bash /repo/wordpress-plugin/release-1.0.1.sh'
