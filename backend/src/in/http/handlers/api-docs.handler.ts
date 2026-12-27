import type { Request, Response } from 'express';

export class ApiDocsHandler {
    private readonly pagePath: string;
    private readonly apiSpecPath: string;

    constructor(pagePath: string, apiSpecPath: string) {
        this.pagePath = pagePath;
        this.apiSpecPath = apiSpecPath;
    }

    getPage = (_req: Request, res: Response) => {
        res.sendFile(this.pagePath);
    };

    getContract = (_req: Request, res: Response) => {
        res.sendFile(this.apiSpecPath);
    };
}
