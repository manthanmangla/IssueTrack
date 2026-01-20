import { Ticket, TicketStatus } from '@prisma/client';

export interface CreateTicketInput {
  title: string;
  description: string;
}

export interface ListTicketsQuery {
  page?: string;
  limit?: string;
  status?: TicketStatus;
  assignedToId?: string | null;
}

export interface AssignTicketInput {
  assignedToId: string;
}

export interface UpdateTicketInput {
  title?: string;
  description?: string;
}

export interface PaginatedTicketsResponse {
  data: Ticket[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

