// NOTE: API calls will be implemented in the next phase.
// This file contains placeholders to keep the structure ready.

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
}

export const authApi = {
  async login(_payload: LoginPayload) {
    // TODO: call POST /api/auth/login
    throw new Error('Not implemented yet');
  },
  async register(_payload: RegisterPayload) {
    // TODO: call POST /api/auth/register
    throw new Error('Not implemented yet');
  },
};


