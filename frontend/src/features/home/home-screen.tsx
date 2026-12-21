import { Link } from '@tanstack/react-router';
import { buttonVariants } from '#components/ui/button.tsx';

export function HomeScreen() {
    return (
        <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 p-4">
            <h1 className="font-heading text-2xl font-semibold">Presupollo</h1>
            <Link to="/health" className={buttonVariants({ size: 'lg' })}>
                Check the API
            </Link>
        </main>
    );
}
