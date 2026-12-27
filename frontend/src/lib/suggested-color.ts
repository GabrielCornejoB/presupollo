import { selectableColors } from './group-colors.ts';
import type { GroupColor, SelectableColor } from './group-colors.ts';

export function suggestedColor(groups: { color: GroupColor }[]): SelectableColor {
    const used = new Set(groups.map(({ color }) => color));
    return selectableColors.find((color) => !used.has(color)) ?? selectableColors[0];
}
