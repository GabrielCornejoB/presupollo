import { iconComponents } from '#lib/category-icons.ts';
import type { CategoryIconName } from '#lib/category-icons.ts';
import { colorClasses } from '#lib/group-colors.ts';
import type { GroupColor } from '#lib/group-colors.ts';
import { cn } from '#lib/utils.ts';

interface CategoryIconProps {
    icon: CategoryIconName;
    color: GroupColor;
    size?: 'default' | 'lg';
}

// CAT-7: a category's icon always shows on its group's color
export function CategoryIcon({ icon, color, size = 'default' }: CategoryIconProps) {
    const Icon = iconComponents[icon];

    return (
        <span
            className={cn(
                'flex shrink-0 items-center justify-center text-neutral-800',
                size === 'lg' ? 'size-12 rounded-[14px]' : 'size-9 rounded-[11px]',
                colorClasses[color],
            )}
        >
            <Icon className={size === 'lg' ? 'size-6' : 'size-4.5'} aria-hidden />
        </span>
    );
}
