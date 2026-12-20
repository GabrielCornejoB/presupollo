import { readEnv } from '#config/env.ts';
import createClient from 'openapi-fetch';

import type { paths } from './schema.d.ts';

export const apiClient = createClient<paths>({ baseUrl: readEnv(import.meta.env).apiBaseUrl });
