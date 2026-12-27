import type { Request, Response } from 'express';

import type { TransactionUseCase } from '#domain/use-cases/transaction.use-case.ts';

import type { components } from '../api/schema.d.ts';
import type {
    ListTransactionsQuery,
    TransactionHttpMapper,
} from '../mappers/transaction.mapper.ts';

type CreateBody = components['schemas']['CreateTransaction'];
type UpdateBody = components['schemas']['UpdateTransaction'];

export class TransactionHandler {
    private readonly transactions: TransactionUseCase;
    private readonly mapper: TransactionHttpMapper;

    constructor(transactions: TransactionUseCase, mapper: TransactionHttpMapper) {
        this.transactions = transactions;
        this.mapper = mapper;
    }

    list = async (
        req: Request<unknown, unknown, unknown, ListTransactionsQuery>,
        res: Response,
    ) => {
        const page = await this.transactions.list(
            this.mapper.toFilters(req.query),
            this.mapper.toPageRequest(req.query),
        );
        res.json(this.mapper.toPageResponse(page));
    };

    getById = async (req: Request<{ id: string }>, res: Response) => {
        const transaction = await this.transactions.getById(req.params.id);
        res.json(this.mapper.toResponse(transaction));
    };

    create = async (req: Request<unknown, unknown, CreateBody>, res: Response) => {
        const transaction = await this.transactions.create(req.body);
        res.status(201).json(this.mapper.toResponse(transaction));
    };

    update = async (req: Request<{ id: string }, unknown, UpdateBody>, res: Response) => {
        const transaction = await this.transactions.update(req.params.id, req.body);
        res.json(this.mapper.toResponse(transaction));
    };

    delete = async (req: Request<{ id: string }>, res: Response) => {
        await this.transactions.delete(req.params.id);
        res.status(204).end();
    };
}
