#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
dest=$(mktemp -d)
trap 'rm -rf "$dest"' EXIT
git clone --quiet --depth=1 https://github.com/Help9326/kuronyx-site.git "$dest"
test "$(cat "$dest/CNAME")" = kuronyx.ir
git archive HEAD:docs | tar xf - -C "$dest"
cd "$dest"
git add .
if ! git diff --cached --quiet; then
  git -c user.name=Help9326 -c user.email=Help9326@users.noreply.github.com commit -m 'Sync KURONYX download page'
  git push origin main
fi
