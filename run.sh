#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
echo "Serving Pinball Hero on http://127.0.0.1:8101"
exec python3 -m http.server 8101 --bind 127.0.0.1
