# How we work

Presupollo is built one **epic** at a time. Each epic is a usable release: it ships backend, API, and a simple web UI for its features, so I can try it and learn what to change (NFR-7). Only the epic has to be usable end to end; a story may cover just the backend or just the frontend. Until **E8** deploys the app, releases are tried with sample data, not real data. The exception is **E0 Foundations**: it only sets up decisions and prerequisites, has nothing to use, and so has no release.

## Where things live

| What | Where |
|---|---|
| What the product should do (requirements, IDs) | [docs/product/vision-and-requirements.md](product/vision-and-requirements.md) |
| The data model: approved tables and their rules (binding), and where it is heading (not binding) | [data-model.md](diagrams/data-model.md) and [target-data-model.md](diagrams/target-data-model.md) |
| Diagrams: components, data model, classes, flows | [docs/diagrams/](diagrams/README.md) |
| How requirements changed over time | [docs/product/changelog.md](product/changelog.md) |
| How the system is built | [docs/architecture.md](architecture.md), one page that links the rest: backend, frontend, data conventions, CI and testing |
| The API: conventions, error types and the single contract for the whole app | [docs/api/](api/) |
| Why things are the way they are | [docs/decisions/](decisions/) (one global log) |
| The concrete database schema | The code (migrations / schema files), drawn in the [data model diagram](diagrams/data-model.md) |
| The plan: epics (goal, requirement IDs, scope, exit criteria), stories, priorities, status, and which epic covers which requirements | GitHub Issues + GitHub Projects |
| Epic-specific design drafts (endpoint sketches, mockups) | Comments and attachments on the epic or story issue |
| Release notes | GitHub Releases |

Docs hold the **what** and the **living design**: each document describes the whole system as it is now, never one epic. GitHub holds the **plan** and the **progress**. Nothing in the docs tracks status or repeats an issue.

**Living docs change with the code.** A PR that changes `docs/api/openapi.yaml` regenerates the API types in both projects; a PR that adds or changes an error type updates `docs/api/errors.md`; a PR that changes the architecture updates `docs/architecture.md` or the page it links; and a PR that changes something drawn in `docs/diagrams/` updates its diagram. So `trunk` describes what exists, and what an epic changed is the diff of its PRs. The exceptions are the API contract, the data model and the diagrams, which can show an approved design before it is built.

## The epic cycle

```mermaid
flowchart LR
  D[Define] --> S[Design] --> B[Build] --> R[Release] --> F[Feedback]
  F -->|update catalog + changelog, re-plan| D
```

