import { IdAlreadyExistsError } from '../errors/already-exists.error.ts';
import { BuiltInRecordError } from '../errors/built-in-record.error.ts';
import { NotFoundError, ReferenceNotFoundError } from '../errors/not-found.error.ts';
import { DEFAULT_ICON, type Category, type SelectableIcon } from '../models/category.model.ts';
import type { CategoryGroupRepository } from '../ports/category-group.repository.ts';
import type { CategoryRepository } from '../ports/category.repository.ts';
import type { NameKeyService } from '../services/name-key.service.ts';

export interface CreateCategoryData {
    id?: string;
    groupId: string;
    name: string;
    icon?: SelectableIcon;
}

export type UpdateCategoryData = Partial<Omit<CreateCategoryData, 'id'>>;

export class CategoryUseCase {
    private readonly categories: CategoryRepository;
    private readonly groups: CategoryGroupRepository;
    private readonly nameKeys: NameKeyService;

    constructor(
        categories: CategoryRepository,
        groups: CategoryGroupRepository,
        nameKeys: NameKeyService,
    ) {
        this.categories = categories;
        this.groups = groups;
        this.nameKeys = nameKeys;
    }

    list(): Promise<Category[]> {
        return this.categories.findAll();
    }

    async create({
        id,
        groupId,
        name,
        icon = DEFAULT_ICON,
    }: CreateCategoryData): Promise<Category> {
        if (id && (await this.categories.isIdTaken(id))) throw new IdAlreadyExistsError(id);
        const names = await this.nameKeys.toFreeName('category', name, (nameKey) =>
            this.categories.findByNameKey(nameKey),
        );
        await this.checkGroupExists(groupId);
        return this.categories.create({ id, groupId, ...names, icon });
    }

    async update(id: string, { groupId, name, icon }: UpdateCategoryData): Promise<Category> {
        const category = await this.categories.findById(id);
        if (!category) throw new NotFoundError({ resource: 'category' });
        if (category.isSystem) throw new BuiltInRecordError('category');

        const names =
            name === undefined
                ? {}
                : await this.nameKeys.toFreeName(
                      'category',
                      name,
                      (nameKey) => this.categories.findByNameKey(nameKey),
                      id,
                  );
        if (groupId !== undefined) await this.checkGroupExists(groupId);
        const updated = await this.categories.update(id, {
            groupId,
            ...names,
            icon,
        });
        if (!updated) throw new NotFoundError({ resource: 'category' });
        return updated;
    }

    private async checkGroupExists(groupId: string): Promise<void> {
        const group = await this.groups.findById(groupId);
        if (!group)
            throw new ReferenceNotFoundError({ resource: 'category_group', field: 'groupId' });
    }
}
