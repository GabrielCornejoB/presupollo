import { database, env, migrator, seeder } from './container.ts';

// Runs as its own step, never on API start: applies pending migrations, then loads built-in rows.
migrator.migrate();
seeder.seed();
database.$client.close();
console.log(`Database ${env.databasePath} is migrated and seeded`);
