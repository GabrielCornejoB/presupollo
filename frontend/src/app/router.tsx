import { createRootRoute, createRoute, createRouter, Outlet } from '@tanstack/react-router';
import { HealthScreen } from '#features/health/health-screen.tsx';
import { HomeScreen } from '#features/home/home-screen.tsx';

const rootRoute = createRootRoute({ component: Outlet });

const homeRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/',
    component: HomeScreen,
});

const healthRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/health',
    component: HealthScreen,
});

export const router = createRouter({ routeTree: rootRoute.addChildren([homeRoute, healthRoute]) });

declare module '@tanstack/react-router' {
    interface Register {
        router: typeof router;
    }
}
