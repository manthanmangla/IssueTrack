import { Request, Response, NextFunction } from 'express';

export class HealthController {
  check = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      res.status(200).json({
        status: 'ok',
      });
    } catch (error) {
      next(error);
    }
  };
}

