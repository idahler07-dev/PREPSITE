#!/usr/bin/env bash
# Measures how fast pages answer on a deployed copy of the site.
# Usage: scripts/measure-speed.sh https://prepsat-sigma.vercel.app [runs]
# Signs in once with the demo account ("Try as a student"), so DEMO_MODE must be on.
set -uo pipefail
BASE="${1:?base url}"
RUNS="${2:-5}"
JAR="$(mktemp)"
UA="caliber-speed-check"

t() { # label path [extra curl args...]  -> prints label and timings
  local label="$1" path="$2"; shift 2
  local out=()
  for i in $(seq 0 "$RUNS"); do
    local r
    r=$(curl -s -o /dev/null -A "$UA" -b "$JAR" "$@" -w "%{http_code} %{time_starttransfer} %{time_total} %{size_download} %{time_appconnect}" "$BASE$path")
    out+=("$r")
  done
  python3 - "$label" "$path" "${out[@]}" <<'PY'
import sys, statistics
label, path, *rows = sys.argv[1:]
first = rows[0].split()
rest = [r.split() for r in rows[1:]]
ttfb = [float(r[1]) * 1000 for r in rest]
wait = [(float(r[1]) - float(r[4])) * 1000 for r in rest]
total = [float(r[2]) * 1000 for r in rest]
codes = sorted({r[0] for r in rows})
kb = int(rest[-1][3]) / 1024
print(f"{label:<6} {path:<28} first {float(first[1])*1000:6.0f}ms | ttfb med {statistics.median(ttfb):6.0f} min {min(ttfb):6.0f} max {max(ttfb):6.0f} | after TLS {statistics.median(wait):6.0f} | total med {statistics.median(total):6.0f} | {kb:6.1f} KB | http {','.join(codes)}")
PY
}

echo "== $BASE ($RUNS runs after one warm-up; times in ms)"
echo "server check: $(curl -s -A "$UA" "$BASE/api/perf/db" | head -c 120 | grep "^{" || echo "n/a")"
t api /api/auth/csrf
t page /
t page /login

# Demo sign-in, the same as pressing "Try as a student".
CSRF=$(curl -s -A "$UA" -c "$JAR" "$BASE/api/auth/csrf" | python3 -c 'import sys,json; print(json.load(sys.stdin)["csrfToken"])')
curl -s -o /dev/null -A "$UA" -b "$JAR" -c "$JAR" -X POST \
  --data-urlencode "csrfToken=$CSRF" --data-urlencode "callbackUrl=$BASE/home" \
  "$BASE/api/auth/callback/demo"
if ! grep -q "session-token" "$JAR"; then echo "demo sign-in failed"; exit 1; fi

# One database query (the signed-in user) and a redirect: the difference from /api/auth/csrf is roughly one database round trip.
t api /api/post-login
for p in /home /colleges /colleges/list /applications /deadlines /essays /sat /sat/practice /sat/question-bank /sat/progress /settings; do
  t page "$p"
  # What the browser fetches when you click a link in the menu.
  t nav "$p" -H "RSC: 1"
done
rm -f "$JAR"
