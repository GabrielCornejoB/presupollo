import type { components } from '#api/schema.d.ts';

export type SelectableColor = components['schemas']['SelectableColor'];
export type GroupColor = components['schemas']['GroupColor'];

// CAT-6: in the order the contract lists them, which is the order they are suggested in
export const selectableColors = [
    'red',
    'orange',
    'amber',
    'lime',
    'emerald',
    'cyan',
    'blue',
    'violet',
    'fuchsia',
    'pink',
] as const satisfies SelectableColor[];

export const colorClasses: Record<GroupColor, string> = {
    red: 'bg-red-200',
    orange: 'bg-orange-200',
    amber: 'bg-amber-200',
    lime: 'bg-lime-200',
    emerald: 'bg-emerald-200',
    cyan: 'bg-cyan-200',
    blue: 'bg-blue-200',
    violet: 'bg-violet-200',
    fuchsia: 'bg-fuchsia-200',
    pink: 'bg-pink-200',
    gray: 'bg-neutral-200',
};
