import { env, httpApp } from './container.ts';

const server = httpApp.express.listen(env.port, (error) => {
    if (error) throw error;
    console.log(`API listening on port ${env.port}`);
});

for (const signal of ['SIGTERM', 'SIGINT']) process.once(signal, () => server.close());
