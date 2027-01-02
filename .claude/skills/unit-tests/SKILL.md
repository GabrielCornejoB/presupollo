---
name: unit-tests
description: Rules and patterns for unit tests in TypeScript with Vitest — GIVEN/WHEN/THEN structure, arrange-act-assert, isolation, mocking, and what is worth testing. Use whenever you write, change, fix or review a `*.test.ts` file, or decide whether some code needs a unit test.
---

# Unit tests

A unit test checks **one behavior of one unit** (a function, or one method of a class) with every dependency replaced by a mock. It is small, fast, isolated, and gives the same result on every run.

If the repo documents which layers get unit tests or adds its own rules (for example in its architecture docs), read those first: they win over this skill.

## Where tests live

Each project keeps its unit tests in its own `test/` folder, which mirrors `src/`, never next to the code:

| Project | Code | Its tests |
|---|---|---|
| `backend/` | `src/domain/use-cases/account.use-case.ts` | `test/domain/use-cases/account.use-case.test.ts` |
| `frontend/` | `src/lib/changed-fields.ts` | `test/lib/changed-fields.test.ts` |

A folder exists in `test/` only once it has a test. Tests import the code through the project's subpath imports (`#domain/…`, `#lib/…`), not relative paths into `src/`.

## Rules

1. **One scenario per test.** A scenario is one GIVEN and WHEN: one act (one call to the unit) under one set of conditions. Its test asserts everything that call should do, together: the dependencies it called and with what, and what it returned or threw. Don't split the effects of one call across several `it`s; write another test only for another scenario (success, a dependency failing, invalid input…).
2. **GIVEN / WHEN / THEN, as nested blocks**, always in capitals:
   ```
   describe(<unit>)
     describe(<method>)              // when the unit is a class
       describe('GIVEN <state or input>')
         describe('WHEN <action>')
           it('THEN <outcome>')
   ```
   - `AND` joins extra conditions or outcomes, also in capitals: `GIVEN a user AND an expired token`, `THEN returns null AND logs a warning`.
   - Tests that share a GIVEN or a WHEN sit under the same block; don't repeat it.
