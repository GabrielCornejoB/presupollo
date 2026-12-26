import { BuiltInRecordError } from '../errors/built-in-record.error.ts';
import { IdAlreadyExistsError } from '../errors/id-already-exists.error.ts';
import { NameAlreadyExistsError } from '../errors/name-already-exists.error.ts';
import { NotFoundError } from '../errors/not-found.error.ts';
import {
    SELECTABLE_COLORS,
    type CategoryGroup,
    type SelectableColor,
} from '../models/category-group.model.ts';
import type { CategoryGroupRepository } from '../ports/category-group.repository.ts';
import type { NameKeyService } from '../services/name-key.service.ts';

export interface CreateCategoryGroupData {
    id?: string;
    name: string;
    color?: SelectableColor;
}

export type UpdateCategoryGroupData = Partial<Omit<CreateCategoryGroupData, 'id'>>;

export class CategoryGroupUseCase {
    private readonly groups: CategoryGroupRepository;
    private readonly nameKeys: NameKeyService;

    constructor(groups: CategoryGroupRepository, nameKeys: NameKeyService) {
        this.groups = groups;
        this.nameKeys = nameKeys;
    }

    list(): Promise<CategoryGroup[]> {
        return this.groups.findAll();
    }

    async create({ id, name, color }: CreateCategoryGroupData): Promise<CategoryGroup> {
        if (id && (await this.groups.isIdTaken(id))) throw new IdAlreadyExistsError(id);
        const names = await this.toFreeName(name);
        return this.groups.create({
            id,
            ...names,
            color: color ?? (await this.firstUnusedColor()),
        });
    }

    async update(id: string, { name, color }: UpdateCategoryGroupData): Promise<CategoryGroup> {
        const group = await this.groups.findById(id);
        if (!group) throw new NotFoundError({ resource: 'category_group' });
        if (group.isSystem) throw new BuiltInRecordError('category_group');

        const names = name === undefined ? {} : await this.toFreeName(name, group.name);
        const updated = await this.groups.update(id, { ...names, color });
        if (!updated) throw new NotFoundError({ resource: 'category_group' });
        return updated;
    }

    /** CAT-3: names are unique, but a group can change the case or spacing of its own. */
    private async toFreeName(name: string, currentName?: string) {
        const nameKey = this.nameKeys.toKey(name);
        const isOwnName = currentName !== undefined && this.nameKeys.toKey(currentName) === nameKey;
        if (!isOwnName && (await this.groups.existsByNameKey(nameKey))) {
            throw new NameAlreadyExistsError('category_group');
        }
        return { name: name.trim(), nameKey };
    }

    /** CAT-6: colors can repeat once every one is in use. */
    private async firstUnusedColor(): Promise<SelectableColor> {
        const groups = await this.groups.findAll();
        const used = new Set(groups.map((group) => group.color));
        return SELECTABLE_COLORS.find((color) => !used.has(color)) ?? SELECTABLE_COLORS[0];
    }
}
