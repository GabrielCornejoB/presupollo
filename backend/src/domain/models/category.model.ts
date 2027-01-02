export type SelectableIcon =
    | 'tag'
    | 'shopping_cart'
    | 'shopping_basket'
    | 'shopping_bag'
    | 'utensils'
    | 'coffee'
    | 'pizza'
    | 'beer'
    | 'wine'
    | 'cake'
    | 'house'
    | 'bed'
    | 'sofa'
    | 'lamp'
    | 'wrench'
    | 'zap'
    | 'droplet'
    | 'wifi'
    | 'smartphone'
    | 'tv'
    | 'car'
    | 'bus'
    | 'bike'
    | 'fuel'
    | 'plane'
    | 'train_front'
    | 'luggage'
    | 'shirt'
    | 'footprints'
    | 'scissors'
    | 'pill'
    | 'stethoscope'
    | 'dumbbell'
    | 'film'
    | 'gamepad_2'
    | 'music'
    | 'ticket'
    | 'book_open'
    | 'graduation_cap'
    | 'gift'
    | 'paw_print'
    | 'baby'
    | 'briefcase'
    | 'landmark'
    | 'receipt';

export type CategoryIcon = SelectableIcon | 'circle_question_mark';

export const DEFAULT_ICON: SelectableIcon = 'tag';

export const UNCATEGORIZED_ID = '01a2b47e-6b3a-74f2-9980-72753424cb2d';

export interface Category {
    id: string;
    groupId: string;
    name: string;
    icon: CategoryIcon;
    isSystem: boolean;
    createdAt: string;
    updatedAt: string;
    version: number;
}
