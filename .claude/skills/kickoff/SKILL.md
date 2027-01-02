---
name: kickoff
description: Start or resume parallel Claude Code sessions, one Rex session and git worktree each, for the open and unblocked stories of an epic or for specific story issues. Use when the user asks to start, kick off, resume or begin working on an epic (e.g. "E8") or on a list of issues.
argument-hint: <epic, e.g. E8 | issue numbers>
---

# Kickoff

Turn this session into the orchestrator: find the stories that can start now and open one working session per story. Do not work on the stories yourself.

Each session runs one of three agents, chosen by the script from the issue's labels:
- `story-worker` (default): works on the story by itself; the user can step in with questions and changes.
- `pair-story-worker` (issue labelled `mode:pair`): takes turns with the user, who writes part of the code.
- `qa-tester` (issue labelled `mode:qa`): tests a finished group of features and files bugs. No code, no PR.

The first two follow `.claude/story-workflow.md`.

QA sessions need ports 3000 and 5173, so launch one at a time.

`.claude/skills/kickoff/kickoff.sh` does the mechanical steps. Run it from the repo root.

## 1. Find the stories

- For an epic: `.claude/skills/kickoff/kickoff.sh list <epic>` (`E8` or the epic's issue number). It prints the epic's open sub-issues with `blocked_by` (open blockers), `unblocked`, `started` (a `feature/<n>-*` branch already exists, locally or on the remote) and `running` (a Rex session `#<n> …` with a `claude` tab is open).
- For explicit issue numbers: launch those, but still check their blockers with `gh api repos/{owner}/{repo}/issues/<n>/dependencies/blocked_by` and warn about open ones.

Launch only stories where `unblocked` is true and `running` is false, unless the user names them explicitly. A story that is `started` but not `running` is resumed: its earlier session ended.

## 2. Choose a model and mode for each story

1. A `model:<name>` label on the issue wins (`model:opus`, `model:sonnet`, `model:haiku`).
2. Otherwise judge from the title and body:
   - `opus`: decisions, design, architecture, domain rules, anything ambiguous or cross-cutting.
   - `sonnet`: well-specified implementation, scaffolding, CI, configuration, docs updates.
   - `haiku`: only trivial, mechanical changes.
3. Pass mode `plan` for decision and design stories, so the session starts in plan mode. Leave it out for the rest.

## 3. Launch

Without asking again (the user's request is the go-ahead), for each chosen story:

```sh
.claude/skills/kickoff/kickoff.sh launch <issue> <model> [plan]
```

It fetches from `origin`, then:
- new story: creates the branch `feature/<n>-<slug>` off `trunk` in a worktree under `../presupollo-wt/`;
- started story: reuses its worktree, or creates one for its existing local or remote branch, and merges `trunk` into it when it is behind;
- moves the issue to **In progress** on the GitHub Project;
- opens a Rex session named `#<n> <slug>`, without switching to it, with two tabs in the worktree: `claude`, running the story's agent, and `cli`, a shell for the user. If the session is still open but its `claude` tab was closed, it reopens the tab there.

It refuses when the story's `claude` tab is already open, and when merging `trunk` would conflict or the worktree has uncommitted changes. Launch stories one after another, not in parallel, so git worktree commands do not collide. If one launch fails, report it and continue with the rest.

## 4. Report

Reply with a short table: issue, title, Rex session, agent, model, mode, branch, new or resumed. Then list the skipped stories with the reason (blocked by #x, already running).

## Cleanup (only when the user asks)

After a story's PR merges, or a QA story is closed, run from outside its worktree and its Rex session:

```sh
.claude/skills/kickoff/kickoff.sh cleanup <issue>
```

It ends the story's Rex session with everything running in its tabs, removes its worktree and deletes the local branch. It removes nothing unless the PR is merged, its head commit equals the local branch and the worktree has no uncommitted changes. For a `mode:qa` story, which has no PR, it needs the issue closed and no commits of its own on the branch instead. If it refuses, report why; do not force it.

Then it updates the main checkout with `git pull --ff-only`, if it is on `trunk`. If it can't (another branch, local changes in the way, diverged history), it says why and changes nothing there; the cleanup still counts as done. Pass the reason on to the user.
