import { database, env, migrator, sampleDataSeeder, seeder } from './container.ts';

// Runs as its own step, never on API start: applies pending migrations, then loads built-in rows, and sample data if asked.
migrator.migrate();
seeder.seed();
if (env.loadSampleData) sampleDataSeeder.seed();
database.$client.close();
console.log(`Database ${env.databasePath} is migrated and seeded`);