1. **Define.** Fill in the epic issue: goal, requirement IDs, scope in/out, exit criteria.
2. **Design.** Break the work into stories. An epic starts with the [design stories](#design-stories) it needs, and a feature story waits for the design it depends on. Sketch the endpoints, tables (with the target model in mind) and screens as comments or attachments on those issues. Approved tables and diagrams move into `docs/diagrams/`, and approved endpoints into `docs/api/openapi.yaml`. **Classes are designed before they are coded:** the [backend](diagrams/class-diagram-backend.md) and [frontend](diagrams/class-diagram-frontend.md) class diagrams show what the epic will create, and no feature story starts until its part is approved. Record each meaningful choice as a decision record.
3. **Build.** Implement the stories, with [backend and frontend in parallel](#building-in-parallel). Each PR updates the living docs it affects.
4. **Release.** Ship it, publish a GitHub Release with the release notes (what shipped, what was left out), and start using it: with sample data until E8, and with my real data after it. Releasing is not a story: its steps are a checklist in the epic issue body. E0 skips this step.
5. **Feedback.** Open a Feedback issue for each change I want after using it. Turn changes into requirement edits (with a changelog entry) and, if needed, re-plan later epics in GitHub.

### Design stories
Each one starts when the designs it needs are approved, and its issue is blocked by theirs. An epic skips the ones it doesn't need.

| Design story | Needs |
|---|---|
| Mockups | The epic's requirements |
| Data model | The epic's requirements |
| API, ending with its endpoints and error types in `docs/api/` and the types generated | Mockups and data model |
| Frontend class diagram | Mockups and API |
| Backend class diagram | Data model and API |
| Consistency check: the designs agree with each other and with the feature stories | All of the above |

If a design shows that an earlier one is wrong, fix the earlier one first and check what else was built on it.

### Building in parallel
Once the contract is on `trunk`, backend and frontend stories don't block each other ([decisions/028](decisions/028-contract-first-parallel-tracks.md)):

- **Backend stories** implement the endpoints.
- **Frontend stories** build the screens on mocks of the API, typed with the generated types.
- **QA stories** test each group of features once it is whole ([QA stories](#qa-stories)).

`npm run dev` always uses the real backend and `npm run dev:mocks` the mocks, so there is nothing to switch over when both sides are merged. The mocks stay.

### QA stories
There is one per group of features, such as listing, creating and editing one kind of record. It is a Story labelled `mode:qa`, created with the epic's other stories and blocked by the backend and frontend stories of its group, so problems appear early. No feature story waits for it.

The [`qa-tester`](../.claude/agents/qa-tester.md) agent, which built none of what it tests, writes happy and alternate scenarios, runs them on the whole app and reports them on the issue ([decisions/035](decisions/035-qa-stories.md)). It changes nothing in the repo, so the story has no branch to push and no PR: I close the issue after reading the report.

Each finding is a new `Bug` issue that says whether it blocks the release. One that does is a sub-issue of the epic, so the epic can't close before it; one that doesn't only names the QA story that found it.

### Changing the contract
The approved contract can change when building shows that something is wrong or missing. It never changes inside a feature story's PR, whichever side finds the problem:

1. **Agree.** The story's agent stops the part that needs the change and explains it to me. Other work in the story can go on.
2. **Open an issue.** Once I agree, the agent creates a small story under the epic, titled `Contract change: <what>`, with what changes, why, and the stories it affects on both sides. It blocks the story that needs it.
3. **Merge a small PR.** It has only the contract (`openapi.yaml`, and `errors.md` or `conventions.md` if they change), the generated types, any design doc it changes, and what merged code and mocks need to keep working.
4. **Tell the affected stories.** Right after opening the PR, the agent that made it does this for each one:

| The affected story is | Do |
|---|---|
| Open, started or not | Comment on its issue: what changed, the PR and what to adapt. Edit its acceptance criteria if they are no longer right |
| Open, with its PR open too | The same, and turn its PR into a draft (`gh pr ready <pr> --undo`) with a comment that links the contract PR. GitHub doesn't merge drafts |
| Closed, and the fix was small | Nothing: step 3 already fixed it |
| Closed, and the fix is bigger | Open a new issue for the fix, blocking the integration story. If that one is closed too, the issue goes directly under the epic |

5. **Catch up.** Once the PR merges, each affected story that has started merges `trunk` into its branch. Type errors show changes of shape; the comment is what tells about changes of behavior. A running session doesn't notice comments by itself, so I tell it to continue. If its PR was turned into a draft, the agent marks it ready again once the story is adapted and the checks pass. If the contract change is dropped, its agent comments that on the affected stories and marks their PRs ready again.

A change that breaks merged code that can't be fixed in a small PR is made in steps: add the new shape, move both sides to it, then remove the old one.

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
| **Story** | A slice of an epic, with acceptance criteria and the requirement IDs it covers. It may be only design, backend, frontend or QA. |
| **Task** | A technical piece of a big story. |
| **Bug** | An unexpected problem or behavior. |
| **Feedback** | A change I want after using a release; triaged into later epics. |

**Titles:** epics are prefixed with their roadmap ID, e.g. `E0 — Foundations`. Stories and tasks have no prefix: being sub-issues already links them to their epic.

**Flow:** Kanban, no sprints or iterations. The Project's Status field is the board's columns:

| Status | Meaning | Moved there by |
|---|---|---|
| **Backlog** | Not started. Whether it can start is given by its blockers, not by a column. | Default for new issues |
| **In progress** | A branch exists and someone (me or an agent session) is working on it. | kickoff, when it starts or resumes the story's session |
| **In review** | Its PR is open. A draft is still in its automated review; once it is ready, it is my turn. A QA story is here once its report is posted. | The story's agent when it is my turn, or GitHub when a PR is linked to the issue |
| **Done** | Closed, by its PR merging or, for a QA story, by me. | GitHub's built-in Project workflow |

There is no "Ready" column: "ready to be picked up" is exactly "open and not blocked", which GitHub's blocked-by relationships already say and kickoff checks.

**Dependencies:** use GitHub's "blocked by / blocking" relationships when one story must wait for another.

**Branching (trunk-based):** `trunk` is the only long-lived branch and must always be releasable.
- Every story is built on its own short-lived branch off `trunk`, named `feature/<issue-number>-<short-slug>` (e.g. `feature/14-docker-compose`).
- Changes reach `trunk` **only through a pull request**. No direct pushes.
- A PR merges only when its branch is **up to date with `trunk`**, which GitHub enforces. After another PR merges, merge `trunk` into the branch (or press *Update branch*), so the checks run again on the combined result.
- Keep branches small and merge them quickly; a story that is too big for one short-lived branch should be split.
- Bugs use the same branch naming as stories. Feedback issues get no branch: they turn into requirement changes or new stories.

**Pull requests:** commit freely on the branch, so the PR shows how the work evolved. PRs are always **squash-merged**, so `trunk` gets one commit per PR, and the merged branch is deleted on GitHub. The PR body follows the [template](../.github/pull_request_template.md), whose checklist is the Definition of Done; tick a line that doesn't apply and mark it "n/a".

**Done:** a story closes when its PR merges into `trunk` (`Closes #<n>`), and a QA story when I close it. An epic closes when all its sub-issues are closed, its exit criteria are met, and its release checklist is done; it ships as a GitHub Release with release notes (except E0).

**Labels** only configure how an agent works on an issue; issue types already say what kind of work it is.

| Label | Effect on kickoff |
|---|---|
| `mode:pair` | Starts the `pair-story-worker` agent. |
| `mode:qa` | Starts the `qa-tester` agent. |
| `model:opus`, `model:sonnet`, `model:haiku` | Uses that model instead of choosing one. |

**Issue forms** are not used: I'm the only one filing issues.

## Working with agents

Stories are built in Claude Code sessions, one per story, each in its own git worktree so they can run in parallel without touching each other or `trunk`.

- **Starting or resuming:** ask Claude to kick off an epic (`E1`) or specific issues. The [`kickoff` skill](../.claude/skills/kickoff/SKILL.md) opens one Rex session per story that is open and unblocked, in a worktree at `../presupollo-wt/<n>-<slug>`.
- **QA stories** are run by [`qa-tester`](../.claude/agents/qa-tester.md) and follow [QA stories](#qa-stories) instead of what comes below.
- **Two ways of working**, chosen per feature issue. By default, [`story-worker`](../.claude/agents/story-worker.md) does the story by itself and I step in when I want. With the `mode:pair` label, [`pair-story-worker`](../.claude/agents/pair-story-worker.md) takes turns with me.
- **What both do**, from reading the issue to opening the PR, is in the [story workflow](../.claude/story-workflow.md): I agree to the plan and to the first push, the acceptance criteria are ticked as they are pushed, and the agent never merges.
- **Automated review:** a PR with more than docs opens as a draft. The [`pr-reviewer`](../.claude/agents/pr-reviewer.md) agent checks it against the [`code-review-checklist`](../.claude/skills/code-review-checklist/SKILL.md) skill, and the story's agent fixes the clear problems and comments what was fixed and what I have to decide. Then the PR is marked ready, and I review and merge it ([decisions/032](decisions/032-automated-review-before-mine.md)). To review any other PR, ask Claude to run `pr-reviewer` on it.
- **Editing a story myself:** a worktree is a normal folder, so I can open it in the editor. Take turns with the agent; don't edit a file while it is changing it.
- **Stopping:** ask the agent to pause, and it pushes and leaves a progress comment. To continue with a fresh context instead, type `/baton-pass`, then `/clear`, and paste the line it printed.
- **Cleanup:** after a story's PR merges, run `.claude/skills/kickoff/kickoff.sh cleanup <n>` from outside its worktree and its Rex session. It ends the session (both tabs and anything running in them), removes the worktree and deletes the local branch, but only if the PR is merged, the local branch has nothing the PR didn't and the worktree is clean. A QA story has no PR: its issue must be closed and its branch have no commits of its own. Then it updates the main checkout with `git pull --ff-only` if it is on `trunk`; if it can't, it says why and changes nothing there, and the cleanup still counts as done.
