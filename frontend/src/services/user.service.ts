import { axiosInstance } from '../api/axiosInstance';

export interface User {
  id: string;
  email: string;
  role: 'USER' | 'ADMIN';
  createdAt: string;
  updatedAt: string;
}

interface ListUsersResponse {
  success: boolean;
  data: User[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export async function listUsers(page = 1, limit = 100) {
  const response = await axiosInstance.get<ListUsersResponse>('/users', {
    params: { page, limit },
  });
  return response.data;
}
