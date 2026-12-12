import { EnvParser } from '#config/env.ts';
import { HttpApp } from '#in/http/routers/app.ts';

export const env = new EnvParser().parse(process.env);

export const httpApp = new HttpApp([]);
