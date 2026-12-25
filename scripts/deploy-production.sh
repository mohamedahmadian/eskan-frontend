#!/usr/bin/env bash
set -euo pipefail

# Keep the existing nginx upstream (127.0.0.1:5173) and /api proxy.
app=eskan-frontend-static
legacy=eskan-frontend-dev
root="$PWD/.production"
node -e '
  const [major, minor] = process.versions.node.split(".").map(Number)
  if (!(major === 22 && minor >= 13 || major >= 24)) {
    throw new Error("Production requires Node.js 22.13+ or 24+")
  }
'
command -v pm2 >/dev/null
command -v curl >/dev/null
mkdir -p "$root"
release=$(mktemp -d "$root/release.XXXXXXXX")
current=$(readlink "$root/current" || true)
previous=$(readlink "$root/previous" || true)

npm ci --include=dev
npm run build -- --outDir "$release"
node scripts/precompress.mjs "$release"
node --check server.mjs
node --input-type=module -e "import 'sirv'; import { createProxyServer } from 'http-proxy-3'"

if [[ -n "$current" ]]; then
  ln -sfn "$current" "$root/previous"
fi
ln -sfn "$release" "$root/current"

start_static() {
  if pm2 describe "$app" >/dev/null; then
    pm2 restart "$app"
  else
    pm2 start server.mjs --name "$app"
  fi
}

if [[ -z "$current" ]] && pm2 describe "$legacy" >/dev/null; then
  pm2 stop "$legacy"
fi
if ! start_static || ! curl -fsS --retry 5 --retry-connrefused --max-time 10 \
  http://127.0.0.1:5173/ | cmp - "$release/index.html"; then
  if [[ -n "$current" ]]; then
    ln -sfn "$current" "$root/current"
    if [[ -n "$previous" ]]; then
      ln -sfn "$previous" "$root/previous"
    else
      unlink "$root/previous"
    fi
    pm2 restart "$app"
  else
    pm2 stop "$app" || true
    unlink "$root/current"
    pm2 restart "$legacy"
  fi
  exit 1
fi

if [[ -z "$current" ]]; then pm2 save; fi
# Only remove the generated release that is now two versions old.
if [[ "$previous" == "$root"/release.???????? && "$previous" != "$current" ]]; then
  rm -r -- "$previous"
fi
