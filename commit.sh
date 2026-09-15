#!/usr/bin/env bash
# Sequenced commit helper for Evahhglam.
#
#   ./commit.sh "add cart page"   →   [EGM-0001]: add cart page
#
# Reads .commit-seq, increments it, zero-pads to 4 digits, stages everything,
# commits with the [EGM-XXXX] prefix, and persists the new number.
set -euo pipefail

PREFIX="EGM"
ROOT="$(git rev-parse --show-toplevel)"
SEQ_FILE="$ROOT/.commit-seq"

if [ $# -lt 1 ] || [ -z "${1// }" ]; then
  echo "Usage: ./commit.sh \"commit message\"" >&2
  exit 1
fi
MESSAGE="$1"

if [ ! -f "$SEQ_FILE" ]; then
  echo "0" > "$SEQ_FILE"
fi

CURRENT="$(tr -d '[:space:]' < "$SEQ_FILE")"
if ! [[ "$CURRENT" =~ ^[0-9]+$ ]]; then
  echo "error: $SEQ_FILE must contain a whole number (found: '$CURRENT')" >&2
  exit 1
fi

NEXT=$((10#$CURRENT + 1))
PADDED="$(printf '%04d' "$NEXT")"
FULL_MESSAGE="[$PREFIX-$PADDED]: $MESSAGE"

# Persist the number first so it is part of the same commit.
echo "$NEXT" > "$SEQ_FILE"

cd "$ROOT"
git add -A
git add "$SEQ_FILE"

if git diff --cached --quiet; then
  # Nothing to commit — roll the counter back so numbers stay contiguous.
  echo "$CURRENT" > "$SEQ_FILE"
  echo "Nothing to commit; .commit-seq left at $CURRENT." >&2
  exit 1
fi

if ! git commit -m "$FULL_MESSAGE"; then
  # Hook or git failure — roll the counter back.
  echo "$CURRENT" > "$SEQ_FILE"
  git add "$SEQ_FILE"
  echo "Commit failed; .commit-seq rolled back to $CURRENT." >&2
  exit 1
fi

echo
echo "Committed as: $FULL_MESSAGE"
