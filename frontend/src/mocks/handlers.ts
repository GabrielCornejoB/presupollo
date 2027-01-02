import type { components } from '#api/schema.d.ts';
import { suggestedColor } from '#lib/suggested-color.ts';
import { delay, http, HttpResponse } from 'msw';

import { problemResponse } from './problems.ts';
import {
    builtInCategories,
    builtInGroups,
    expenseCounts,
    newRecord,
    sampleCategories,
    sampleGroups,
} from './sample-data.ts';

type Schemas = components['schemas'];

interface NamedRecord {
    id: string;
    name: string;
    isSystem: boolean;
    updatedAt: string;
    version: number;
}

const api = '*/api/v1';

const nameTaken = {
    category: {
        en: 'A category with this name already exists',
        es: 'Ya existe una categoría con este nombre',
    },
    group: {
        en: 'A group with this name already exists',
        es: 'Ya existe un grupo con este nombre',
    },
};

/** Same comparison as the backend (docs/decisions/023-unique-names.md). */
function nameKey(name: string): string {
    return name.trim().replaceAll(/\s+/g, ' ').normalize('NFC').toLowerCase();
}

function nameProblem(
    request: Request,
    kind: keyof typeof nameTaken,
    name: string,
    others: NamedRecord[],
) {
    const invalid =
        name.trim() === ''
            ? { en: 'must not be empty', es: 'no puede estar vacío' }
            : name.length > 50
              ? {
                    en: 'must have at most 50 characters',
                    es: 'debe tener como máximo 50 caracteres',
                }
              : null;
    if (invalid) {
        const detail = { en: '1 field is not valid', es: '1 campo no es válido' };
        return problemResponse(request, 'VALIDATION_ERROR', detail, [
            { pointer: '#/name', detail: invalid },
        ]);
    }
    if (others.some((other) => nameKey(other.name) === nameKey(name))) {
        const detail = nameTaken[kind];
        return problemResponse(request, 'NAME_ALREADY_EXISTS', detail, [
            { pointer: '#/name', detail },
        ]);
    }
    return null;
}

function groupProblem(request: Request, groupId: string, groups: NamedRecord[]) {
    if (groups.some(({ id }) => id === groupId)) return null;
    const detail = { en: 'The group no longer exists', es: 'El grupo ya no existe' };
    return problemResponse(request, 'REFERENCE_NOT_FOUND', detail, [
        { pointer: '#/groupId', detail },
    ]);
}

function recordProblem(request: Request, record: NamedRecord | undefined) {
    if (!record) {
        const { pathname } = new URL(request.url);
        return problemResponse(request, 'NOT_FOUND', {
            en: `Nothing exists at ${pathname}`,
            es: `No existe nada en ${pathname}`,
        });
    }
    if (record.isSystem) {
        return problemResponse(request, 'BUILT_IN_RECORD', {
            en: `${record.name} can't be edited or deleted`,
            es: `${record.name} no se puede editar ni eliminar`,
        });
    }
    return null;
}

function serverError(request: Request) {
    return problemResponse(request, 'INTERNAL_ERROR', {
        en: 'The server could not handle the request. Try again later.',
        es: 'El servidor no pudo procesar la solicitud. Inténtalo más tarde.',
    });
}

/** The order the API lists records in: as they were created, with the built-in ones last. */
function builtInLast<T extends NamedRecord>(records: T[]): T[] {
    return records.toSorted((a, b) => Number(a.isSystem) - Number(b.isSystem));
}

function applyChanges<T extends NamedRecord>(record: T, changes: Partial<T>): T {
    const updated = Object.assign(record, changes);
    updated.name = updated.name.trim();
    updated.updatedAt = new Date().toISOString();
    updated.version += 1;
    return updated;
}

