import { Request, Response } from 'express';
import { NotFoundError } from '../errors';

export function notFoundHandler(req: Request, res: Response): void {
  throw new NotFoundError(`Route ${req.method} ${req.path}`);
}

