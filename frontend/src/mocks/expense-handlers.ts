import type { components } from '#api/schema.d.ts';
import { http, HttpResponse } from 'msw';

import { problemResponse } from './problems.ts';
import { newRecord } from './sample-data.ts';
import { sampleExpenses, samplePaymentMethods } from './sample-expenses.ts';

type Schemas = components['schemas'];
type Transaction = Schemas['Transaction'];

const api = '*/api/v1';
const DEFAULT_PAGE_SIZE = 50;

function newestFirst(a: Transaction, b: Transaction): number {
    return b.date.localeCompare(a.date) || b.id.localeCompare(a.id);
}

function notFound(request: Request) {
    return problemResponse(request, 'NOT_FOUND', {
        en: "The transaction doesn't exist or was deleted",
        es: 'La transacción no existe o se eliminó',
    });
}

function descriptionProblem(request: Request, description: string | null | undefined) {
    if (typeof description !== 'string' || description.length <= 200) return null;
    const detail = { en: '1 field is not valid', es: '1 campo no es válido' };
    return problemResponse(request, 'VALIDATION_ERROR', detail, [
        {
            pointer: '#/description',
            detail: {
                en: 'must have at most 200 characters',
                es: 'debe tener como máximo 200 caracteres',
            },
        },
    ]);
}

function categoryProblem(request: Request, categoryId: string, categories: { id: string }[]) {
    if (categories.some(({ id }) => id === categoryId)) return null;
    const detail = {
        en: "The category doesn't exist or was deleted",
        es: 'La categoría no existe o se eliminó',
    };
    return problemResponse(request, 'REFERENCE_NOT_FOUND', detail, [
        { pointer: '#/categoryId', detail },
    ]);
}

export function createExpenseHandlers(scenario: string | null, categories: { id: string }[]) {
    let expenses = scenario === 'empty' ? [] : sampleExpenses();

    return [
        http.get(`${api}/payment-methods`, () =>
            HttpResponse.json<Schemas['PaymentMethodList']>({ items: samplePaymentMethods }),
        ),

        http.get(`${api}/transactions`, ({ request }) => {
            const query = new URL(request.url).searchParams;
            const page = query.get('page');
            if (page && scenario === 'more-error') {
                return problemResponse(request, 'INTERNAL_ERROR', {
                    en: 'The server could not handle the request. Try again later.',
                    es: 'El servidor no pudo procesar la solicitud. Inténtalo más tarde.',
                });
            }
            const size = Number(query.get('pageSize') ?? DEFAULT_PAGE_SIZE);
            const sorted = expenses.toSorted(newestFirst);
            // The token is the last row sent, so deleting rows doesn't make the next page skip any
            const [date, id]: string[] = page ? JSON.parse(atob(page)) : [];
            const rest =
                date && id
                    ? sorted.filter((expense) => newestFirst({ ...expense, date, id }, expense) < 0)
                    : sorted;
            const items = rest.slice(0, size);
            const last = items.at(-1);
            return HttpResponse.json<Schemas['TransactionPage']>({
                items,
                nextPage:
                    rest.length > size && last ? btoa(JSON.stringify([last.date, last.id])) : null,
            });
        }),

        http.get<{ id: string }>(`${api}/transactions/:id`, ({ request, params }) => {
            const expense = expenses.find(({ id }) => id === params.id);
            return expense ? HttpResponse.json(expense) : notFound(request);
        }),

        http.post<never, Schemas['CreateTransaction']>(
            `${api}/transactions`,
            async ({ request }) => {
                const body = await request.clone().json();
                const problem =
                    descriptionProblem(request, body.description) ??
                    categoryProblem(request, body.categoryId, categories);
                if (problem) return problem;
                if (expenses.some(({ id }) => id === body.id)) {
                    return problemResponse(request, 'ID_ALREADY_EXISTS', {
                        en: `The ID ${body.id} is already in use`,
                        es: `El ID ${body.id} ya está en uso`,
                    });
                }

                const { isSystem: _, ...record } = newRecord(
                    body.id ?? crypto.randomUUID(),
                    new Date().toISOString(),
                );
                const created: Transaction = {
                    ...record,
                    date: body.date,
                    amount: body.amount,
                    categoryId: body.categoryId,
                    paymentMethodId: body.paymentMethodId,
                    description: body.description?.trim() ?? null,
                };
                expenses.push(created);
                return HttpResponse.json(created, { status: 201 });
            },
        ),

        http.patch<{ id: string }, Schemas['UpdateTransaction']>(
            `${api}/transactions/:id`,
            async ({ request, params }) => {
                const changes = await request.clone().json();
                const expense = expenses.find(({ id }) => id === params.id);
                if (!expense) return notFound(request);
                const problem =
                    descriptionProblem(request, changes.description) ??
                    (changes.categoryId === undefined
                        ? null
                        : categoryProblem(request, changes.categoryId, categories));
                if (problem) return problem;

                Object.assign(expense, changes);
                expense.description = expense.description?.trim() ?? null;
                expense.updatedAt = new Date().toISOString();
                expense.version += 1;
                return HttpResponse.json(expense);
            },
        ),

        http.delete<{ id: string }>(`${api}/transactions/:id`, ({ request, params }) => {
            if (!expenses.some(({ id }) => id === params.id)) return notFound(request);
            expenses = expenses.filter(({ id }) => id !== params.id);
            return new HttpResponse(null, { status: 204 });
        }),
    ];
}
