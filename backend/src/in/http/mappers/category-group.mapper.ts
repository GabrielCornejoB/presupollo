import type { CategoryGroup } from '#domain/models/category-group.model.ts';

import type { components } from '../api/schema.d.ts';

type CategoryGroupResponse = components['schemas']['CategoryGroup'];

export class CategoryGroupHttpMapper {
    toResponse(group: CategoryGroup): CategoryGroupResponse {
        return {
            id: group.id,
            name: group.name,
            color: group.color,
            isSystem: group.isSystem,
            createdAt: group.createdAt,
            updatedAt: group.updatedAt,
            version: group.version,
        };
    }
}
