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
    routers: HttpRouter[];
    notFound: { handle: RequestHandler };
    errorHandler: { handle: ErrorRequestHandler };
}

export class HttpApp {
    readonly express: Express = express();

    constructor({ apiSpecPath, routers, notFound, errorHandler }: HttpAppOptions) {
        this.express.disable('x-powered-by');
        this.express.use(express.json());
        this.express.use(
            OpenApiValidator.middleware({ apiSpec: apiSpecPath, validateRequests: true }),
        );
        for (const { basePath, router } of routers) this.express.use(basePath, router);
        this.express.use(notFound.handle);
        this.express.use(errorHandler.handle);
    }
}
