#!/bin/bash
# ADVORA dev server launcher.
# The sandbox/CI environment may inject its own DATABASE_URL (e.g. a SQLite
# file), so we load the project .env explicitly so the project values win.
set -a
source "$(dirname "$0")/../.env"
set +a
cd "$(dirname "$0")/.."
exec npx next dev -H 0.0.0.0 -p 3000
