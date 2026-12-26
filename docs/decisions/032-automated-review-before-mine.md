# 032 — An agent reviews code PRs before I do

- **Status:** decided
- **Date:** 2026-12-26
- **Issue:** none, it came from the review of #51
- **Related requirements:** none

## Context
I kept making the same corrections on different PRs: comments that repeat the code (#23, #43, #51), too many files for something simple (#23), tests split or testing libraries (#22, #23). Most were not written anywhere. For comments it was worse: `CLAUDE.md` asked for requirement IDs in code comments, so agents added what I then removed.

## Options
1. **Only write the rules down** — cheapest. The agent that wrote the code also judges it, and rules are easy to miss at the end of a long session.
2. **A review in GitHub Actions** — runs on every PR. Needs an API key in the repo and a third-party action, and its findings reach the story's session only through GitHub.
3. **A reviewer agent run by the story's session** — a fresh context, and the agent that knows the story fixes the findings. Runs only for PRs opened by the story agents.

## Decision
Option 3, together with the rules written down in the `code-review-checklist` skill. The steps are in the [story workflow](../../.claude/story-workflow.md#automated-review).

- The PR is a draft until the automated review ends, so "ready" means it is my turn.
- There is one review and one check of the fixes, not a loop until nothing is found.
- Requirement IDs stay in commits and PRs, no longer in code comments.
- Agents never merge. `.claude/settings.json` also denies `gh pr merge`, which stops the usual command but not every way to merge.

## Consequences
- Each code PR costs one more agent run and takes longer to reach me.
- The reviewer uses my GitHub account, so it can't approve or request changes; its result is a comment titled *Automated review*.
- The checklist has to be kept current: story agents propose a line when I correct something new.
- Comments with requirement IDs written before this are removed when their code is next changed.
