#!/usr/bin/env bash
# Sets an issue's Status on the Presupollo GitHub Project, adding the issue to the project if needed.
#
#   set-status.sh <issue> <status>      e.g. set-status.sh 6 "In review"
set -euo pipefail

project_number="${PRESUPOLLO_PROJECT:-10}"

die() { echo "set-status: $*" >&2; exit 1; }

[[ $# -eq 2 ]] || die "usage: set-status.sh <issue> <status>"
number="$1"
status="$2"

owner="$(gh repo view --json owner --jq .owner.login)"
repo="$(gh repo view --json name --jq .name)"

project_id="$(gh project view "$project_number" --owner "$owner" --format json --jq .id)"

read -r field_id option_id < <(
  gh project field-list "$project_number" --owner "$owner" --format json \
    --jq ".fields[] | select(.name == \"Status\") | [.id, (.options[] | select(.name == \"$status\") | .id)] | @tsv"
)
[[ -n "${option_id:-}" ]] || die "no Status option named '$status' in project $project_number"

item_id="$(gh api graphql \
  -f query='query($owner: String!, $repo: String!, $number: Int!) {
    repository(owner: $owner, name: $repo) {
      issue(number: $number) { projectItems(first: 20) { nodes { id project { id } } } }
    }
  }' \
  -F owner="$owner" -F repo="$repo" -F number="$number" \
  --jq ".data.repository.issue.projectItems.nodes[] | select(.project.id == \"$project_id\") | .id")"

if [[ -z "$item_id" ]]; then
  item_id="$(gh project item-add "$project_number" --owner "$owner" \
    --url "https://github.com/${owner}/${repo}/issues/${number}" --format json --jq .id)"
fi

gh project item-edit --id "$item_id" --project-id "$project_id" \
  --field-id "$field_id" --single-select-option-id "$option_id" >/dev/null

echo "#${number} → ${status}"
