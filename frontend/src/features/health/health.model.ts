import type { components } from '#api/schema.d.ts';

export type Health = components['schemas']['Health'];

export type HealthError =
    { kind: 'problem'; title: string; detail: string } | { kind: 'unreachable' };
