/** In the order they are assigned by default. */
export const SELECTABLE_COLORS = [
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
] as const;

export type SelectableColor = (typeof SELECTABLE_COLORS)[number];

export type GroupColor = SelectableColor | 'gray';

export const UNGROUPED_ID = '01a2b47e-6b38-719b-b38b-1600d249373f';

export interface CategoryGroup {
    id: string;
    name: string;
    color: GroupColor;
    isSystem: boolean;
    createdAt: string;
    updatedAt: string;
    version: number;
}
