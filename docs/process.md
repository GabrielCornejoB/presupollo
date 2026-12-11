# How we work

Presupollo is built one **epic** at a time. Each epic is a usable release: it ships backend, API, and a simple web UI for its features, so I can use it with real data and learn what to change (NFR-7). The exception is **E0 Foundations**: it only sets up decisions and prerequisites, has nothing to use, and so has no release.

## Where things live

| What | Where |
|---|---|
| What the product should do (requirements, IDs) | [docs/product/vision-and-requirements.md](product/vision-and-requirements.md) |
| Where the product is heading (target model) | [docs/product/domain-model.md](product/domain-model.md) |
| How requirements changed over time | [docs/product/changelog.md](product/changelog.md) |
| How the system is built today (architecture, data conventions, CI) | [docs/architecture.md](architecture.md) |
| The API: conventions and the single contract for the whole app | [docs/api/](api/) |
| Why things are the way they are | [docs/decisions/](decisions/) (one global log) |
| The concrete database schema | The code (migrations / schema files) |
| The plan: epics (goal, requirement IDs, scope, exit criteria), stories, priorities, status, and which epic covers which requirements | GitHub Issues + GitHub Projects |
| Epic-specific design drafts (endpoint sketches, mockups) | Comments and attachments on the epic or story issue |
| Release notes | GitHub Releases |

Docs hold the **what** and the **living design**: each document describes the whole system as it is now, never one epic. GitHub holds the **plan** and the **progress**. Nothing in the docs tracks status or repeats an issue.

**Living docs change with the code.** A PR that adds endpoints updates `docs/api/openapi.yaml`; a PR that changes the architecture updates `docs/architecture.md`. So `trunk` always describes what exists, and what an epic changed is the diff of its PRs.

## The epic cycle

```mermaid
flowchart LR
  D[Define] --> S[Design] --> B[Build] --> R[Release] --> F[Feedback]
  F -->|update catalog + changelog, re-plan| D
```

1. **Define.** Fill in the epic issue: goal, requirement IDs, scope in/out, exit criteria.
2. **Design.** Sketch the endpoints, tables (with the target model in mind) and screens as comments or attachments on the epic or story issues. Record each meaningful choice as a decision record. Break the work into stories.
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

**Flow:** Kanban, no sprints or iterations. Board columns: Backlog → Ready → In progress → In review → Done.

**Dependencies:** use GitHub's "blocked by / blocking" relationships when one story must wait for another.

**Branching (trunk-based):** `trunk` is the only long-lived branch and must always be releasable.
- Every story is built on its own short-lived branch off `trunk`, named `feature/<issue-number>-<short-slug>` (e.g. `feature/14-docker-compose`).
- Changes reach `trunk` **only through a pull request**. No direct pushes.
- Keep branches small and merge them quickly; a story that is too big for one short-lived branch should be split.

**Done:** a story closes when its PR merges into `trunk` (`Closes #<n>`). An epic closes when all its sub-issues are closed, its exit criteria are met, and its release checklist is done; it ships as a GitHub Release with release notes (except E0).

> Still to define, when needed: labels, issue forms, the PR template with its Definition of Done checklist, and branch naming for bugs and feedback.
