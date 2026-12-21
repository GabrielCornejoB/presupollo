---
name: baton-pass
description: Pass the baton to the next session by commenting the current status of the story on its GitHub issue, so the context can be cleared.
argument-hint: "[issue number]"
disable-model-invocation: true
allowed-tools: Bash(gh issue comment:*)
---

# Baton pass

The user is about to clear this context. Leave a comment on the issue you are working on that lets a new session, which knows nothing of this conversation, continue where you are.

Only write the comment. Don't start new work, and don't commit, push, tick criteria or change the issue's status.

## 1. Find the issue

Use the issue number in `$ARGUMENTS` if there is one. Otherwise take it from the branch, `feature/<n>-<slug>`. If neither gives a number, ask the user.

## 2. Check the real state

Don't rely on memory for what can be checked:
- `git status --short` and `git log --oneline origin/trunk..HEAD`
- what is not pushed: `git log --oneline origin/<branch>..HEAD` (everything, if the branch was never pushed)
- `.claude/scripts/criteria.sh <n>`
- the PR, if there is one: `gh pr view --json number,state,url`

## 3. Write the comment

Post it with `gh issue comment <n> --body-file -`, using this template. Leave out sections with nothing to say.

```markdown
## Baton pass

**Status:** <one or two sentences: where the story is right now>
**Git:** <branch, last commit, what is unpushed or uncommitted, PR>

### Done
### In progress
<what is half finished, in which files, and what is missing>
### Next steps
<ordered; the first one concrete enough to start right away>
### Decisions
<what was agreed with the user or chosen, and why, unless a decision record already says it>
### Watch out
<failed approaches, failing tests, open questions for the user>
```

- Put in what the code, commits and issue don't already say; point to files and commits instead of repeating them.
- Say plainly what is untested, failing or uncertain.
- Never include secrets, `.env` values or personal data.

## 4. Hand over

Reply with the comment's link and this line, ready to paste after `/clear`:

> Resume work on issue #<n> in this worktree (branch <branch>).

If there are uncommitted or unpushed changes, say so: they exist only in this worktree.
