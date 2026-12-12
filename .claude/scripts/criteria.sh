#!/usr/bin/env bash
# Lists or ticks the checkboxes under "## Acceptance criteria" in a story's issue body.
#
#   criteria.sh <issue>            print the criteria, numbered, with [x] or [ ]
#   criteria.sh <issue> <k>...     tick criteria k... (numbers as printed)
set -euo pipefail

die() { echo "criteria: $*" >&2; exit 1; }

[[ $# -ge 1 ]] || die "usage: criteria.sh <issue> [<k>...]"
number="$1"
shift
for k in "$@"; do [[ "$k" =~ ^[1-9][0-9]*$ ]] || die "not a criterion number: $k"; done

body="$(gh issue view "$number" --json body --jq .body)"

walk_criteria='
  /^## / { in_section = ($0 ~ /^## Acceptance criteria[[:space:]]*$/) }
  in_section && /^[[:space:]]*- \[[ xX]\] / { k++; criterion = 1 }
  !(in_section && /^[[:space:]]*- \[[ xX]\] /) { criterion = 0 }
'

if [[ $# -eq 0 ]]; then
  awk "$walk_criteria"'
    criterion { line = $0; sub(/^[[:space:]]*- /, "", line); printf "%d. %s\n", k, line }
    END { if (!k) exit 3 }
  ' <<<"$body" || die "#${number} has no checkboxes under '## Acceptance criteria'"
  exit 0
fi

total="$(awk "$walk_criteria"' END { print k + 0 }' <<<"$body")"
for k in "$@"; do (( k <= total )) || die "#${number} has ${total} criteria, not ${k}"; done

awk -v ticks=" $* " "$walk_criteria"'
  criterion && index(ticks, " " k " ") { sub(/- \[ \]/, "- [x]") }
  { print }
' <<<"$body" | gh issue edit "$number" --body-file - >/dev/null

echo "#${number}: ticked $*"
"$0" "$number"
