import type { CategoryGroup, SelectableColor } from '../models/category-group.model.ts';

export interface NewCategoryGroup {
    id?: string;
    name: string;
    nameKey: string;
    color: SelectableColor;
}

export type CategoryGroupChanges = Partial<Omit<NewCategoryGroup, 'id'>>;

export interface CategoryGroupRepository {
    findAll(): Promise<CategoryGroup[]>;
    findById(id: string): Promise<CategoryGroup | null>;
    /** Also true for the id of a deleted group. */
    isIdTaken(id: string): Promise<boolean>;
    findByNameKey(nameKey: string): Promise<CategoryGroup | null>;
    create(data: NewCategoryGroup): Promise<CategoryGroup>;
    update(id: string, changes: CategoryGroupChanges): Promise<CategoryGroup | null>;
}
