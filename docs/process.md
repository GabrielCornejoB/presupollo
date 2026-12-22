# How we work

Presupollo is built one **epic** at a time. Each epic is a usable release: it ships backend, API, and a simple web UI for its features, so I can use it with real data and learn what to change (NFR-7). The exception is **E0 Foundations**: it only sets up decisions and prerequisites, has nothing to use, and so has no release.

## Where things live

| What | Where |
|---|---|
| What the product should do (requirements, IDs) | [docs/product/vision-and-requirements.md](product/vision-and-requirements.md) |
| The decided data model (binding) and where it is heading (target model) | [docs/product/domain-model.md](product/domain-model.md) |
| How requirements changed over time | [docs/product/changelog.md](product/changelog.md) |
| How the system is built today (architecture, data conventions, CI) | [docs/architecture.md](architecture.md), [docs/backend-architecture.md](backend-architecture.md), [docs/frontend-architecture.md](frontend-architecture.md) |
| The API: conventions, error types and the single contract for the whole app | [docs/api/](api/) |
| Why things are the way they are | [docs/decisions/](decisions/) (one global log) |
| The concrete database schema | The code (migrations / schema files), drawn in the decided model |
| The plan: epics (goal, requirement IDs, scope, exit criteria), stories, priorities, status, and which epic covers which requirements | GitHub Issues + GitHub Projects |
| Epic-specific design drafts (endpoint sketches, mockups) | Comments and attachments on the epic or story issue |
| Release notes | GitHub Releases |

Docs hold the **what** and the **living design**: each document describes the whole system as it is now, never one epic. GitHub holds the **plan** and the **progress**. Nothing in the docs tracks status or repeats an issue.

**Living docs change with the code.** A PR that adds endpoints updates `docs/api/openapi.yaml` and regenerates the API types in both projects; a PR that adds or changes an error type updates `docs/api/errors.md`; a PR that changes the architecture updates `docs/architecture.md`. So `trunk` always describes what exists, and what an epic changed is the diff of its PRs.

## The epic cycle

```mermaid
flowchart LR
  D[Define] --> S[Design] --> B[Build] --> R[Release] --> F[Feedback]
  F -->|update catalog + changelog, re-plan| D
```

1. **Define.** Fill in the epic issue: goal, requirement IDs, scope in/out, exit criteria.
2. **Design.** Sketch the endpoints, tables (with the target model in mind) and screens as comments or attachments on the epic or story issues. Approved tables move into the decided model. Record each meaningful choice as a decision record. Break the work into stories.
3. **Build.** Implement the stories. Each PR updates the living docs it affects (API contract, architecture) together with the code.
4. **Release.** Ship it, publish a GitHub Release with the release notes (what shipped, what was left out), and start using it with real data. Releasing is not a story: its steps are a checklist in the epic issue body. E0 skips this step.
5. **Feedback.** Open a Feedback issue for each change I want after using it. Turn changes into requirement edits (with a changelog entry) and, if needed, re-plan later epics in GitHub.

## Rules

- **Only the current epic is designed in detail.** Later epics stay as a goal plus requirement IDs until they start. This keeps the plan cheap to change.
- **Design with the future in mind, build only the present.** The starting data model must already be sync-ready (NFR-4) and should not block later epics, but tables and features for later epics are not built early.
- **Requirement IDs are stable.** Don't renumber. New requirements get new IDs; removed ones are marked as removed in the changelog.
- **One requirement, one epic.** Every ID is listed in exactly one epic issue.
- **Decisions are written down.** Any choice someone could later ask "why?" about gets a short decision record in `docs/decisions/`.
- **An epic is done when its exit criteria are met**, its GitHub Release is published (except E0), and it runs locally (backend with `docker compose up`, frontend with its dev server) and, after E8, in the cloud.

## GitHub workflow

Work is tracked in GitHub Issues on a personal repo, managed through one GitHub Project. Issue types come from my GitHub account settings, so every issue gets one of the types below.

**Hierarchy:** Epic → Story, using sub-issues. A story gets Task sub-issues **only when it is big**; otherwise its steps are a checklist in the story.

| Type | What it is |
|---|---|
| **Epic** | A roadmap epic (E0–E12) delivered as one release. Body: goal, requirement IDs, scope, exit criteria, and a release checklist (none for E0). |
| **Story** | A usable slice of an epic, with acceptance criteria that reference requirement IDs. |
| **Task** | A technical piece of a big story. |
| **Bug** | An unexpected problem or behavior. |
| **Feedback** | A change I want after using a release; triaged into later epics. |

**Titles:** epics are prefixed with their roadmap ID, e.g. `E0 — Foundations`. Stories and tasks have no prefix: being sub-issues already links them to their epic.

