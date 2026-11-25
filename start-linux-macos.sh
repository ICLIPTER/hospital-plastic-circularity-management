#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
if ! command -v node >/dev/null 2>&1; then
  echo "Node.js 20 LTS or newer is required. Install it from https://nodejs.org/" >&2
  exit 1
fi
printf '\nInstalling/checking project dependencies, including the local MP4 encoder...\n'
node_major="$(node -p 'Number(process.versions.node.split(".")[0])')"
if (( node_major < 20 )); then
  echo "Node.js 20 LTS or newer is required. Current version: $(node -v)" >&2
  exit 1
fi
npm install --no-audit --no-fund
printf '\nEnsuring the native esbuild binary is installed...\n'
npm rebuild esbuild
rm -rf node_modules/.vite node_modules/.vite-temp
npm run dev
