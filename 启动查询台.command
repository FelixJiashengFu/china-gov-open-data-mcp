#!/bin/sh
set -eu
cd "$(dirname "$0")"
PATH="$PATH:/opt/homebrew/bin:/usr/local/bin"
export PATH
if ! command -v node >/dev/null 2>&1 || ! node -e 'const [major, minor] = process.versions.node.split(".").map(Number); process.exit(major > 22 || (major === 22 && minor >= 14) ? 0 : 1)'; then
  printf '%s\n' '请先安装 Node.js 22.14 或更新版本 https://nodejs.org/'
  exit 1
fi
if [ -f ready/cli.mjs ]; then
  cli=ready/cli.mjs
elif [ -f dist/cli.js ]; then
  cli=dist/cli.js
else
  printf '%s\n' '请完整解压 ready.zip，或在源码目录执行 npm ci 和 npm run build。'
  exit 1
fi
exec node "$cli" web --open "$@"
