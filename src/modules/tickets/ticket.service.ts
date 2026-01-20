import { Ticket, TicketStatus, Role } from '@prisma/client';
import { TicketRepository } from '../../db/repositories/ticket.repository';
import { UserRepository } from '../../db/repositories/user.repository';
import { NotFoundError, AuthorizationError } from '../../utils/httpErrors';
import { CreateTicketInput, ListTicketsQuery, AssignTicketInput, UpdateTicketInput, PaginatedTicketsResponse } from './ticket.types';

export class TicketService {
  constructor(
    private ticketRepository: TicketRepository,
    private userRepository: UserRepository
  ) {}

  async createTicket(input: CreateTicketInput, createdById: string): Promise<Ticket> {
    return this.ticketRepository.createTicket({
      title: input.title,
      description: input.description,
      createdById,
    });
  }

  async getTicketById(ticketId: string, requesterId: string, requesterRole: Role): Promise<Ticket> {
    const ticket = await this.ticketRepository.findById(ticketId);
    if (!ticket) {
      throw new NotFoundError('Ticket');
    }

    // Ownership rule: USER can only view own tickets, ADMIN can view all
    if (requesterRole !== Role.ADMIN && ticket.createdById !== requesterId) {
      throw new AuthorizationError('You do not have permission to view this ticket');
    }

    return ticket;
  }

  async listTickets(
    query: ListTicketsQuery,
    requesterId: string,
    requesterRole: Role
  ): Promise<PaginatedTicketsResponse> {
    const page = query.page ? parseInt(query.page, 10) : 1;
    const limit = query.limit ? parseInt(query.limit, 10) : 20;

    // Enforce pagination limits
    const validatedLimit = Math.min(Math.max(limit, 1), 100);
    const validatedPage = Math.max(page, 1);

    // Ownership rule: USER can only see own tickets, ADMIN can see all
    const filters: any = {
      status: query.status,
      assignedToId: query.assignedToId,
    };

    // Non-admins are restricted to their own tickets
    if (requesterRole !== Role.ADMIN) {
      filters.createdById = requesterId;
    } else if (query.assignedToId === undefined && query.status === undefined) {
      // Admin can optionally filter by createdById, but it's not required
      // If no filters, show all tickets
    }

    const { tickets, total } = await this.ticketRepository.listTickets({
      page: validatedPage,
      limit: validatedLimit,
      filters,
    });

    const totalPages = Math.ceil(total / validatedLimit);

    return {
      data: tickets,
      pagination: {
        page: validatedPage,
        limit: validatedLimit,
        total,
        totalPages,
      },
    };
  }

  async assignTicket(
    ticketId: string,
    input: AssignTicketInput,
    _requesterId: string,
    _requesterRole: Role
  ): Promise<Ticket> {
    // RBAC already enforced at route level (ADMIN only)
    // Service assumes authorization passed

    const ticket = await this.ticketRepository.findById(ticketId);
    if (!ticket) {
      throw new NotFoundError('Ticket');
    }

    // Verify assignee exists
    const assignee = await this.userRepository.findById(input.assignedToId);
    if (!assignee) {
      throw new NotFoundError('Assigned user');
    }

    // Assign ticket and set status to IN_PROGRESS
    return this.ticketRepository.assignTicket(ticketId, input.assignedToId);
  }

  async resolveTicket(ticketId: string, _requesterId: string, _requesterRole: Role): Promise<Ticket> {
    // RBAC already enforced at route level (ADMIN only)
    // Service assumes authorization passed

    const ticket = await this.ticketRepository.findById(ticketId);
    if (!ticket) {
      throw new NotFoundError('Ticket');
    }

    // Update status to RESOLVED
    return this.ticketRepository.updateStatus(ticketId, TicketStatus.RESOLVED);
  }

  async closeTicket(ticketId: string, _requesterId: string, _requesterRole: Role): Promise<Ticket> {
    // RBAC already enforced at route level (ADMIN only)
    // Service assumes authorization passed

    const ticket = await this.ticketRepository.findById(ticketId);
    if (!ticket) {
      throw new NotFoundError('Ticket');
    }

    // Update status to CLOSED
    return this.ticketRepository.updateStatus(ticketId, TicketStatus.CLOSED);
  }

  async updateTicket(
    ticketId: string,
    input: UpdateTicketInput,
    requesterId: string,
    requesterRole: Role
  ): Promise<Ticket> {
    const ticket = await this.ticketRepository.findById(ticketId);
    if (!ticket) {
      throw new NotFoundError('Ticket');
    }

    // Ownership rule: USER can only update own tickets, ADMIN can update any
    if (requesterRole !== Role.ADMIN && ticket.createdById !== requesterId) {
      throw new AuthorizationError('You do not have permission to update this ticket');
    }

    // Status constraint: Updates allowed only when status is OPEN or IN_PROGRESS
    if (ticket.status !== TicketStatus.OPEN && ticket.status !== TicketStatus.IN_PROGRESS) {
      throw new AuthorizationError('Cannot update ticket: Only OPEN or IN_PROGRESS tickets can be edited');
    }

    // Prepare update data (only title and description allowed)
    const updateData: { title?: string; description?: string } = {};
    if (input.title !== undefined) {
      updateData.title = input.title;
    }
    if (input.description !== undefined) {
      updateData.description = input.description;
    }

    return this.ticketRepository.updateTicket(ticketId, updateData);
  }
}

