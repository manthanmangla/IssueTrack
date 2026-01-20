import bcrypt from 'bcrypt';
import * as jwt from 'jsonwebtoken';
import { JwtPayload } from 'jsonwebtoken';
import { AuthRepository } from './auth.repository';
import { config } from '../../config';
import { AuthenticationError, ConflictError } from '../../utils/httpErrors';
import { Role, User } from '@prisma/client';

export interface RegisterData {
  email: string;
  password: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface AuthTokens {
  accessToken: string;
}

/**
 * Auth strategy: Option A — stateless JWT authentication (no refresh tokens).
 * All sessions are represented solely by short-lived access tokens.
 */
export interface TokenPayload extends JwtPayload {
  userId: string;
  email: string;
  role: Role;
}

export class AuthService {
  constructor(private authRepository: AuthRepository) {}

  async register(data: RegisterData): Promise<{ user: Omit<User, 'passwordHash'>; tokens: AuthTokens }> {
    const existingUser = await this.authRepository.findUserByEmail(data.email);
    if (existingUser) {
      throw new ConflictError('Email already registered');
    }

    const passwordHash = await bcrypt.hash(data.password, config.bcrypt.rounds);

    const user = await this.authRepository.createUser({
      email: data.email,
      passwordHash,
    });

    const accessToken = this.generateAccessToken(user);

    const { passwordHash: _, ...userWithoutPassword } = user;
    return { user: userWithoutPassword, tokens: { accessToken } };
  }

  async login(data: LoginData): Promise<{ user: Omit<User, 'passwordHash'>; tokens: AuthTokens }> {
    const user = await this.authRepository.findUserByEmail(data.email);
    if (!user) {
      throw new AuthenticationError('Invalid email or password');
    }

    const isPasswordValid = await bcrypt.compare(data.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new AuthenticationError('Invalid email or password');
    }

    const accessToken = this.generateAccessToken(user);

    const { passwordHash: _, ...userWithoutPassword } = user;
    return { user: userWithoutPassword, tokens: { accessToken } };
  }

  /**
   * Converts JWT expiration string to seconds.
   * Supports numeric strings (treated as seconds) and time unit suffixes (m, h, d).
   * Examples: "900" → 900, "15m" → 900, "1h" → 3600, "7d" → 604800
   */
  private parseExpiresInToSeconds(expiresIn: string): number {
    // Try parsing as pure number (seconds)
    const numericValue = Number.parseInt(expiresIn, 10);
    if (!Number.isNaN(numericValue) && numericValue.toString() === expiresIn.trim()) {
      return numericValue;
    }

    // Parse time unit suffixes (m, h, d)
    const trimmed = expiresIn.trim();
    const match = trimmed.match(/^(\d+)([mhd])$/i);
    if (!match) {
      throw new Error(
        `Invalid JWT_ACCESS_EXPIRES_IN format: "${expiresIn}". Expected numeric string (e.g., "900") or time unit string (e.g., "15m", "1h", "7d")`
      );
    }

    const value = Number.parseInt(match[1]!, 10);
    const unit = match[2]!.toLowerCase();

    switch (unit) {
      case 'm':
        return value * 60; // minutes to seconds
      case 'h':
        return value * 3600; // hours to seconds
      case 'd':
        return value * 86400; // days to seconds
      default:
        throw new Error(`Unsupported time unit: "${unit}". Use m (minutes), h (hours), or d (days)`);
    }
  }

  private generateAccessToken(user: User): string {
    const payload: TokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };

    // Parse expiration string to seconds (supports "15m", "1h", "900", etc.)
    const expiresInSeconds = this.parseExpiresInToSeconds(config.jwt.accessExpiresIn);

    return jwt.sign(payload, config.jwt.accessSecret, {
      expiresIn: expiresInSeconds,
    });
  }

  private isTokenPayload(decoded: string | JwtPayload): decoded is TokenPayload {
    if (typeof decoded !== 'object' || decoded === null) {
      return false;
    }

    const candidate = decoded as JwtPayload;

    return (
      typeof candidate.userId === 'string' &&
      typeof candidate.email === 'string' &&
      typeof candidate.role === 'string'
    );
  }

  verifyAccessToken(token: string): TokenPayload {
    try {
      const decoded = jwt.verify(token, config.jwt.accessSecret);

      if (!this.isTokenPayload(decoded)) {
        throw new AuthenticationError('Invalid access token');
      }

      return {
        ...decoded,
        userId: decoded.userId,
        email: decoded.email,
        role: decoded.role as Role,
      };
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new AuthenticationError('Access token expired');
      }
      if (error instanceof jwt.JsonWebTokenError) {
        throw new AuthenticationError('Invalid access token');
      }
      throw new AuthenticationError('Token verification failed');
    }
  }
}


