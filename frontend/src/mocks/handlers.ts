import type { components } from '#api/schema.d.ts';
import { suggestedColor } from '#lib/suggested-color.ts';
import { delay, http, HttpResponse } from 'msw';

import { problemResponse } from './problems.ts';
import {
    builtInCategories,
    builtInGroups,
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

type Kind = 'category' | 'group';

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

const missing = {
    category: {
        en: "The category doesn't exist or was deleted",
        es: 'La categoría no existe o se eliminó',
    },
    group: {
        en: "The group doesn't exist or was deleted",
        es: 'El grupo no existe o se eliminó',
    },
};

const builtIn = {
    category: {
        en: "This category is built in, so it can't be edited or deleted",
        es: 'Esta categoría es predefinida, así que no se puede editar ni eliminar',
    },
    group: {
        en: "This group is built in, so it can't be edited or deleted",
        es: 'Este grupo es predefinido, así que no se puede editar ni eliminar',
    },
};

/** In the order the contract checks them, counting characters and not UTF-16 units. */
function invalidNameText(name: string) {
    if (name === '') {
        return { en: 'must have at least 1 character', es: 'debe tener al menos 1 carácter' };
    }
    if (Array.from(name).length > 50) {
        return {
            en: 'must have at most 50 characters',
            es: 'debe tener como máximo 50 caracteres',
        };
    }
    if (name.trim() === '') return { en: 'must not be blank', es: 'no puede estar en blanco' };
    return null;
}

/** Same comparison as the backend (docs/decisions/023-unique-names.md). */
function nameKey(name: string): string {
    return name.trim().replaceAll(/\s+/g, ' ').normalize('NFC').toLowerCase();
}

/** The backend checks this against the contract, before it looks at any record. */
function invalidNameProblem(request: Request, name: string | undefined) {
    if (name === undefined) return null;
    const invalid = invalidNameText(name);
    if (invalid) {
        const detail = { en: '1 field is not valid', es: '1 campo no es válido' };
        return problemResponse(request, 'VALIDATION_ERROR', detail, [
            { pointer: '#/name', detail: invalid },
        ]);
    }
    return null;
}

function takenNameProblem(
    request: Request,
    kind: Kind,
    name: string | undefined,
    others: NamedRecord[],
) {
    if (name === undefined) return null;
    if (others.some((other) => nameKey(other.name) === nameKey(name))) {
        const detail = nameTaken[kind];
        return problemResponse(request, 'NAME_ALREADY_EXISTS', detail, [
            { pointer: '#/name', detail },
        ]);
    }
    return null;
}

function idProblem(request: Request, id: string | undefined, records: NamedRecord[]) {
    if (!records.some((record) => record.id === id)) return null;
    return problemResponse(request, 'ID_ALREADY_EXISTS', {
        en: `The ID ${id} is already in use`,
        es: `El ID ${id} ya está en uso`,
    });
}

function groupProblem(request: Request, groupId: string, groups: NamedRecord[]) {
    if (groups.some(({ id }) => id === groupId)) return null;
    const detail = missing.group;
    return problemResponse(request, 'REFERENCE_NOT_FOUND', detail, [
        { pointer: '#/groupId', detail },
    ]);
}

function recordProblem(request: Request, kind: Kind, record: NamedRecord | undefined) {
    if (!record) return problemResponse(request, 'NOT_FOUND', missing[kind]);
    if (record.isSystem) return problemResponse(request, 'BUILT_IN_RECORD', builtIn[kind]);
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
                const problem =
                    invalidNameProblem(request, body.name) ??
                    idProblem(request, body.id, groups) ??
                    takenNameProblem(request, 'group', body.name, groups);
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
                    invalidNameProblem(request, changes.name) ??
                    recordProblem(request, 'group', group) ??
                    takenNameProblem(request, 'group', changes.name, others);
                if (problem) return problem;

                return HttpResponse.json(applyChanges(group!, changes));
            },
        ),

        http.get(`${api}/categories`, () =>
            HttpResponse.json<Schemas['CategoryList']>({ items: builtInLast(categories) }),
        ),

        http.post<never, Schemas['CreateCategory']>(`${api}/categories`, async ({ request }) => {
            const body = await request.clone().json();
            const problem =
                invalidNameProblem(request, body.name) ??
                idProblem(request, body.id, categories) ??
                takenNameProblem(request, 'category', body.name, categories) ??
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
                    invalidNameProblem(request, changes.name) ??
                    recordProblem(request, 'category', category) ??
                    takenNameProblem(request, 'category', changes.name, others) ??
                    (changes.groupId === undefined
                        ? null
                        : groupProblem(request, changes.groupId, groups));
                if (problem) return problem;

                return HttpResponse.json(applyChanges(category!, changes));
            },
        ),
    ];
}
