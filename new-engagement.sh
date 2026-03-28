#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
# new-engagement.sh — Scaffold a new architecture engagement from this template
#
# Usage:
#   ./new-engagement.sh <customer-name>
#   ./new-engagement.sh acme-corp
#
# Creates:
#   customers/<customer-name>/YYYY-MM-architecture/architecture/
#
# Copies the full template (framework + content files). Edit cards.js and the
# panel HTML files to customize for the customer, then run build.sh.
# ─────────────────────────────────────────────────────────────────────────────

set -euo pipefail

if [[ $# -lt 1 ]]; then
  echo "Usage: $0 <customer-name>"
  echo "  e.g. $0 acme-corp"
  exit 1
fi

CUSTOMER="$1"
YEAR_MONTH=$(date +%Y-%m)
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WORKSPACE_ROOT="$(cd "$SCRIPT_DIR/../../.." && pwd)"
TARGET="$WORKSPACE_ROOT/customers/$CUSTOMER/$YEAR_MONTH-architecture/architecture"

if [[ -d "$TARGET" ]]; then
  echo "ERROR: Target already exists: $TARGET" >&2
  echo "If you want to start fresh, remove it first." >&2
  exit 1
fi

# Create target and copy template
mkdir -p "$TARGET"
cp -R "$SCRIPT_DIR/src" "$TARGET/src"
cp "$SCRIPT_DIR/build.sh" "$TARGET/build.sh"
cp "$SCRIPT_DIR/serve.py" "$TARGET/serve.py"

# Don't copy the template's built output, README, or this script
# The SA builds fresh after customizing content

echo ""
echo "✓ Scaffolded: $TARGET"
echo ""
echo "Next steps:"
echo "  1. cd $TARGET"
echo "  2. Edit src/config/cards.js    — card inventory, phases, journeys"
echo "  3. Edit src/header.html        — customer logo, title, subtitle"
echo "  4. Edit src/panels/            — narrative content for each tab"
echo "  5. bash build.sh               — produces architecture-draft.html"
echo ""
