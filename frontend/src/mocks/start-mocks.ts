import { network } from 'virtual:msw';

import { createHandlers } from './handlers.ts';

export async function startMocks(): Promise<void> {
    const scenario = new URLSearchParams(window.location.search).get('mock');
    network.configure({ handlers: createHandlers(scenario) });
    await network.enable();
}
