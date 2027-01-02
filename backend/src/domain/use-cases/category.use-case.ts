import { IdAlreadyExistsError } from '../errors/already-exists.error.ts';
import { BuiltInRecordError } from '../errors/built-in-record.error.ts';
import { NotFoundError, ReferenceNotFoundError } from '../errors/not-found.error.ts';
import {
    DEFAULT_ICON,
    UNCATEGORIZED_ID,
    type Category,
    type SelectableIcon,
} from '../models/category.model.ts';
import type { CategoryGroupRepository } from '../ports/category-group.repository.ts';
import type { CategoryRepository } from '../ports/category.repository.ts';
import type { TransactionRepository } from '../ports/transaction.repository.ts';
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
    private readonly transactions: TransactionRepository;
    private readonly nameKeys: NameKeyService;

    constructor(
        categories: CategoryRepository,
        groups: CategoryGroupRepository,
        transactions: TransactionRepository,
        nameKeys: NameKeyService,
    ) {
        this.categories = categories;
        this.groups = groups;
        this.transactions = transactions;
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
        await this.checkEditable(id);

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

    /** How many transactions deleting it would move. */
    async getDeletionImpact(id: string): Promise<number> {
        await this.checkEditable(id);
        return this.transactions.countByCategory(id);
    }

    async delete(id: string): Promise<void> {
        await this.checkEditable(id);
        const deleted = await this.categories.deleteMovingTransactions(id, UNCATEGORIZED_ID);
        if (!deleted) throw new NotFoundError({ resource: 'category' });
    }

    private async checkEditable(id: string): Promise<void> {
        const category = await this.categories.findById(id);
        if (!category) throw new NotFoundError({ resource: 'category' });
        if (category.isSystem) throw new BuiltInRecordError('category');
    }

    private async checkGroupExists(groupId: string): Promise<void> {
        const group = await this.groups.findById(groupId);
        if (!group)
            throw new ReferenceNotFoundError({ resource: 'category_group', field: 'groupId' });
    }
}
