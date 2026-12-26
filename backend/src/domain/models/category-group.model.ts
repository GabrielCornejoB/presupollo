/** CAT-6: colors a group can be given, in the order they are assigned by default. */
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

export interface CategoryGroup {
    id: string;
    name: string;
    color: GroupColor;
    isSystem: boolean;
    createdAt: string;
    updatedAt: string;
    version: number;
}
