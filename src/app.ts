import express, { Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import pinoHttp from 'pino-http';
import { randomUUID } from 'crypto';
import { logger } from './config/logger';
import { errorMiddleware } from './middlewares/error.middleware';
import { notFoundMiddleware } from './middlewares/notFound.middleware';

// Routes
import healthRoutes from './modules/health/health.routes';
import authRoutes from './modules/auth/auth.routes';
import userRoutes from './modules/users/user.routes';
import ticketRoutes from './modules/tickets/ticket.routes';

export function createApp(): Express {
  const app = express();

  // Security middleware
  app.use(helmet());
  app.use(
    cors({
      origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  // Body parsing
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Structured request/response logging
  app.use(
    pinoHttp({
      logger,
      autoLogging: {
        ignore: (req) => req.url?.includes('/health') ?? false,
      },
      // Generate or reuse a request ID for tracing
      genReqId: (req) => {
        const headerId = req.headers['x-request-id'];
        if (typeof headerId === 'string' && headerId.trim().length > 0) {
          return headerId;
        }
        return randomUUID();
      },
      // Serialize request/response/error for structured logs
      serializers: {
        req(req) {
          const { authorization, cookie, ...restHeaders } = req.headers;
          return {
            id: req.id,
            method: req.method,
            url: req.url,
            headers: restHeaders,
            query: req.query,
            body: req.body,
          };
        },
        res(res) {
          return {
            statusCode: res.statusCode,
          };
        },
        err(err) {
          return {
            type: err.name,
            message: err.message,
            stack: err.stack,
          };
        },
      },
      customLogLevel: (_req, res, err) => {
        if (err || res.statusCode >= 500) return 'error';
        if (res.statusCode >= 400) return 'warn';
        return 'info';
      },
      customSuccessMessage: (req, res) =>
        `HTTP ${req.method} ${req.url} completed with status ${res.statusCode}`,
      customErrorMessage: (req, res, err) =>
        `HTTP ${req.method} ${req.url} failed with status ${res.statusCode}: ${err?.message}`,
      customProps: (req, res) => ({
        requestId: req.id,
        timestamp: new Date().toISOString(),
        responseTime: res.getHeader('X-Response-Time') ?? undefined,
      }),
    })
  );

  // Root route - simple API index
  app.get('/', (_req, res) => {
    res.status(200).json({
      success: true,
      message: 'Internal Support Ticket System API',
      services: {
        health: '/health',
        auth: '/api/auth',
        users: '/users',
        tickets: '/tickets',
      },
    });
  });

  // Health check route
  app.use('/health', healthRoutes);

  // Auth routes
  app.use('/api/auth', authRoutes);

  // User routes
  app.use('/users', userRoutes);

  // Ticket routes
  app.use('/tickets', ticketRoutes);

  // 404 handler
  app.use(notFoundMiddleware);

  // Error handler (must be last)
  app.use(errorMiddleware);

  return app;
}

