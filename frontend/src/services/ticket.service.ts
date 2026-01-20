import { axiosInstance } from '../api/axiosInstance';

export interface Ticket {
  id: string;
  title: string;
  description: string;
  status: string;
  createdById: string;
  assignedToId?: string | null;
  createdAt?: string;
  updatedAt?: string;
  createdBy?: { id: string; email: string; role: string };
  assignedTo?: { id: string; email: string; role: string } | null;
}

interface ListTicketsResponse {
  success: boolean;
  data: Ticket[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface SingleTicketResponse {
  success: boolean;
  data: {
    ticket: Ticket;
  };
}

export async function listTickets(page = 1, limit = 10, status?: string) {
  const params: Record<string, string | number> = { page, limit };
  if (status) params.status = status;

  const response = await axiosInstance.get<ListTicketsResponse>('/tickets', {
    params,
  });

  return response.data;
}

export async function getTicket(ticketId: string) {
  const response = await axiosInstance.get<SingleTicketResponse>(`/tickets/${ticketId}`);
  return response.data.data.ticket;
}

export async function createTicket(title: string, description: string) {
  const response = await axiosInstance.post<SingleTicketResponse>('/tickets', {
    title,
    description,
  });
  return response.data.data.ticket;
}

export async function assignTicket(ticketId: string, assignedToId: string) {
  const response = await axiosInstance.post<SingleTicketResponse>(`/tickets/${ticketId}/assign`, {
    assignedToId,
  });
  return response.data.data.ticket;
}

export async function resolveTicket(ticketId: string) {
  const response = await axiosInstance.post<SingleTicketResponse>(`/tickets/${ticketId}/resolve`, {});
  return response.data.data.ticket;
}

export async function closeTicket(ticketId: string) {
  const response = await axiosInstance.post<SingleTicketResponse>(`/tickets/${ticketId}/close`, {});
  return response.data.data.ticket;
}

export async function updateTicket(ticketId: string, data: { title?: string; description?: string }) {
  const response = await axiosInstance.patch<SingleTicketResponse>(`/tickets/${ticketId}`, data);
  return response.data.data.ticket;
}