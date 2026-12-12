export interface Env {
    apiBaseUrl: string;
}

export function readEnv(source: Record<string, string | undefined>): Env {
    const url = source.VITE_API_BASE_URL?.replace(/\/+$/, '') ?? '';
    return { apiBaseUrl: url === '' ? '/api/v1' : url };
}
