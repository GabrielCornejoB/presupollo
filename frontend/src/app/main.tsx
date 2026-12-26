import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from '@tanstack/react-router';
import { i18n, initI18n } from '#i18n/i18n.ts';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { router } from './router.tsx';

import '../index.css';

initI18n();

if (import.meta.env.MODE === 'mocks') {
    const { startMocks } = await import('#mocks/start-mocks.ts');
    await startMocks();
}

const queryClient = new QueryClient();

// Server texts, such as error titles, come in the language of the request
i18n.on('languageChanged', () => void queryClient.invalidateQueries());

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <QueryClientProvider client={queryClient}>
            <RouterProvider router={router} />
        </QueryClientProvider>
    </StrictMode>,
);
