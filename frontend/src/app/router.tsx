import { createRootRoute, createRoute, createRouter, Outlet } from '@tanstack/react-router';

import { HomeScreen } from '@/features/home/home-screen.tsx';

const rootRoute = createRootRoute({ component: Outlet });

const homeRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/',
    component: HomeScreen,
});

export const router = createRouter({ routeTree: rootRoute.addChildren([homeRoute]) });

declare module '@tanstack/react-router' {
    interface Register {
        router: typeof router;
    }
}
