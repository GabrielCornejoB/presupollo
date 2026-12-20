import type { AppHealth } from '#domain/models/app-health.model.ts';

import type { components } from '../api/schema.d.ts';

type HealthResponse = components['schemas']['Health'];

export class HealthHttpMapper {
    toResponse(health: AppHealth): HealthResponse {
        return {
            status: 'up',
            name: health.name,
            appVersion: health.appVersion,
            buildVersion: health.buildVersion,
        };
    }
}
