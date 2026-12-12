#!/usr/bin/env bash
# Starts parallel Claude Code sessions for an epic's stories, one Rex tab and git worktree each.
#
#   kickoff.sh list <epic>                        open, unblocked stories of an epic as JSON
#   kickoff.sh launch <issue> <model> [mode]      worktree + branch + Rex tab running claude
#   kickoff.sh cleanup <issue>                    close the tab, remove the worktree and local branch
#
# <epic> is a roadmap ID (E8) or an issue number (4). [mode] is a claude permission mode, e.g. plan.
# launch resumes a story whose branch or worktree already exists, and merges trunk into it first.
# Issues labelled mode:pair get the pair-story-worker agent, the rest story-worker.
set -euo pipefail

repo_root="$(git rev-parse --show-toplevel)"
worktrees_dir="${KICKOFF_WORKTREES_DIR:-$(dirname "$repo_root")/$(basename "$repo_root")-wt}"
base_branch="${KICKOFF_BASE_BRANCH:-trunk}"

die() { echo "kickoff: $*" >&2; exit 1; }

resolve_epic() {
  local epic="$1"
  if [[ "$epic" =~ ^[0-9]+$ ]]; then
    echo "$epic"
    return
  fi
  local number
  number="$(gh issue list --state all --search "$epic in:title" --json number,title --limit 50 \
    --jq "map(select(.title | test(\"^${epic}\\\\b\"; \"i\"))) | .[0].number // empty")"
  [[ -n "$number" ]] || die "no epic issue titled '$epic …'"
  echo "$number"
}

slugify() {
  tr '[:upper:]' '[:lower:]' <<<"$1" \
    | sed -E 's/[^a-z0-9]+/-/g; s/^-+//; s/-+$//' \
    | cut -d- -f1-4
}

branch_for() {
  local number="$1" title
  title="$(gh issue view "$number" --json title --jq .title)"
  echo "feature/${number}-$(slugify "$title")"
}

cmd_list() {
  local epic_number
  epic_number="$(resolve_epic "$1")"
  local stories
  stories="$(gh api "repos/{owner}/{repo}/issues/${epic_number}/sub_issues" --paginate \
    --jq '.[] | select(.state == "open") | {number, title, labels: [.labels[].name]}')"

  local windows
  windows="$(rex window ls --json)"

  local story number blockers started running
  while IFS= read -r story; do
    [[ -n "$story" ]] || continue
    number="$(jq -r .number <<<"$story")"
    blockers="$(gh api "repos/{owner}/{repo}/issues/${number}/dependencies/blocked_by" \
      --jq '[.[] | select(.state == "open") | .number]')"
    started=false
    if git -C "$repo_root" branch --all --list "feature/${number}-*" "origin/feature/${number}-*" | grep -q .; then
      started=true
    fi
    running=false
    if jq -e --arg prefix "#${number} " '.windows[] | select(.label | startswith($prefix))' <<<"$windows" >/dev/null; then
      running=true
    fi
    jq -c --argjson blockers "$blockers" --argjson started "$started" --argjson running "$running" \
      '. + {blocked_by: $blockers, unblocked: ($blockers | length == 0), started: $started, running: $running}' <<<"$story"
  done <<<"$stories" | jq -s --argjson epic "$epic_number" '{epic: $epic, stories: .}'
}

cmd_launch() {
  local number="$1" model="$2" mode="${3:-}"
  local branch worktree name agent prompt
  branch="$(branch_for "$number")"
  worktree="${worktrees_dir}/${branch#feature/}"
  name="#${number} ${branch#feature/${number}-}"

  rex window ls --json | jq -e --arg name "$name" '.windows[] | select(.label == $name)' >/dev/null \
    && die "a session is already running in tab '$name'"

  git -C "$repo_root" fetch --quiet origin
  mkdir -p "$worktrees_dir"

  if [[ -e "$worktree" ]]; then
    prompt="Resume work on issue #${number} in this worktree (branch ${branch})."
  elif git -C "$repo_root" show-ref --quiet "refs/heads/${branch}"; then
    git -C "$repo_root" worktree add --quiet "$worktree" "$branch"
    prompt="Resume work on issue #${number} in this worktree (branch ${branch})."
  elif git -C "$repo_root" show-ref --quiet "refs/remotes/origin/${branch}"; then
    git -C "$repo_root" worktree add --quiet --track -b "$branch" "$worktree" "origin/${branch}"
    prompt="Resume work on issue #${number} in this worktree (branch ${branch})."
  else
    git -C "$repo_root" worktree add --quiet --no-track -b "$branch" "$worktree" "origin/${base_branch}"
    prompt="Work on issue #${number}. Your branch ${branch} is checked out in this worktree."
  fi

  if ! git -C "$worktree" merge-base --is-ancestor "origin/${base_branch}" HEAD; then
    [[ -z "$(git -C "$worktree" status --porcelain)" ]] || die "uncommitted changes in $worktree; commit them and retry"
    git -C "$worktree" merge --quiet --no-edit "origin/${base_branch}" \
      || { git -C "$worktree" merge --abort; die "merging ${base_branch} into ${branch} conflicts; resolve it by hand"; }
  fi

  agent=story-worker
  gh issue view "$number" --json labels --jq '.labels[].name' | grep -qx 'mode:pair' && agent=pair-story-worker

  "$repo_root/.claude/scripts/set-status.sh" "$number" "In progress" >/dev/null

  local claude_args=(claude --agent "$agent" --model "$model" -n "$name")
  [[ -n "$mode" ]] && claude_args+=(--permission-mode "$mode")
  claude_args+=("$prompt")

  rex window new "$name" -c "$worktree" --focus=false --json -- "${claude_args[@]}" \
    | jq -c --arg branch "$branch" --arg worktree "$worktree" --arg model "$model" --arg agent "$agent" \
      '{window_id, block_id: .block_ids[0], branch: $branch, worktree: $worktree, model: $model, agent: $agent}'
}

cmd_cleanup() {
  local number="$1" branch head worktree windows window_id
  branch="$(git -C "$repo_root" for-each-ref --format='%(refname:short)' "refs/heads/feature/${number}-*")"
  [[ -n "$branch" ]] || die "no local branch for issue #${number}"
  [[ "$branch" != *$'\n'* ]] || die "several local branches for issue #${number}"

  head="$(git -C "$repo_root" rev-parse "$branch")"
  gh pr list --head "$branch" --base "$base_branch" --state merged --json headRefOid --jq '.[].headRefOid' \
    | grep -qx "$head" || die "no merged PR whose head is ${branch} (${head:0:7}); nothing was removed"

  worktree="$(git -C "$repo_root" worktree list --porcelain \
    | awk -v ref="branch refs/heads/${branch}" '/^worktree /{path=substr($0, 10)} $0 == ref {print path}')"
  if [[ -n "$worktree" ]]; then
    [[ "$(pwd -P)/" != "$(cd "$worktree" && pwd -P)/"* ]] || die "run cleanup from outside ${worktree}"
    [[ -z "$(git -C "$worktree" status --porcelain)" ]] || die "uncommitted changes in ${worktree}; nothing was removed"
  fi

  windows="$(rex window ls --json)"
  window_id="$(jq -r --arg name "#${number} ${branch#feature/${number}-}" \
    '.windows[] | select(.label == $name) | .window_id' <<<"$windows")"
  [[ -z "$window_id" ]] || rex window close "$window_id" >/dev/null

  [[ -z "$worktree" ]] || git -C "$repo_root" worktree remove "$worktree"
  git -C "$repo_root" branch --quiet -D "$branch"
  echo "cleaned up #${number} (${branch})"
}

case "${1:-}" in
  list) [[ $# -eq 2 ]] || die "usage: kickoff.sh list <epic>"; cmd_list "$2" ;;
  launch) [[ $# -ge 3 ]] || die "usage: kickoff.sh launch <issue> <model> [mode]"; cmd_launch "$2" "$3" "${4:-}" ;;
  cleanup) [[ $# -eq 2 ]] || die "usage: kickoff.sh cleanup <issue>"; cmd_cleanup "$2" ;;
  *) die "usage: kickoff.sh list <epic> | launch <issue> <model> [mode] | cleanup <issue>" ;;
esac
