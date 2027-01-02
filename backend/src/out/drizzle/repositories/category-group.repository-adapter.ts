import type { CategoryGroup } from '#domain/models/category-group.model.ts';
import type {
    CategoryGroupChanges,
    CategoryGroupRepository,
    NewCategoryGroup,
} from '#domain/ports/category-group.repository.ts';

import type { CategoryGroupDrizzleDao } from '../daos/category-group.drizzle-dao.ts';
import type { CategoryDrizzleDao } from '../daos/category.drizzle-dao.ts';
import type { Database } from '../database/database.ts';
import type { CategoryGroupDrizzleMapper } from '../mappers/category-group.mapper.ts';

export class CategoryGroupRepositoryAdapter implements CategoryGroupRepository {
    private readonly db: Database;
    private readonly dao: CategoryGroupDrizzleDao;
    private readonly categoryDao: CategoryDrizzleDao;
    private readonly mapper: CategoryGroupDrizzleMapper;

    constructor(
        db: Database,
        dao: CategoryGroupDrizzleDao,
        categoryDao: CategoryDrizzleDao,
        mapper: CategoryGroupDrizzleMapper,
    ) {
        this.db = db;
        this.dao = dao;
        this.categoryDao = categoryDao;
        this.mapper = mapper;
    }

    findAll(): Promise<CategoryGroup[]> {
        return Promise.try(() =>
            this.dao.findAll(this.db).map((entity) => this.mapper.toDomain(entity)),
        );
    }

    findById(id: string): Promise<CategoryGroup | null> {
        return Promise.try(() => {
            const entity = this.dao.findById(this.db, id);
            return entity ? this.mapper.toDomain(entity) : null;
        });
    }

    isIdTaken(id: string): Promise<boolean> {
        return Promise.try(() => this.dao.existsByIdIncludingDeleted(this.db, id));
    }

    findByNameKey(nameKey: string): Promise<CategoryGroup | null> {
        return Promise.try(() => {
            const entity = this.dao.findByNameKey(this.db, nameKey);
            return entity ? this.mapper.toDomain(entity) : null;
        });
    }

    create(data: NewCategoryGroup): Promise<CategoryGroup> {
        return Promise.try(() => this.mapper.toDomain(this.dao.insert(this.db, data)));
    }

    update(id: string, changes: CategoryGroupChanges): Promise<CategoryGroup | null> {
        return Promise.try(() => {
            const entity = this.dao.update(this.db, id, changes);
            return entity ? this.mapper.toDomain(entity) : null;
        });
    }

    deleteMovingCategories(id: string, targetGroupId: string): Promise<boolean> {
        return Promise.try(() =>
            this.db.transaction((tx) => {
                this.categoryDao.moveToGroup(tx, id, targetGroupId);
                return this.dao.softDelete(tx, id);
            }),
        );
    }
}
