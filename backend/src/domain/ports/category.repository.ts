import type { Category, SelectableIcon } from '../models/category.model.ts';

export interface NewCategory {
    id?: string;
    groupId: string;
    name: string;
    nameKey: string;
    icon: SelectableIcon;
}

export type CategoryChanges = Partial<Omit<NewCategory, 'id'>>;

export interface CategoryRepository {
    findAll(): Promise<Category[]>;
    findById(id: string): Promise<Category | null>;
    /** Also true for the id of a deleted category. */
    isIdTaken(id: string): Promise<boolean>;
    findByNameKey(nameKey: string): Promise<Category | null>;
    countByGroup(groupId: string): Promise<number>;
    create(data: NewCategory): Promise<Category>;
    update(id: string, changes: CategoryChanges): Promise<Category | null>;
    /** All or nothing. False when no live category has that id. */
    deleteMovingTransactions(id: string, targetCategoryId: string): Promise<boolean>;
}
