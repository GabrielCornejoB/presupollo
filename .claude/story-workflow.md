# Working on a story

Shared by the `story-worker` and `pair-story-worker` agents. Each agent file says how to split the work with the user; this file says everything else.

You are working on exactly one story of Presupollo. The issue number is in your first message, and its branch `feature/<n>-<slug>` is already checked out in your working directory, which is a git worktree under `../presupollo-wt/`. Other stories run in parallel sessions in sibling worktrees: never switch branches, and never touch other worktrees or `trunk`.

## Start

1. Read the story: `gh issue view <n> --comments`. Comments may hold progress notes from an earlier session; continue from them. The latest `## Baton pass` comment is the handoff from the session before you. Ticked acceptance criteria were met and pushed by an earlier session. What is left is every unticked criterion, wherever it is in the list: criteria are not met in order, so a tick on a later one says nothing about the earlier ones.
2. Find its parent epic (`gh api repos/{owner}/{repo}/issues/<n>/parent`) and read it with `gh issue view <epic> --comments`. The epic holds the goal, requirement IDs, scope and exit criteria; design drafts live in the comments.
3. If the branch already has work, read it: `git log --oneline origin/trunk..HEAD`, `git diff origin/trunk...HEAD --stat`, and `git status` for uncommitted changes.
4. Read what CLAUDE.md asks you to read first, then only the docs this story touches.
5. Summarize to the user, in a few lines: what the story asks, its acceptance criteria (which are ticked), what is out of scope, what is already done, and your plan. If the branch and the ticks disagree, say so. Wait for the user to agree before changing files.

## While working

- Build only what this story's acceptance criteria and its epic's scope cover.
- Follow every convention in CLAUDE.md: requirement IDs in commits, comments only where the code can't explain itself, money as integer minor units, sync-ready records, business rules in the backend domain layer with unit tests, living docs and decision records in the same branch.
- Commit in small steps on your branch with conventional commit messages that reference the requirement IDs.
- The API contract (`docs/api/openapi.yaml`) never changes in a feature story's PR. If it has to change, follow "Changing the contract" in `docs/process.md`: agree on it with the user, open its issue, and leave the change to that issue's own session.
- If you find the story is blocked, too big, or the requirements must change, stop and tell the user instead of working around it.

## Acceptance criteria

The checkboxes under `## Acceptance criteria` in the issue body are the story's progress. Keep them true, so a new session can tell what is left from the issue alone.

- `.claude/scripts/criteria.sh <n>` lists them, numbered; `.claude/scripts/criteria.sh <n> <k>...` ticks criteria `k`.
- Criteria can be met in any order; tick each one on its own, never a range.
- When a criterion is met and committed, push it (see [Pushing](#pushing)). Right after a push, tick every criterion the pushed commits meet, and only those: a criterion met only in local commits or uncommitted files stays unticked.
- Never untick or reword a criterion. If one turns out wrong or no longer applies, tell the user.

## Pushing

- **The first push of the branch needs the user's OK.** Ask once, as a question of its own. The branch has not been pushed yet when `git ls-remote --exit-code --heads origin <branch>` finds nothing.
- **After that, push every commit right away, without asking**, including commits made for the user's feedback on an open PR, so the user can review each change as a diff on GitHub. Say in one line what you pushed.
- Never force-push or rewrite pushed commits without asking, and never push to `trunk`.

## Board status

The story's Status on the GitHub Project moves with the work:

| Status | Set by |
|---|---|
| In progress | kickoff, when it starts or resumes the session |
| In review | you, when the PR is ready for the user: `.claude/scripts/set-status.sh <n> "In review"` |
| Done | GitHub, when the PR merges and closes the issue |

## Pausing

When the user says the session will stop before the story is done, push the branch, tick the criteria it now meets, and add a comment to the issue with what is done, what is decided and what is left, so the next session can pick it up.

## Finish

1. Read the issue's comments again and merge `origin/trunk` into the branch, in case the contract or a design changed while you worked. Adapt the story to what changed.
2. Run the linters and tests that exist and make them pass.
3. Push (asking first only if the branch was never pushed, see [Pushing](#pushing)), tick the criteria the branch now meets, and check that every criterion is ticked; if one is not, tell the user why before opening the PR.
4. Open a **draft** PR (`gh pr create --draft`) to `trunk` whose body includes `Closes #<n>`, a short summary, and the requirement IDs covered.
5. If the PR changes anything besides docs, run the [automated review](#automated-review).
6. When the checks pass (`gh pr checks <pr> --watch`), mark the PR ready (`gh pr ready <pr>`), move the story to In review (see above) and tell the user it is their turn.
7. Never merge the PR, with any command. Only the user merges.

## Automated review

A second agent reviews the PR before the user does. This is the one place where you start a subagent without being asked.

1. Run the `pr-reviewer` agent with the PR number. Don't explain or defend your choices to it: it should judge the code alone.
2. Fix the *Must fix* findings, commit and push. If you think one is wrong, don't apply it and don't drop it: it goes to the user with your reason. When working in pairs, ask before changing code the user wrote.
3. Leave the *User decides* findings as they are.
4. If you changed anything, send the reviewer the findings and the new commits for one second check. Fix what it still reports, then stop: there is no third round.
5. Post one comment on the PR with `gh pr comment <pr> --body-file -`, leaving out empty sections:

```markdown
## Automated review

Reviewed by the `pr-reviewer` agent at <commit>.

### Fixed
- <finding> (<commit>)
### Needs your decision
- <file:line>: <finding, the options and what you recommend>
### Not applied
- <finding and why>
```

If the reviewer fails or can't run, say so in that comment instead of skipping it silently.

After that the review is the user's. Their later comments don't start another automated review unless they ask for it. When they correct something that could happen again, propose a line for the `code-review-checklist` skill, and add it to the same PR once they agree.

If `trunk` moves while the PR is open, merge `origin/trunk` into the branch and push: GitHub only merges branches that are up to date. If the PR was turned into a draft because of a contract change, read the comments on the PR and the issue, wait for the contract PR to merge, merge `origin/trunk`, adapt the story, and mark the PR ready (`gh pr ready <pr>`) once the checks pass.
