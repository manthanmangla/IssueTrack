import { Response, NextFunction } from 'express';
import { TicketService } from './ticket.service';
import {
  createTicketSchema,
  listTicketsQuerySchema,
  ticketIdParamSchema,
  assignTicketSchema,
  updateTicketSchema,
} from './ticket.schemas';
import { AuthenticatedRequest } from '../../core/types';

export class TicketController {
  constructor(private ticketService: TicketService) {}

  createTicket = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new Error('User not found in request');
      }

      const validatedData = createTicketSchema.parse(req.body);
      const ticket = await this.ticketService.createTicket(validatedData, req.user.id);

      res.status(201).json({
        success: true,
        data: { ticket },
      });
    } catch (error) {
      next(error);
    }
  };

  getTicketById = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new Error('User not found in request');
      }

      const { id } = ticketIdParamSchema.parse(req.params);
      const ticket = await this.ticketService.getTicketById(id, req.user.id, req.user.role);

      res.status(200).json({
        success: true,
        data: { ticket },
      });
    } catch (error) {
      next(error);
    }
  };

  listTickets = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new Error('User not found in request');
      }

      const query = listTicketsQuerySchema.parse(req.query);
      const result = await this.ticketService.listTickets(
        {
          page: query.page?.toString(),
          limit: query.limit?.toString(),
          status: query.status,
          assignedToId: query.assignedToId,
        },
        req.user.id,
        req.user.role
      );

      res.status(200).json({
        success: true,
        data: result.data,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  };

  assignTicket = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new Error('User not found in request');
      }

      const { id } = ticketIdParamSchema.parse(req.params);
      const validatedData = assignTicketSchema.parse(req.body);
      const ticket = await this.ticketService.assignTicket(id, validatedData, req.user.id, req.user.role);

      res.status(200).json({
        success: true,
        data: { ticket },
        message: 'Ticket assigned successfully',
      });
    } catch (error) {
      next(error);
    }
  };

  resolveTicket = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new Error('User not found in request');
      }

      const { id } = ticketIdParamSchema.parse(req.params);
      const ticket = await this.ticketService.resolveTicket(id, req.user.id, req.user.role);

      res.status(200).json({
        success: true,
        data: { ticket },
        message: 'Ticket resolved successfully',
      });
    } catch (error) {
      next(error);
    }
  };

  closeTicket = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new Error('User not found in request');
      }

      const { id } = ticketIdParamSchema.parse(req.params);
      const ticket = await this.ticketService.closeTicket(id, req.user.id, req.user.role);

      res.status(200).json({
        success: true,
        data: { ticket },
        message: 'Ticket closed successfully',
      });
    } catch (error) {
      next(error);
    }
  };

  updateTicket = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new Error('User not found in request');
      }

      const { id } = ticketIdParamSchema.parse(req.params);
      const validatedData = updateTicketSchema.parse(req.body);
      const ticket = await this.ticketService.updateTicket(id, validatedData, req.user.id, req.user.role);

      res.status(200).json({
        success: true,
        data: { ticket },
        message: 'Ticket updated successfully',
      });
    } catch (error) {
      next(error);
    }
  };
}

