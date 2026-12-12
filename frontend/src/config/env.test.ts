import { describe, expect, it } from 'vitest';

import { readEnv } from './env.ts';

describe('readEnv', () => {
    it('defaults the API base URL to the same origin', () => {
        expect(readEnv({})).toEqual({ apiBaseUrl: '/api/v1' });
    });

    it('treats an empty VITE_API_BASE_URL as unset', () => {
        expect(readEnv({ VITE_API_BASE_URL: '' })).toEqual({ apiBaseUrl: '/api/v1' });
    });

    it('reads VITE_API_BASE_URL without its trailing slash', () => {
        expect(readEnv({ VITE_API_BASE_URL: 'https://api.example.com/api/v1/' })).toEqual({
            apiBaseUrl: 'https://api.example.com/api/v1',
        });
    });
});
