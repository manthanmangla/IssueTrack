// NOTE: API calls will be implemented in the next phase.
// This file contains placeholders to keep the structure ready.

export interface CreateTicketPayload {
  title: string;
  description: string;
}

export const ticketApi = {
  async listTickets() {
    // TODO: call GET /tickets with pagination & filters
    throw new Error('Not implemented yet');
  },
  async getTicket(_ticketId: string) {
    // TODO: call GET /tickets/:id
    throw new Error('Not implemented yet');
  },
  async createTicket(_payload: CreateTicketPayload) {
    // TODO: call POST /tickets
    throw new Error('Not implemented yet');
  },
};


