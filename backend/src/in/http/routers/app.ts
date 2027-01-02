import express, {
    type ErrorRequestHandler,
    type Express,
    type RequestHandler,
    type Router,
} from 'express';
import * as OpenApiValidator from 'express-openapi-validator';

export interface HttpRouter {
    readonly basePath: string;
    readonly router: Router;
}

export interface HttpAppOptions {
    apiSpecPath: string;
    /** Mounted before the request validator, because it isn't part of the API. */
    apiDocs?: HttpRouter;
    routers: HttpRouter[];
    notFound: { handle: RequestHandler };
    errorHandler: { handle: ErrorRequestHandler };
}

export class HttpApp {
    readonly express: Express = express();

    constructor({ apiSpecPath, apiDocs, routers, notFound, errorHandler }: HttpAppOptions) {
        this.express.disable('x-powered-by');
        if (apiDocs) this.express.use(apiDocs.basePath, apiDocs.router);
        this.express.use(express.json());
        this.express.use(
            OpenApiValidator.middleware({
                apiSpec: apiSpecPath,
                validateRequests: true,
                // The default only checks the shape of a date, so 2026-02-30 would pass.
                ajvFormats: { mode: 'full' },
            }),
        );
        for (const { basePath, router } of routers) this.express.use(basePath, router);
        this.express.use(notFound.handle);
        this.express.use(errorHandler.handle);
    }
}
