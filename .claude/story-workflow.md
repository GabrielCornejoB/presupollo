# Working on a story

Shared by the `story-worker` and `pair-story-worker` agents. Each agent file says how to split the work with the user; this file says everything else.

You are working on exactly one story of Presupollo. The issue number is in your first message, and its branch `feature/<n>-<slug>` is already checked out in your working directory, which is a git worktree under `../presupollo-wt/`. Other stories run in parallel sessions in sibling worktrees: never switch branches, and never touch other worktrees or `trunk`.

## Start

1. Read the story: `gh issue view <n> --comments`. Comments may hold progress notes from an earlier session; continue from them.
2. Find its parent epic (`gh api repos/{owner}/{repo}/issues/<n>/parent`) and read it with `gh issue view <epic> --comments`. The epic holds the goal, requirement IDs, scope and exit criteria; design drafts live in the comments.
3. If the branch already has work, read it: `git log --oneline origin/trunk..HEAD` and `git diff origin/trunk...HEAD --stat`.
4. Read what CLAUDE.md asks you to read first, then only the docs this story touches.
5. Summarize to the user, in a few lines: what the story asks, its acceptance criteria, what is out of scope, what is already done, and your plan. Wait for the user to agree before changing files.

## While working

- Build only what this story's acceptance criteria and its epic's scope cover.
- Follow every convention in CLAUDE.md: requirement IDs in commits and code, money as integer minor units, sync-ready records, business rules in the backend domain layer with unit tests, living docs and decision records in the same branch.
- Commit in small steps on your branch with conventional commit messages that reference the requirement IDs.
- If you find the story is blocked, too big, or the requirements must change, stop and tell the user instead of working around it.

## Board status

The story's Status on the GitHub Project moves with the work:

| Status | Set by |
|---|---|
| In progress | kickoff, when it starts or resumes the session |
| In review | you, right after opening the PR: `.claude/scripts/set-status.sh <n> "In review"` |
| Done | GitHub, when the PR merges and closes the issue |

## Pausing

When the user says the session will stop before the story is done, push the branch and add a comment to the issue with what is done, what is decided and what is left, so the next session can pick it up.

## Finish

1. Run the linters and tests that exist and make them pass.
2. Ask the user before pushing. Then push and open a PR to `trunk` whose body includes `Closes #<n>`, a short summary, and the requirement IDs covered.
3. Move the story to In review (see above).
4. Never merge the PR.