export function createHandlers(scenario: string | null) {
    const groups = structuredClone(scenario === 'empty' ? builtInGroups : sampleGroups);
    const categories = structuredClone(scenario === 'empty' ? builtInCategories : sampleCategories);

    return [
        http.all(`${api}/*`, async ({ request }) => {
            await delay(scenario === 'loading' ? 'infinite' : 300);
            const isWrite = request.method !== 'GET';
            if (scenario === 'error' || (scenario === 'save-error' && isWrite)) {
                return serverError(request);
            }
            if (scenario === 'impact-error' && request.url.endsWith('/deletion-impact')) {
                return serverError(request);
            }
            return undefined;
        }),

        http.get(`${api}/health`, () =>
            HttpResponse.json<Schemas['Health']>({
                status: 'up',
                name: 'presupollo-mocks',
                appVersion: '0.0.0',
                buildVersion: 'mocks',
            }),
        ),

        http.get(`${api}/category-groups`, () =>
            HttpResponse.json<Schemas['CategoryGroupList']>({ items: builtInLast(groups) }),
        ),

        http.post<never, Schemas['CreateCategoryGroup']>(
            `${api}/category-groups`,
            async ({ request }) => {
                const body = await request.clone().json();
                const problem = nameProblem(request, 'group', body.name, groups);
                if (problem) return problem;

                const created: Schemas['CategoryGroup'] = {
                    ...newRecord(body.id ?? crypto.randomUUID(), new Date().toISOString()),
                    name: body.name.trim(),
                    color: body.color ?? suggestedColor(groups),
                };
                groups.push(created);
                return HttpResponse.json(created, { status: 201 });
            },
        ),

        http.patch<{ id: string }, Schemas['UpdateCategoryGroup']>(
            `${api}/category-groups/:id`,
            async ({ request, params }) => {
                const changes = await request.clone().json();
                const group = groups.find(({ id }) => id === params.id);
                const others = groups.filter(({ id }) => id !== params.id);
                const problem =
                    recordProblem(request, group) ??
                    (changes.name === undefined
                        ? null
                        : nameProblem(request, 'group', changes.name, others));
                if (problem) return problem;

                return HttpResponse.json(applyChanges(group!, changes));
            },
        ),

        http.get<{ id: string }>(
            `${api}/category-groups/:id/deletion-impact`,
            ({ request, params }) => {
                const group = groups.find(({ id }) => id === params.id);
                return (
                    recordProblem(request, group) ??
                    HttpResponse.json<Schemas['GroupDeletionImpact']>({
                        categoryCount: categories.filter(({ groupId }) => groupId === params.id)
                            .length,
                    })
                );
            },
        ),

        http.delete<{ id: string }>(`${api}/category-groups/:id`, ({ request, params }) => {
            const group = groups.find(({ id }) => id === params.id);
            const problem = recordProblem(request, group);
            if (problem) return problem;

            const ungrouped = builtInGroups[0]!.id;
            for (const category of categories.filter(({ groupId }) => groupId === params.id)) {
                applyChanges(category, { groupId: ungrouped });
            }
            groups.splice(groups.indexOf(group!), 1);
            return new HttpResponse(null, { status: 204 });
        }),

        http.get(`${api}/categories`, () =>
            HttpResponse.json<Schemas['CategoryList']>({ items: builtInLast(categories) }),
        ),

        http.post<never, Schemas['CreateCategory']>(`${api}/categories`, async ({ request }) => {
            const body = await request.clone().json();
            const problem =
                nameProblem(request, 'category', body.name, categories) ??
                groupProblem(request, body.groupId, groups);
            if (problem) return problem;

            const created: Schemas['Category'] = {
                ...newRecord(body.id ?? crypto.randomUUID(), new Date().toISOString()),
                groupId: body.groupId,
                name: body.name.trim(),
                icon: body.icon ?? 'tag',
            };
            categories.push(created);
            return HttpResponse.json(created, { status: 201 });
        }),

        http.patch<{ id: string }, Schemas['UpdateCategory']>(
            `${api}/categories/:id`,
            async ({ request, params }) => {
                const changes = await request.clone().json();
                const category = categories.find(({ id }) => id === params.id);
                const others = categories.filter(({ id }) => id !== params.id);
                const problem =
                    recordProblem(request, category) ??
                    (changes.name === undefined
                        ? null
                        : nameProblem(request, 'category', changes.name, others)) ??
                    (changes.groupId === undefined
                        ? null
                        : groupProblem(request, changes.groupId, groups));
                if (problem) return problem;

                return HttpResponse.json(applyChanges(category!, changes));
            },
        ),

        http.get<{ id: string }>(`${api}/categories/:id/deletion-impact`, ({ request, params }) => {
            const category = categories.find(({ id }) => id === params.id);
            return (
                recordProblem(request, category) ??
                HttpResponse.json<Schemas['CategoryDeletionImpact']>({
                    transactionCount: expenseCounts.get(params.id) ?? 0,
                })
            );
        }),

        http.delete<{ id: string }>(`${api}/categories/:id`, ({ request, params }) => {
            const category = categories.find(({ id }) => id === params.id);
            const problem = recordProblem(request, category);
            if (problem) return problem;

            categories.splice(categories.indexOf(category!), 1);
            return new HttpResponse(null, { status: 204 });
        }),
    ];
}
