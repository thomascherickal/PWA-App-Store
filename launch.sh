#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
if [ -d "$HOME/.nvm/versions/node" ]; then
  latest_node="$(ls -1 "$HOME/.nvm/versions/node" | sort -V | tail -n 1)"
  [ -n "$latest_node" ] && export PATH="$HOME/.nvm/versions/node/$latest_node/bin:$PATH"
fi
exec npm run launch
