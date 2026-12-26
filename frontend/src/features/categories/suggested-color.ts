import { selectableColors } from '#lib/group-colors.ts';
import type { GroupColor, SelectableColor } from '#lib/group-colors.ts';

// CAT-6: a new group starts with a color no other group uses, if there is one
export function suggestedColor(groups: { color: GroupColor }[]): SelectableColor {
    const used = new Set(groups.map(({ color }) => color));
    return selectableColors.find((color) => !used.has(color)) ?? selectableColors[0];
}
