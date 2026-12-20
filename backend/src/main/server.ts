import { env, httpApp, migrator } from './container.ts';

const pending = migrator.pendingMigrationCount();
if (pending > 0) {
    console.error(
        `Database ${env.databasePath} has ${pending} pending migration(s). Run the migrate step first.`,
    );
    process.exit(1);
}

const server = httpApp.express.listen(env.port, (error) => {
    if (error) throw error;
    console.log(`API listening on port ${env.port}`);
});

for (const signal of ['SIGTERM', 'SIGINT']) process.once(signal, () => server.close());
