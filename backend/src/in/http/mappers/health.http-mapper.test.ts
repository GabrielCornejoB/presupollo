import { beforeEach, describe, expect, it } from 'vitest';

import { HealthHttpMapper } from './health.http-mapper.ts';

describe('HealthHttpMapper', () => {
    let mapper: HealthHttpMapper;

    beforeEach(() => {
        mapper = new HealthHttpMapper();
    });

    describe('toResponse', () => {
        describe('GIVEN the app health', () => {
            describe('WHEN mapping it to a response', () => {
                it('THEN reports the status as up with the name and both versions', () => {
                    const health = { name: 'Presupollo', appVersion: '0.0.0', buildVersion: 'dev' };

                    const response = mapper.toResponse(health);

                    expect(response).toEqual({
                        status: 'up',
                        name: 'Presupollo',
                        appVersion: '0.0.0',
                        buildVersion: 'dev',
                    });
                });
            });
        });
    });
});
