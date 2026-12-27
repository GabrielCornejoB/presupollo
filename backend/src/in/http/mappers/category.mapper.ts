import type { Category } from '#domain/models/category.model.ts';

import type { components } from '../api/schema.d.ts';

type CategoryResponse = components['schemas']['Category'];

export class CategoryHttpMapper {
    toResponse(category: Category): CategoryResponse {
        return {
            id: category.id,
            groupId: category.groupId,
            name: category.name,
            icon: category.icon,
            isSystem: category.isSystem,
            createdAt: category.createdAt,
            updatedAt: category.updatedAt,
            version: category.version,
        };
    }
}
