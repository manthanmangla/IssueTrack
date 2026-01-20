import { Request, Response } from 'express';
import { NotFoundError } from '../utils/httpErrors';

export function notFoundMiddleware(req: Request, _res: Response): void {
  throw new NotFoundError(`Route ${req.method} ${req.path}`);
}

