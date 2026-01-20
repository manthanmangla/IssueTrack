import { PrismaClient, Ticket, TicketStatus } from '@prisma/client';
import { prisma } from '../../config/database';

export interface CreateTicketData {
  title: string;
  description: string;
  createdById: string;
}

export interface ListTicketsFilters {
  status?: TicketStatus;
  assignedToId?: string | null;
  createdById?: string;
}

export interface ListTicketsParams {
  page: number;
  limit: number;
  filters?: ListTicketsFilters;
}

export interface UpdateTicketData {
  title?: string;
  description?: string;
  status?: TicketStatus;
  assignedToId?: string | null;
}

export class TicketRepository {
  private client: PrismaClient;

  constructor() {
    this.client = prisma;
  }

  async createTicket(data: CreateTicketData): Promise<Ticket> {
    return this.client.ticket.create({
      data: {
        title: data.title.trim(),
        description: data.description.trim(),
        createdById: data.createdById,
        status: TicketStatus.OPEN,
      },
      include: {
        createdBy: {
          select: {
            id: true,
            email: true,
            role: true,
          },
        },
        assignedTo: {
          select: {
            id: true,
            email: true,
            role: true,
          },
        },
      },
    });
  }

  async findById(id: string): Promise<Ticket | null> {
    return this.client.ticket.findUnique({
      where: { id },
      include: {
        createdBy: {
          select: {
            id: true,
            email: true,
            role: true,
          },
        },
        assignedTo: {
          select: {
            id: true,
            email: true,
            role: true,
          },
        },
      },
    });
  }

  async listTickets(params: ListTicketsParams): Promise<{ tickets: Ticket[]; total: number }> {
    const skip = (params.page - 1) * params.limit;
    const where: any = {};

    if (params.filters?.status) {
      where.status = params.filters.status;
    }

    if (params.filters?.assignedToId !== undefined) {
      if (params.filters.assignedToId === null) {
        where.assignedToId = null;
      } else {
        where.assignedToId = params.filters.assignedToId;
      }
    }

    if (params.filters?.createdById) {
      where.createdById = params.filters.createdById;
    }

    const [tickets, total] = await Promise.all([
      this.client.ticket.findMany({
        where,
        skip,
        take: params.limit,
        orderBy: {
          createdAt: 'desc',
        },
        include: {
          createdBy: {
            select: {
              id: true,
              email: true,
              role: true,
            },
          },
          assignedTo: {
            select: {
              id: true,
              email: true,
              role: true,
            },
          },
        },
      }),
      this.client.ticket.count({ where }),
    ]);

    return { tickets, total };
  }

  async updateTicket(id: string, data: UpdateTicketData): Promise<Ticket> {
    return this.client.ticket.update({
      where: { id },
      data,
      include: {
        createdBy: {
          select: {
            id: true,
            email: true,
            role: true,
          },
        },
        assignedTo: {
          select: {
            id: true,
            email: true,
            role: true,
          },
        },
      },
    });
  }

  async assignTicket(id: string, assignedToId: string): Promise<Ticket> {
    return this.client.ticket.update({
      where: { id },
      data: {
        assignedToId,
        status: TicketStatus.IN_PROGRESS,
      },
      include: {
        createdBy: {
          select: {
            id: true,
            email: true,
            role: true,
          },
        },
        assignedTo: {
          select: {
            id: true,
            email: true,
            role: true,
          },
        },
      },
    });
  }

  async updateStatus(id: string, status: TicketStatus): Promise<Ticket> {
    return this.client.ticket.update({
      where: { id },
      data: { status },
      include: {
        createdBy: {
          select: {
            id: true,
            email: true,
            role: true,
          },
        },
        assignedTo: {
          select: {
            id: true,
            email: true,
            role: true,
          },
        },
      },
    });
  }
}

