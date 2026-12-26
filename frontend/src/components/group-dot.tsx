import { colorClasses } from '#lib/group-colors.ts';
import type { GroupColor } from '#lib/group-colors.ts';
import { cn } from '#lib/utils.ts';

export function GroupDot({ color }: { color: GroupColor }) {
    return (
        <span
            className={cn(
                'size-3 shrink-0 rounded-full border border-black/20',
                colorClasses[color],
            )}
        />
    );
}
