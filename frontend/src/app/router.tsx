import {
    createRootRoute,
    createRoute,
    createRouter,
    Outlet,
    redirect,
} from '@tanstack/react-router';
import { CategoriesScreen } from '#features/categories/categories-screen.tsx';
import { ExpenseFormScreen } from '#features/expenses/expense-form-screen.tsx';
import { ExpenseListScreen } from '#features/expenses/expense-list-screen.tsx';
import { HealthScreen } from '#features/health/health-screen.tsx';
import { SettingsScreen } from '#features/settings/settings-screen.tsx';

import { AppLayout } from './app-layout.tsx';

const rootRoute = createRootRoute({ component: Outlet });

const homeRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/',
    beforeLoad: () => redirect({ to: '/expenses', replace: true, throw: true }),
});

const layoutRoute = createRoute({
    getParentRoute: () => rootRoute,
    id: 'layout',
    component: AppLayout,
});

const expensesRoute = createRoute({
    getParentRoute: () => layoutRoute,
    path: '/expenses',
    component: ExpenseListScreen,
});

const newExpenseRoute = createRoute({
    getParentRoute: () => expensesRoute,
    path: '/new',
    component: ExpenseFormScreen,
});

const editExpenseRoute = createRoute({
    getParentRoute: () => expensesRoute,
    path: '/$expenseId',
    component: ExpenseFormScreen,
});

const categoriesRoute = createRoute({
    getParentRoute: () => layoutRoute,
    path: '/categories',
    component: CategoriesScreen,
});

const settingsRoute = createRoute({
    getParentRoute: () => layoutRoute,
    path: '/settings',
    component: SettingsScreen,
});

const healthRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/health',
    component: HealthScreen,
});

export const router = createRouter({
    routeTree: rootRoute.addChildren([
        homeRoute,
        layoutRoute.addChildren([
            expensesRoute.addChildren([newExpenseRoute, editExpenseRoute]),
            categoriesRoute,
            settingsRoute,
        ]),
        healthRoute,
    ]),
});

declare module '@tanstack/react-router' {
    interface Register {
        router: typeof router;
    }
}
