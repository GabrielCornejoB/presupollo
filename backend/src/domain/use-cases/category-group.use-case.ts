import { IdAlreadyExistsError } from '../errors/already-exists.error.ts';
import { BuiltInRecordError } from '../errors/built-in-record.error.ts';
import { NotFoundError } from '../errors/not-found.error.ts';
import {
    SELECTABLE_COLORS,
    UNGROUPED_ID,
    type CategoryGroup,
    type SelectableColor,
} from '../models/category-group.model.ts';
import type { CategoryGroupRepository } from '../ports/category-group.repository.ts';
import type { CategoryRepository } from '../ports/category.repository.ts';
import type { NameKeyService } from '../services/name-key.service.ts';

export interface CreateCategoryGroupData {
    id?: string;
    name: string;
    color?: SelectableColor;
}

export type UpdateCategoryGroupData = Partial<Omit<CreateCategoryGroupData, 'id'>>;

export class CategoryGroupUseCase {
    private readonly groups: CategoryGroupRepository;
    private readonly categories: CategoryRepository;
    private readonly nameKeys: NameKeyService;

    constructor(
        groups: CategoryGroupRepository,
        categories: CategoryRepository,
        nameKeys: NameKeyService,
    ) {
        this.groups = groups;
        this.categories = categories;
        this.nameKeys = nameKeys;
    }

    list(): Promise<CategoryGroup[]> {
        return this.groups.findAll();
    }

    async create({ id, name, color }: CreateCategoryGroupData): Promise<CategoryGroup> {
        if (id && (await this.groups.isIdTaken(id))) throw new IdAlreadyExistsError(id);
        const names = await this.nameKeys.toFreeName('category_group', name, (nameKey) =>
            this.groups.findByNameKey(nameKey),
        );
        return this.groups.create({
            id,
            ...names,
            color: color ?? (await this.firstUnusedColor()),
        });
    }

    async update(id: string, { name, color }: UpdateCategoryGroupData): Promise<CategoryGroup> {
        await this.checkEditable(id);

        const names =
            name === undefined
                ? {}
                : await this.nameKeys.toFreeName(
                      'category_group',
                      name,
                      (nameKey) => this.groups.findByNameKey(nameKey),
                      id,
                  );
        const updated = await this.groups.update(id, { ...names, color });
        if (!updated) throw new NotFoundError({ resource: 'category_group' });
        return updated;
    }

    /** How many categories deleting it would move. */
    async getDeletionImpact(id: string): Promise<number> {
        await this.checkEditable(id);
        return this.categories.countByGroup(id);
    }

    async delete(id: string): Promise<void> {
        await this.checkEditable(id);
        const deleted = await this.groups.deleteMovingCategories(id, UNGROUPED_ID);
        if (!deleted) throw new NotFoundError({ resource: 'category_group' });
    }

    private async checkEditable(id: string): Promise<void> {
        const group = await this.groups.findById(id);
        if (!group) throw new NotFoundError({ resource: 'category_group' });
        if (group.isSystem) throw new BuiltInRecordError('category_group');
    }

    private async firstUnusedColor(): Promise<SelectableColor> {
        const groups = await this.groups.findAll();
        const used = new Set(groups.map((group) => group.color));
        return SELECTABLE_COLORS.find((color) => !used.has(color)) ?? SELECTABLE_COLORS[0];
    }
}
