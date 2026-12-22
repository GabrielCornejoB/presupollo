import { i18n } from '#i18n/i18n.ts';
import type { Middleware } from 'openapi-fetch';

export const languageMiddleware: Middleware = {
    onRequest({ request }) {
        request.headers.set('Accept-Language', i18n.language);
        return request;
    },
};
