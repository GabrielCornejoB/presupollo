import createClient from 'openapi-fetch';

import { languageMiddleware } from './language.middleware.ts';
import type { paths } from './schema.d.ts';

export const apiClient = createClient<paths>({
    baseUrl: import.meta.env.VITE_API_BASE_URL ?? '/api/v1',
});

apiClient.use(languageMiddleware);
