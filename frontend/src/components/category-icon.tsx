import { iconComponents } from '#lib/category-icons.ts';
import type { CategoryIconName } from '#lib/category-icons.ts';
import { colorClasses } from '#lib/group-colors.ts';
import type { GroupColor } from '#lib/group-colors.ts';
import { cn } from '#lib/utils.ts';

interface CategoryIconProps {
    icon: CategoryIconName;
    color: GroupColor;
    size?: keyof typeof sizes;
}

const sizes = {
    sm: { box: 'size-7 rounded-lg', icon: 'size-4' },
    default: { box: 'size-9 rounded-[11px]', icon: 'size-4.5' },
    lg: { box: 'size-12 rounded-[14px]', icon: 'size-6' },
};

export function CategoryIcon({ icon, color, size = 'default' }: CategoryIconProps) {
    const Icon = iconComponents[icon];

    return (
        <span
            className={cn(
                'flex shrink-0 items-center justify-center text-neutral-800',
                sizes[size].box,
                colorClasses[color],
            )}
        >
            <Icon className={sizes[size].icon} aria-hidden />
        </span>
    );
}
