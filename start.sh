#!/bin/sh
# lab++: запускає локальний веб-сервер і відкриває сайт у браузері (macOS / Linux)
cd "$(dirname "$0")"
PORT=5173
URL="http://localhost:$PORT"
open_url() { (sleep 1; command -v xdg-open >/dev/null && xdg-open "$1" || open "$1") >/dev/null 2>&1 & }
if command -v python3 >/dev/null 2>&1; then
  echo "lab++ працює на $URL (Ctrl+C — зупинити)"; open_url "$URL"; exec python3 -m http.server "$PORT"
elif command -v python >/dev/null 2>&1; then
  echo "lab++ працює на $URL (Ctrl+C — зупинити)"; open_url "$URL"; exec python -m http.server "$PORT"
else
  open_url "index.html"
fi