3. **Arrange, act, assert.** The body of every `it` is three blocks in that order, separated by one blank line, with no comments. The arrange block holds everything only this test needs, mocks included (`mockReturnValue`, `mockRejectedValue`…). Move setup to a `beforeEach` only when several tests in the block share it; then a test may start with the act, and don't invent arrange lines to fill the block. The act is a single statement.
4. **Isolated.** Build the unit under test and its mocks in `beforeEach`, never at module level, so no test sees state left by another. Tests never depend on the order they run in. The test config resets every mock between tests (see [Setup](#setup)); don't rely on a mock configured in another test.
5. **One method at a time.** Each method's behavior is tested through that method. When the method under test calls other methods of the same class, don't ignore them: either give them what they need (mock the dependencies they use), or stub them on the instance with `vi.spyOn(unit, 'otherMethod').mockReturnValue(...)` when only their result matters.
6. **No I/O, no real world.** No database, file system, network, child processes, real clock, randomness or environment variables. Replace them with mocks: `vi.fn()`, `vi.spyOn()`, `vi.mock()` for modules, `vi.useFakeTimers()` / `vi.setSystemTime()` for time, `vi.stubEnv()` for the environment.
7. **Mocks, not real dependencies.** Use Vitest's mocks only. Never open a real or in-memory database to test code that calls one: mock the object that runs the queries.
8. **Typed mocks and values, never `any` variables.** Declare every mock and test value with the type it stands for, so the editor still completes its members and the type checker still catches mistakes:
   - A mock whose methods the test configures or asserts on is `Mocked<T>` (`import type { Mocked } from 'vitest'`): `let accounts: Mocked<AccountRepository>;`.
   - A plain value is its own type: `let res: Response;`, `const entity: AccountEntity = …`.
   - `as any` is allowed (in tests only) on the value, never on the declaration, and only when the value is a partial object, because the test needs just a few of the type's members: `accounts = { findById: vi.fn() } as any;`, `handler.get({} as any, res)`. Leave it out when the object already fits the type.
   - Never `let x: any;` or `const x: any = …`.
9. **Test our logic, not configuration or libraries.**
   - A generic helper is proven by one representative input per behavior. An env parser that reads one variable correctly reads them all: don't add a test per variable, per config entry, or per value of a list.
   - Cover distinct behaviors (default, valid input, each kind of invalid input), not many inputs of the same behavior.
   - Don't assert on what a framework or library produces (generated SQL, rendered framework output, a router's internal stack), and don't test constants, config files, generated code or composition roots.
10. **Fast and repeatable.** A unit test runs in milliseconds and never flakes. If it needs a sleep, a retry or a real port, it isn't a unit test.

## What to unit-test

| Unit-test | Leave to integration tests |
|---|---|
| Business rules: domain models, domain services, use cases | Code whose only job is to talk to a database or external system (DAOs, query builders, raw clients) |
| Adapters that make decisions: repository adapters (which DAOs they call, in which transaction, how results are mapped), mappers | Wiring: composition roots, entry points, framework setup |
| HTTP handlers, middlewares and routers, called with mocked request and response objects (status codes, headers, which use case is called) — no server is started | End-to-end flows across several units |
| Pure helpers: parsers, validators, formatters | Configuration values and generated code |

**Project-wide checks** (a test that walks every schema file to enforce a convention, for example) may live with the unit tests. They follow the same shape and stay read-only, offline and deterministic.

## Setup

Vitest config, in every project that has unit tests:

```ts
test: {
    restoreMocks: true,   // reset every mock and restore every spy before each test
    unstubEnvs: true,
    unstubGlobals: true,
    expect: { requireAssertions: true },   // a test without an assertion fails
},
```

Lint: allow `any` and unsafe assertions in `*.test.ts` only, so mocks can be partial objects. Also turn off `unbound-method` there: `expect(mock.method)` passes a `vi.fn()` that never uses `this`.

## Example

```ts
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mocked } from 'vitest';

import { NotFoundError } from '#domain/errors/not-found.error.ts';
import type { AccountRepository } from '#domain/ports/account.repository.ts';
import { AccountUseCase } from '#domain/use-cases/account.use-case.ts';

describe('AccountUseCase', () => {
    let accounts: Mocked<AccountRepository>;
    let useCase: AccountUseCase;

    beforeEach(() => {
        accounts = { findById: vi.fn() } as any;
        useCase = new AccountUseCase(accounts);
    });

    describe('getById', () => {
        describe('GIVEN the account exists', () => {
            describe('WHEN getting it by id', () => {
                it('THEN looks it up by that id AND returns it', async () => {
                    const id = 'a1';
                    accounts.findById.mockResolvedValue({ id: 'a1', name: 'Cash' });

                    const account = await useCase.getById(id);

                    expect(accounts.findById).toHaveBeenCalledExactlyOnceWith('a1');
                    expect(account).toEqual({ id: 'a1', name: 'Cash' });
                });
            });
        });

        describe('GIVEN no account has that id', () => {
            describe('WHEN getting it by id', () => {
                it('THEN throws a not found error', async () => {
                    accounts.findById.mockResolvedValue(null);

                    const act = useCase.getById('missing');

                    await expect(act).rejects.toThrow(NotFoundError);
                });
            });
        });

        describe('GIVEN the repository fails', () => {
            describe('WHEN getting an account by id', () => {
                it('THEN throws that error', async () => {
                    accounts.findById.mockRejectedValue(new Error('disk I/O error'));

                    const act = useCase.getById('a1');

                    await expect(act).rejects.toThrow('disk I/O error');
                });
            });
        });
    });
});
```

## Review checklist

- [ ] Every `it` sits under `GIVEN` and `WHEN` blocks and starts with `THEN`; extra conditions use `AND`.
- [ ] Each scenario has one `it` that asserts all its effects (calls made, result returned or error thrown); no `WHEN` holds several `it`s that each check part of the same call.
- [ ] Arrange, act and assert are separated by blank lines, with no comments, and there is one act.
- [ ] The unit and its mocks are created in `beforeEach`; nothing mutable lives at module level.
- [ ] Mock behavior used by one test is set in that test's arrange block; `beforeEach` only holds setup several tests share.
- [ ] No database, file, network, clock, randomness or real env vars.
- [ ] Mocks are `Mocked<T>` and values have their real type; no variable is declared `any`, and `as any` appears only on partial objects.
- [ ] Each test covers a distinct scenario; no test exists only because another config entry or input value was added.
- [ ] Same-class methods called by the method under test are either fed what they need or stubbed with `vi.spyOn`.
- [ ] Nothing asserts on library or framework output.
