import { axiosInstance } from '../api/axiosInstance';
import type { AuthUser } from '../context/AuthContext';

interface AuthResponse {
  success: boolean;
  data: {
    user: {
      id: string;
      email: string;
      role: 'USER' | 'ADMIN';
    };
    tokens: {
      accessToken: string;
    };
  };
}

export async function login(email: string, password: string): Promise<{ token: string; user: AuthUser }> {
  const response = await axiosInstance.post<AuthResponse>('/api/auth/login', { email, password });
  const {
    data: {
      user,
      tokens: { accessToken },
    },
  } = response.data;

  localStorage.setItem('accessToken', accessToken);
  return {
    token: accessToken,
    user,
  };
}

export async function register(
  email: string,
  password: string
): Promise<{ token: string; user: AuthUser }> {
  const response = await axiosInstance.post<AuthResponse>('/api/auth/register', { email, password });
  const {
    data: {
      user,
      tokens: { accessToken },
    },
  } = response.data;

  localStorage.setItem('accessToken', accessToken);
  return {
    token: accessToken,
    user,
  };
}

export function getToken(): string | null {
  return localStorage.getItem('accessToken');
}

export function clearToken(): void {
  localStorage.removeItem('accessToken');
}

export function getUserFromToken(): AuthUser | null {
  const token = getToken();
  if (!token) return null;

  try {
    const [, payloadPart] = token.split('.');
    if (!payloadPart) return null;

    const json = atob(payloadPart.replace(/-/g, '+').replace(/_/g, '/'));
    const payload = JSON.parse(json) as {
      userId: string;
      email: string;
      role: 'USER' | 'ADMIN';
      exp?: number;
      iat?: number;
    };

    // Validate token expiry
    if (payload.exp) {
      const expiryTime = payload.exp * 1000; // Convert to milliseconds
      const currentTime = Date.now();
      if (currentTime >= expiryTime) {
        // Token expired
        clearToken();
        return null;
      }
    }

    // Validate required fields
    if (!payload.userId || !payload.email || !payload.role) {
      return null;
    }

    // Normalize role to uppercase
    const normalizedRole = payload.role.toUpperCase() as 'USER' | 'ADMIN';
    if (normalizedRole !== 'USER' && normalizedRole !== 'ADMIN') {
      return null;
    }

    return {
      id: payload.userId,
      email: payload.email,
      role: normalizedRole,
    };
  } catch {
    clearToken();
    return null;
  }
}