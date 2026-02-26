#!/usr/bin/env bash
# LifeOS local development server
# Usage: bash scripts/serve.sh [port]

PORT=${1:-7700}
SRC_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../src" && pwd)"

echo "╔══════════════════════════════════════╗"
echo "║   LifeOS Dev Server                   ║"
echo "║   http://localhost:$PORT               ║"
echo "╚══════════════════════════════════════╝"
echo ""
echo "Serving from: $SRC_DIR"
echo "Press Ctrl+C to stop."
echo ""

cd "$SRC_DIR"

# Prefer Python 3, fall back to Node npx serve
if command -v python3 &>/dev/null; then
    python3 -m http.server "$PORT"
elif command -v python &>/dev/null; then
    python -m http.server "$PORT"
elif command -v npx &>/dev/null; then
    npx serve . --port "$PORT"
else
    echo "Error: No suitable server found."
    echo "Install Python 3 or Node.js, then re-run this script."
    exit 1
fi
