import type { components } from '#api/schema.d.ts';
import { HttpResponse } from 'msw';

type Problem = components['schemas']['Problem'];
type FieldError = components['schemas']['ProblemFieldError'];

interface Text {
    en: string;
    es: string;
}

const problems = {
    INTERNAL_ERROR: {
        status: 500,
        title: { en: 'Something went wrong on the server', es: 'Algo salió mal en el servidor' },
    },
    NOT_FOUND: {
        status: 404,
        title: { en: 'The resource was not found', es: 'No se encontró el recurso' },
    },
    VALIDATION_ERROR: {
        status: 400,
        title: { en: 'The request is not valid', es: 'La solicitud no es válida' },
    },
    NAME_ALREADY_EXISTS: {
        status: 409,
        title: { en: 'The name is already in use', es: 'El nombre ya está en uso' },
    },
    BUILT_IN_RECORD: {
        status: 409,
        title: {
            en: "Built-in records can't be changed",
            es: 'Los registros predefinidos no se pueden cambiar',
        },
    },
    ID_ALREADY_EXISTS: {
        status: 409,
        title: {
            en: 'A resource with this ID already exists',
            es: 'Ya existe un recurso con este ID',
        },
    },
    REFERENCE_NOT_FOUND: {
        status: 422,
        title: {
            en: 'A selected item no longer exists',
            es: 'Un elemento seleccionado ya no existe',
        },
    },
} satisfies Record<string, { status: number; title: Text }>;

export function problemResponse(
    request: Request,
    id: keyof typeof problems,
    detail: Text,
    errors?: { pointer: string; detail: Text }[],
) {
    const language = request.headers.get('Accept-Language') === 'es' ? 'es' : 'en';
    const { status, title } = problems[id];
    const body: Problem = {
        type: `https://github.com/GabrielCornejoB/presupollo/blob/trunk/docs/api/errors.md#${id}`,
        title: title[language],
        status,
        detail: detail[language],
        instance: new URL(request.url).pathname,
    };
    if (errors) {
        body.errors = errors.map((error): FieldError => ({
            pointer: error.pointer,
            detail: error.detail[language],
        }));
    }
    return HttpResponse.json(body, {
        status,
        headers: { 'Content-Type': 'application/problem+json', 'Content-Language': language },
    });
}

export function serverError(request: Request) {
    return problemResponse(request, 'INTERNAL_ERROR', {
        en: 'The server could not handle the request. Try again later.',
        es: 'El servidor no pudo procesar la solicitud. Inténtalo más tarde.',
    });
}
