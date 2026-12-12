import { env, httpApp } from './container.ts';

httpApp.express.listen(env.port, (error) => {
    if (error) throw error;
    console.log(`API listening on port ${env.port}`);
});
