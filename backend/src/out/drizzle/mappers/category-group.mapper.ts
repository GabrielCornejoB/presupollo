import type { CategoryGroup } from '#domain/models/category-group.model.ts';

import type { CategoryGroupEntity } from '../entities/category-group.entity.ts';

export class CategoryGroupDrizzleMapper {
    toDomain(entity: CategoryGroupEntity): CategoryGroup {
        return {
            id: entity.id,
            name: entity.name,
            color: entity.color,
            isSystem: entity.isSystem,
            createdAt: entity.createdAt,
            updatedAt: entity.updatedAt,
            version: entity.version,
        };
    }
}
