import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
        include: ['src/**/*.test.ts'],
        restoreMocks: true,
        unstubEnvs: true,
        unstubGlobals: true,
        expect: { requireAssertions: true },
        coverage: {
            include: ['src/**/*.ts'],
            exclude: ['src/**/*.test.ts', 'src/main/**'],
        },
    },
});
