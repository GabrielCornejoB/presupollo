import type { Category } from '#domain/models/category.model.ts';

import type { CategoryEntity } from '../entities/category.entity.ts';

export class CategoryDrizzleMapper {
    toDomain(entity: CategoryEntity): Category {
        return {
            id: entity.id,
            groupId: entity.groupId,
            name: entity.name,
            icon: entity.icon,
            isSystem: entity.isSystem,
            createdAt: entity.createdAt,
            updatedAt: entity.updatedAt,
            version: entity.version,
        };
    }
}
