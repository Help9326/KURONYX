#!/usr/bin/env bash
# Run from a clean, pushed main branch with the verified public builds only.
set -euo pipefail
cd "$(dirname "$0")/.."
version=$(sed -n "s/.*versionName '\\([^']*\\)'.*/\\1/p" app/build.gradle)
[[ "$version" =~ ^[0-9]+\.[0-9]+(\.[0-9]+)?$ ]]
dir=$(cd "${1:?public APK directory}" && pwd)
notes=${2:?release notes file}
repo=Help9326/KURONYX
name="KURONYX-$version"
tag="v$version"
[[ "$(git branch --show-current)" == main && -z "$(git status --porcelain)" ]]
git fetch origin main
[[ "$(git rev-parse HEAD)" == "$(git rev-parse origin/main)" ]]
(cd "$dir" && shasum -a 256 -c SHA256SUMS.txt)
for type in debug release; do
  file="$dir/$name-$type.apk"
  apksigner verify "$file"
  aapt2 dump badging "$file" | grep "^package: name='ir.setnama.training'.*versionName='$version'" >/dev/null
  unzip -p "$file" assets/files.txt | cmp - app/src/main/assets/files.txt
  if unzip -p "$file" | LC_ALL=C grep -aiE 's3[.]ir-|amazonaws|BEGIN .*PRIVATE KEY|github_pat_' >/dev/null; then exit 1; fi
done
if ! gh release view "$tag" -R "$repo" >/dev/null 2>&1; then
  gh release create "$tag" -R "$repo" --target "$(git rev-parse HEAD)" --title "$name" --notes-file "$notes" "$dir/$name-release.apk" "$dir/$name-debug.apk" "$dir/SHA256SUMS.txt"
fi
url="https://github.com/$repo/releases/download/$tag/$name-release.apk"
curl -fsSL --retry 3 "$url" | cmp - "$dir/$name-release.apk"
python3 - "$version" "$url" "$dir/$name-release.apk" <<'PY'
import sys,re,pathlib
v,url,file=sys.argv[1:]
page=pathlib.Path('docs/index.html')
fa=str.maketrans('0123456789.','۰۱۲۳۴۵۶۷۸۹٫')
s,n=re.subn(r'(<a class="download" href=")[^"]+',lambda m:m[1]+url,page.read_text())
assert n==1
size=f'{pathlib.Path(file).stat().st_size/1e6:.1f}'.translate(fa)
s,n=re.subn(r'<small>نسخهٔ .*? مگابایت',f'<small>نسخهٔ {v.translate(fa)} · {size} مگابایت',s)
assert n==1
page.write_text(s)
PY
if ! git diff --quiet -- docs/index.html; then
  git commit -m "Point Pages download at $tag" -- docs/index.html
  git push origin main
fi

# Keep the original URL available for apps that reject redirects.
bash scripts/publish-site.sh
