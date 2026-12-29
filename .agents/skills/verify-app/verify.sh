#!/bin/sh
cd "$(git rev-parse --show-toplevel)" || exit 1
url=http://localhost:3000
state=${TMPDIR:-/tmp}/verify-app
cli() { playwright-cli -s=verify-app "$@"; }
listeners() { lsof -nP -iTCP:3000 -iTCP:8000 -sTCP:LISTEN -t; }
healthy() { [ "$(curl -sf -m 5 $url/api/health)" = '{"status":"ok"}' ]; }
fail() { echo "FAIL: $1" >&2; exit 1; }

case "$1" in
  start)
    mkdir -p "$state"
    if ! healthy; then
      [ -z "$(listeners)" ] || fail "port 3000 or 8000 is taken, but the app is not healthy. Look at the bun dev output."
      nohup bun dev >"$state/server.log" 2>&1 &
      tries=0
      until healthy; do
        tries=$((tries + 1))
        [ "$tries" -lt 60 ] || { tail -30 "$state/server.log"; fail "servers did not start."; }
        sleep 0.5
      done
      touch "$state/started"
    fi
    cli open "$url" >/dev/null || fail "browser did not open."
    cli resize 1280 800 >/dev/null
    echo "ready: $url"
    ;;
  doctor)
    healthy || fail "the app is not up. Run start."
    case "$(cli --raw eval "() => location.origin")" in *"$url"*) ;; *) fail "browser is not on the app. Run start." ;; esac
    echo "ok: $url"
    ;;
  shot)
    [ -n "$2" ] || fail "usage: verify.sh shot <name>"
    mkdir -p verify-evidence
    for size in "1280 800" "390 844"; do
      cli resize $size >/dev/null
      file="verify-evidence/$(date +%H%M%S)-$2-${size% *}.png"
      cli screenshot --filename="$file" >/dev/null
      [ -s "$file" ] || fail "no screenshot."
      echo "$file"
      [ "$(cli --raw eval "() => document.documentElement.scrollWidth > innerWidth")" = false ] || fail "the page scrolls sideways at ${size% *}px."
    done
    cli resize 1280 800 >/dev/null
    errors=$(cli --raw console error)
    case "$errors" in *"Errors: 0"*) echo "console errors: 0" ;; *) echo "$errors"; fail "console errors. Expected only if you triggered a failure on purpose." ;; esac
    ;;
  stop)
    cli close >/dev/null 2>&1
    if [ -f "$state/started" ]; then
      pkill -f "$PWD/backend/.venv/bin/fastapi" 2>/dev/null
      kill $(listeners) 2>/dev/null
    fi
    rm -rf "$state"
    echo "stopped"
    ;;
  *) fail "usage: verify.sh start|doctor|shot <name>|stop" ;;
esac
