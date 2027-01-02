---
name: code-review-checklist
description: What the user keeps correcting in Presupollo pull requests, as a checklist. Use before writing or changing code in backend/ or frontend/, and when reviewing a pull request.
---

# Code review checklist

Each item is something I have corrected in a PR or in a session. It adds to the docs and doesn't repeat them: the layers and naming are in `docs/backend-architecture.md` and `docs/frontend-architecture.md`, and tests in the `unit-tests` skill.

**Must fix** items are settled. **Suggest** items are preferences I gave once or that depend on the case: propose them, don't insist.

## Must fix

### Comments
- [ ] Every comment says something the code can't: a hidden constraint, a surprising case, a reason. If the name, the type or the code already says it, remove the comment.
- [ ] No comment exists only to cite a requirement ID or a decision. IDs go in commits and PRs. A comment that is needed for another reason may include one.
- [ ] Comments on a class, method, property or type are JSDoc (`/** … */`), not `//`.

```ts
// Remove: the class name says it.
// CAT-1c, CAT-3a: Uncategorized and Ungrouped always stay as they are.
export class BuiltInRecordError extends AppError {}

// Keep: nobody would guess it from the signature.
/** Also true for the id of a deleted group. */
isIdTaken(id: string): Promise<boolean>;
```

### Simplicity
- [ ] No file, class, wrapper or component that only passes something along or is used once for a few lines. The architecture docs listing a kind of file is not a reason to create it (decisions 019 and 021). In the backend, a repository adapter and a DAO per entity are always there, even if they pass through.
- [ ] No long hand-written guard or parser where the generated types, a library already installed or a short check does the job.
- [ ] No field, option or parameter that can only ever have one value.
- [ ] No function, type or test that only repeats what a field already says, such as an "is it editable" check next to `isSystem`.
- [ ] An abstraction is worth it: it removes more than it adds, and someone new to it understands it by reading it once. Generics are fine in something small, such as `changedFields`. A hook or class that needs generics, hand-written types for a library and a create or edit switch to save a few lines is not: repeat the lines.

### Logic in its place
- [ ] The same business rule, or logic that must stay equal everywhere, isn't written in two use cases, handlers or components. Shared domain logic goes in a domain service, and the callers only call it. A few similar lines of form state or layout may repeat (see *Simplicity*).
- [ ] Frontend code starts in the feature that uses it, helpers included. It is in `lib/`, `hooks/` or `components/` only when another feature, the mocks or a story of the current epic needs it too.
- [ ] The API decides the order of a list, and the frontend shows it as it comes. If the order is wrong, the contract changes.
- [ ] Only valid requests reach `domain/`: checking the shape of a request, and its errors, stay in `in/`.
- [ ] A domain error class holds its own ID, status and data; callers pass only what it can't know. Its texts are in the language files.
- [ ] No `.logic.ts` files: the logic goes in the module that uses it or one named for what it holds.

### Tests
- [ ] Changed `*.test.ts` files pass the *Review checklist* of the `unit-tests` skill. The usual mistakes are splitting the effects of one call across several `it`s, testing each config value, testing what a library does, setting up in `beforeEach` a mock only one test uses, and variables declared `any`.

### Consistency
- [ ] A fix or a new convention is applied everywhere it fits, not only where it was pointed out.
- [ ] When a convention is dropped or replaced, no doc, skill or diagram still describes it.

## Suggest

- Group small, closely related classes in one file, such as the errors for things that already exist.
- Use `??` instead of a ternary that only picks a default.
- Use an established library instead of a hand-made version of something common, such as translations. In CI, prefer a short script to a third-party action.
- Leave out a decision record or doc paragraph that repeats what is written elsewhere.
- Explain in the PR body any structure whose reason isn't obvious from the code.

## Adding to this list

When I correct something that could happen again and isn't covered here or in the docs, propose one line for it, with where it came from. Add it only after I agree. If a doc or skill told the agent to do the wrong thing, fix that text too: a checklist line can't win against an instruction that says the opposite.
