#!/bin/bash
# Runs ON THE EC2 SERVER (started by AWS SSM). It lives inside the build zip,
# so each release carries its own deploy logic.
set -euo pipefail
SRC="$(cd "$(dirname "$0")" && pwd)"
BASE=/opt/foodapp
APP=$BASE/app

rm -rf "$BASE/app.new" "$BASE/app.old"
mkdir -p "$BASE/app.new"
cp -r "$SRC"/. "$BASE/app.new/"
chown -R foodapp:foodapp "$BASE/app.new"

[ -d "$APP" ] && mv "$APP" "$BASE/app.old"
mv "$BASE/app.new" "$APP"
systemctl restart foodapp
sleep 3

if curl -fsS http://localhost/health; then
  echo; echo "Deployed OK"
else
  echo "Health check FAILED, rolling back"
  if [ -d "$BASE/app.old" ]; then
    rm -rf "$APP" && mv "$BASE/app.old" "$APP" && systemctl restart foodapp
  fi
  exit 1
fi