**Flow:** Kanban, no sprints or iterations. The Project's Status field is the board's columns:

| Status | Meaning | Moved there by |
|---|---|---|
| **Backlog** | Not started. Whether it can start is given by its blockers, not by a column. | Default for new issues |
| **In progress** | A branch exists and someone (me or an agent session) is working on it. | kickoff, when it starts or resumes the story's session |
| **In review** | Its PR is open. | The story's agent right after opening the PR, or GitHub when a PR is linked to the issue |
| **Done** | Closed, usually by its PR merging. | GitHub's built-in Project workflow |

There is no "Ready" column: "ready to be picked up" is exactly "open and not blocked", which GitHub's blocked-by relationships already say and kickoff checks.

**Dependencies:** use GitHub's "blocked by / blocking" relationships when one story must wait for another.

**Branching (trunk-based):** `trunk` is the only long-lived branch and must always be releasable.
- Every story is built on its own short-lived branch off `trunk`, named `feature/<issue-number>-<short-slug>` (e.g. `feature/14-docker-compose`).
- Changes reach `trunk` **only through a pull request**. No direct pushes.
- Keep branches small and merge them quickly; a story that is too big for one short-lived branch should be split.
- Bugs use the same branch naming as stories. Feedback issues get no branch: they turn into requirement changes or new stories.

**Pull requests:** commit freely on the branch, so the PR shows how the work evolved. PRs are always **squash-merged**, so `trunk` gets one commit per PR, and the merged branch is deleted on GitHub. The PR body follows the [template](../.github/pull_request_template.md), whose checklist is the Definition of Done; tick a line that doesn't apply and mark it "n/a".

**Done:** a story closes when its PR merges into `trunk` (`Closes #<n>`). An epic closes when all its sub-issues are closed, its exit criteria are met, and its release checklist is done; it ships as a GitHub Release with release notes (except E0).

**Labels** only configure how an agent works on an issue; issue types already say what kind of work it is.

| Label | Effect on kickoff |
|---|---|
| `mode:pair` | Starts the `pair-story-worker` agent. |
| `model:opus`, `model:sonnet`, `model:haiku` | Uses that model instead of choosing one. |

**Issue forms** are not used: I'm the only one filing issues.

## Working with agents

Stories are built in Claude Code sessions, one per story, each in its own git worktree so they can run in parallel without touching each other or `trunk`.

**Starting.** Ask Claude to kick off an epic (`E0`) or specific issues; the `kickoff` skill (`.claude/skills/kickoff/`) opens one Rex session per story that is open, unblocked and not already running, with two tabs: `claude` for the agent and `cli`, a shell for me. It creates the branch `feature/<n>-<slug>` in a worktree at `../presupollo-wt/<n>-<slug>`, moves the issue to In progress, and starts both tabs there. A story that was started before (its branch exists) is **resumed** instead: same branch and worktree, with `trunk` merged in.

**Two ways of working**, chosen per issue:

| Agent | When | How it works |
|---|---|---|
| `story-worker` | Default | Does the story by itself from issue to PR. I can step in at any time with questions or changes. |
| `pair-story-worker` | Issue labelled `mode:pair` | Takes turns with me: we split the steps, I write some code in the worktree, it writes the rest, and it reads my changes before each of its turns. |

Both follow `.claude/story-workflow.md`: read the issue, its epic and progress comments, follow CLAUDE.md, ask before the branch's first push and then push every later commit right away (so each change shows up as a diff on the PR), tick each acceptance criterion in the issue once the work that meets it is pushed, open the PR with `Closes #<n>`, move the issue to In review, and never merge.

**Editing a story myself.** A worktree is a normal folder: open `../presupollo-wt/<n>-<slug>` in the editor or `cd` into it. Git won't check out that story's branch anywhere else while the worktree exists. Take turns with the agent; don't edit a file while it is changing it.

**Pausing.** Before closing a session mid-story, ask the agent to push and leave a progress comment on the issue; the next session works on every unticked criterion, wherever it is in the list, using that comment for context.

**Clearing the context.** To keep working with a fresh context, type `/baton-pass` in the story's session: the agent leaves a baton pass comment on the issue with the story's status. Then run `/clear` and paste the resume line it printed. Only I can start this skill; the agent never does it by itself. It doesn't commit or push: the work stays in the worktree.

**Cleanup.** After a story's PR merges, run `.claude/skills/kickoff/kickoff.sh cleanup <n>` from outside its worktree and its Rex session. It ends the session (both tabs and anything running in them), removes the worktree and deletes the local branch, but only if the PR is merged, the local branch has nothing the PR didn't and the worktree is clean.
