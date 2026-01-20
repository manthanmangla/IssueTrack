# Internal Support Ticket System - Backend API

[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue.svg)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-20+-green.svg)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.18-black.svg)](https://expressjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-14+-blue.svg)](https://www.postgresql.org/)
[![Prisma](https://img.shields.io/badge/Prisma-5.7-2D3748.svg)](https://www.prisma.io/)

A production-ready REST API backend for managing internal support tickets with **role-based access control (RBAC)**, **JWT authentication**, and **structured logging**. Built following **Clean Architecture** principles with TypeScript, Express.js, Prisma ORM, and PostgreSQL.

---

## 📋 Table of Contents

- [Features](#-features)
- [Architecture](#-architecture)
- [Tech Stack](#-tech-stack)
- [Prerequisites](#-prerequisites)
- [Quick Start](#-quick-start)
- [Environment Configuration](#-environment-configuration)
- [Database Setup](#-database-setup)
- [API Documentation](#-api-documentation)
- [Authentication & Authorization](#-authentication--authorization)
- [Error Handling](#-error-handling)
- [Logging](#-logging)
- [Testing](#-testing)
- [Project Structure](#-project-structure)
- [Production Deployment](#-production-deployment)
- [Contributing](#-contributing)
- [License](#-license)

---

## ✨ Features

### Core Functionality
- 🔐 **JWT-based Authentication** - Stateless authentication with access tokens (15-minute expiration)
- 👥 **Role-Based Access Control (RBAC)** - USER and ADMIN roles with granular permissions
- 🎫 **Ticket Management** - Full CRUD operations with lifecycle management
- 🔄 **Ticket Lifecycle** - Status transitions: `OPEN` → `IN_PROGRESS` → `RESOLVED` → `CLOSED`
- 🔒 **Ownership Enforcement** - Users can only access tickets they created (unless ADMIN)
- 📄 **Pagination & Filtering** - Efficient list endpoints with pagination and status filtering
- ✅ **Input Validation** - Zod schemas for all endpoints with strict validation
- 🛡️ **Security** - Helmet.js, CORS, password hashing with bcrypt

### Production Features
- 📊 **Structured Logging** - JSON logs with Pino, request IDs for tracing
- 🚨 **Centralized Error Handling** - Consistent error responses across all endpoints
- ⚡ **Fail-Fast Environment Validation** - Server won't start with invalid/missing config
- 🧪 **Integration Tests** - Comprehensive test suite with Jest and Supertest
- 🏗️ **Clean Architecture** - Separation of concerns: Controllers → Services → Repositories
- 🔍 **Type Safety** - Full TypeScript coverage with strict mode

---

## 🏗️ Architecture

The project follows **Clean Architecture** principles with a feature-based modular structure:

```
┌─────────────────────────────────────────┐
│         HTTP Layer (Express)            │
│  Routes → Controllers → Middleware      │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│         Business Logic Layer            │
│         Services (Domain Logic)          │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│         Data Access Layer               │
│      Repositories (Prisma ORM)          │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│            Database (PostgreSQL)         │
└─────────────────────────────────────────┘
```

### Key Principles
- **Thin Controllers** - Handle HTTP only, delegate to services
- **Fat Services** - Contain all business logic and rules
- **Repository Pattern** - All database access through repositories
- **No Direct Prisma Calls** - Controllers and services never import Prisma directly
- **Validation at Boundaries** - Zod schemas validate all inputs

---

## 🛠️ Tech Stack

| Category | Technology |
|----------|-----------|
| **Runtime** | Node.js 20+ |
| **Language** | TypeScript 5.3+ |
| **Framework** | Express.js 4.18 |
| **ORM** | Prisma 5.7 |
| **Database** | PostgreSQL 14+ |
| **Validation** | Zod 3.22 |
| **Authentication** | JWT (jsonwebtoken) |
| **Password Hashing** | bcrypt 5.1 |
| **Logging** | Pino 8.16 + pino-http |
| **Security** | Helmet.js, CORS |
| **Testing** | Jest, Supertest, ts-jest |

---

## 📦 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** v20 or higher ([Download](https://nodejs.org/))
- **PostgreSQL** v14 or higher ([Download](https://www.postgresql.org/download/))
- **npm** v10 or higher (comes with Node.js)
- **Git** (for cloning the repository)

---

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd Internal_Support_Ticket_System
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Environment Variables

Create a `.env` file in the project root:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database
DATABASE_URL=postgresql://username:password@localhost:5432/support_tickets

# JWT Configuration
JWT_ACCESS_SECRET=your-super-secret-jwt-access-token-key-minimum-32-characters-long
JWT_ACCESS_EXPIRES_IN=15m

# Optional Configuration
BCRYPT_ROUNDS=12
DEFAULT_PAGE_SIZE=20
MAX_PAGE_SIZE=100
```

> **⚠️ Security Note:** Never commit `.env` files. Use strong, randomly generated secrets in production.

### 4. Generate Prisma Client

```bash
npm run prisma:generate
```

### 5. Run Database Migrations

```bash
npm run prisma:migrate
```

This will:
- Create the database schema (users, tickets tables)
- Set up indexes and foreign key constraints
- Apply all pending migrations

### 6. (Optional) Seed the Database

```bash
npm run prisma:seed
```

This creates:
- `admin@test.com` (password: `Admin123!`, role: ADMIN)
- `user@test.com` (password: `Password123!`, role: USER)
- 5 sample tickets with various statuses

### 7. Start the Development Server

```bash
npm run dev
```

The server will start at `http://localhost:3000` with hot-reload enabled.

**Expected output:**
```
[INFO] Environment configuration validated
  nodeEnv: "development"
  port: 3000
  databaseProvider: "postgresql"
[INFO] Database connected successfully
[INFO] Server is running on port 3000 in development mode
```

---

## ⚙️ Environment Configuration

### Required Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@localhost:5432/dbname` |
| `JWT_ACCESS_SECRET` | Secret key for signing JWT tokens (min 32 chars) | `your-long-random-secret-key` |
| `JWT_ACCESS_EXPIRES_IN` | Token expiration time | `15m`, `1h`, `900` (seconds) |

### Optional Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `3000` |
| `NODE_ENV` | Environment mode | `development` |
| `BCRYPT_ROUNDS` | Password hashing rounds | `12` |
| `DEFAULT_PAGE_SIZE` | Default pagination limit | `20` |
| `MAX_PAGE_SIZE` | Maximum pagination limit | `100` |

### Environment Validation

The server **validates all required environment variables at startup** and will **fail fast** with clear error messages if any are missing or invalid. This prevents runtime errors in production.

---

## 🗄️ Database Setup

### Manual Setup

1. **Create PostgreSQL Database:**

```bash
createdb support_tickets
# Or using psql:
psql -U postgres
CREATE DATABASE support_tickets;
```

2. **Update DATABASE_URL in `.env`:**

```env
DATABASE_URL=postgresql://your_username:your_password@localhost:5432/support_tickets
```

3. **Run Migrations:**

```bash
npm run prisma:migrate
```

### Verify Database Schema

```bash
# Using Prisma Studio (GUI)
npm run prisma:studio

# Or using psql
psql -U your_username -d support_tickets
\dt
```

You should see:
- `users` table
- `tickets` table
- `_prisma_migrations` table

---

## 📚 API Documentation

### Base URL

```
http://localhost:3000
```

### Authentication

All protected endpoints require a JWT token in the `Authorization` header:

```
Authorization: Bearer <your-access-token>
```

---

### Authentication Endpoints

#### Register User

```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "role": "USER",
      "createdAt": "2026-01-20T12:00:00.000Z",
      "updatedAt": "2026-01-20T12:00:00.000Z"
    },
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
    }
  }
}
```

#### Login

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}
```

**Response (200 OK):** Same structure as register response.

---

### Ticket Endpoints

#### Create Ticket

```http
POST /tickets
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Unable to access dashboard",
  "description": "Getting 403 error when trying to access admin panel"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "ticket": {
      "id": "uuid",
      "title": "Unable to access dashboard",
      "description": "Getting 403 error...",
      "status": "OPEN",
      "createdById": "user-uuid",
      "assignedToId": null,
      "createdAt": "2026-01-20T12:00:00.000Z",
      "updatedAt": "2026-01-20T12:00:00.000Z",
      "createdBy": {
        "id": "user-uuid",
        "email": "user@example.com",
        "role": "USER"
      },
      "assignedTo": null
    }
  }
}
```

**Access:** USER, ADMIN

---

#### List Tickets

```http
GET /tickets?page=1&limit=20&status=OPEN
Authorization: Bearer <token>
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 20, max: 100)
- `status` (optional): Filter by status (`OPEN`, `IN_PROGRESS`, `RESOLVED`, `CLOSED`)

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "title": "Ticket title",
      "description": "Ticket description",
      "status": "OPEN",
      "createdById": "user-uuid",
      "assignedToId": null,
      "createdAt": "2026-01-20T12:00:00.000Z",
      "updatedAt": "2026-01-20T12:00:00.000Z",
      "createdBy": { "id": "...", "email": "...", "role": "..." },
      "assignedTo": null
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 42,
    "totalPages": 3
  }
}
```

**Access:** USER (only own tickets), ADMIN (all tickets)

---

#### Get Ticket by ID

```http
GET /tickets/:id
Authorization: Bearer <token>
```

**Response (200 OK):** Same ticket object as in list response.

**Access:** USER (only if owner), ADMIN (always)

---

#### Assign Ticket

```http
POST /tickets/:id/assign
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "assignedToId": "admin-user-uuid"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "ticket": {
      "id": "uuid",
      "status": "IN_PROGRESS",
      "assignedToId": "admin-user-uuid",
      ...
    }
  },
  "message": "Ticket assigned successfully"
}
```

**Access:** ADMIN only  
**Side Effect:** Automatically sets ticket status to `IN_PROGRESS`

---

#### Resolve Ticket

```http
POST /tickets/:id/resolve
Authorization: Bearer <admin-token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "ticket": {
      "id": "uuid",
      "status": "RESOLVED",
      ...
    }
  },
  "message": "Ticket resolved successfully"
}
```

**Access:** ADMIN only  
**Side Effect:** Sets ticket status to `RESOLVED`

---

#### Close Ticket

```http
POST /tickets/:id/close
Authorization: Bearer <admin-token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "ticket": {
      "id": "uuid",
      "status": "CLOSED",
      ...
    }
  },
  "message": "Ticket closed successfully"
}
```

**Access:** ADMIN only  
**Side Effect:** Sets ticket status to `CLOSED`

---

### Health Check

```http
GET /health
```

**Response (200 OK):**
```json
{
  "status": "ok"
}
```

---

## 🔐 Authentication & Authorization

### JWT Token Structure

Access tokens contain the following payload:

```json
{
  "userId": "user-uuid",
  "email": "user@example.com",
  "role": "USER",
  "iat": 1768913969,
  "exp": 1768914869
}
```

- **Expiration:** 15 minutes (configurable via `JWT_ACCESS_EXPIRES_IN`)
- **Algorithm:** HS256
- **Secret:** Stored in `JWT_ACCESS_SECRET` environment variable

### Role-Based Access Control (RBAC)

#### USER Role

**Allowed:**
- ✅ Create tickets
- ✅ List own tickets (filtered by `createdById`)
- ✅ View own tickets by ID
- ✅ Update own tickets (if implemented)

**Restricted:**
- ❌ Assign tickets
- ❌ Resolve tickets
- ❌ Close tickets
- ❌ View tickets created by other users
- ❌ List all tickets (only sees own)

#### ADMIN Role

**Allowed:**
- ✅ All USER permissions
- ✅ List all tickets (no ownership filter)
- ✅ View any ticket by ID
- ✅ Assign tickets (sets status to `IN_PROGRESS`)
- ✅ Resolve tickets (sets status to `RESOLVED`)
- ✅ Close tickets (sets status to `CLOSED`)

### Ownership Rules

- **USER** can only access tickets where `createdById === userId`
- **ADMIN** can access all tickets regardless of ownership
- Ownership checks are enforced at the **service layer**, not just routes

---

## ⚠️ Error Handling

All errors follow a consistent JSON structure:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": {} // Optional, only for validation errors
  }
}
```

### Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `VALIDATION_ERROR` | 400 | Invalid input (Zod validation failed) |
| `AUTHENTICATION_ERROR` | 401 | Missing or invalid JWT token |
| `AUTHORIZATION_ERROR` | 403 | Insufficient permissions |
| `NOT_FOUND` | 404 | Resource not found |
| `CONFLICT` | 409 | Resource conflict (e.g., duplicate email) |
| `INTERNAL_SERVER_ERROR` | 500 | Unexpected server error |

### Example Error Responses

**403 Forbidden:**
```json
{
  "success": false,
  "error": {
    "code": "AUTHORIZATION_ERROR",
    "message": "Insufficient permissions"
  }
}
```

**404 Not Found:**
```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "Ticket not found"
  }
}
```

**400 Validation Error:**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": {
      "fieldErrors": {
        "email": ["Invalid email format"],
        "password": ["Password must be at least 8 characters"]
      }
    }
  }
}
```

---

## 📊 Logging

The application uses **Pino** for structured JSON logging, production-ready for log aggregation systems (ELK, CloudWatch, etc.).

### Log Levels

- **`info`** - Normal operations (requests, responses)
- **`warn`** - HTTP errors (4xx)
- **`error`** - Server errors (5xx) and unexpected exceptions

### Request Logging

Every HTTP request is logged with:

```json
{
  "level": 30,
  "time": 1768913969000,
  "msg": "HTTP POST /tickets completed with status 201",
  "requestId": "uuid-here",
  "timestamp": "2026-01-20T12:00:00.000Z",
  "req": {
    "id": "uuid-here",
    "method": "POST",
    "url": "/tickets",
    "headers": { /* secrets stripped */ },
    "query": {},
    "body": { "title": "...", "description": "..." }
  },
  "res": {
    "statusCode": 201
  },
  "responseTime": 45
}
```

### Error Logging

Errors are logged with full context:

```json
{
  "level": 40,
  "time": 1768913969000,
  "msg": "HTTP error",
  "timestamp": "2026-01-20T12:00:00.000Z",
  "statusCode": 403,
  "code": "AUTHORIZATION_ERROR",
  "message": "Insufficient permissions",
  "path": "/tickets/123/assign",
  "method": "POST",
  "stack": "Error: ..." // Only for unexpected errors
}
```

### Security

- ✅ **Authorization headers are stripped** from logs
- ✅ **Cookies are stripped** from logs
- ✅ **JWT secrets never logged**
- ✅ **Database URLs never logged**
- ✅ **Passwords never logged**

### Request ID Tracing

Every request gets a unique UUID (`requestId`) that appears in:
- Request logs
- Response logs
- Error logs

This enables **distributed tracing** across services.

---

## 🧪 Testing

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm test -- --watch

# Run tests with coverage
npm test -- --coverage
```

### Test Structure

Tests are located in the `tests/` directory:

- **`tests/auth.test.ts`** - Authentication flows (register, login, JWT validation)
- **`tests/rbac-and-tickets.test.ts`** - RBAC enforcement, ticket lifecycle, pagination, error handling

### Test Database

Tests use an **isolated test database** to avoid affecting development data:

```env
# .env.test (optional)
TEST_DATABASE_URL=postgresql://user:pass@localhost:5432/support_tickets_test
```

If `TEST_DATABASE_URL` is not set, tests will use the main `DATABASE_URL`.

### Test Coverage

The test suite covers:
- ✅ User registration and login
- ✅ JWT token generation and validation
- ✅ RBAC enforcement (USER vs ADMIN)
- ✅ Ticket CRUD operations
- ✅ Status transitions (OPEN → IN_PROGRESS → RESOLVED → CLOSED)
- ✅ Pagination and filtering
- ✅ Error responses (403, 404)
- ✅ Ownership rules

**Current Status:** All tests passing ✅

---

## 📁 Project Structure

```
Internal_Support_Ticket_System/
├── prisma/
│   ├── schema.prisma          # Database schema
│   ├── migrations/            # Migration files
│   └── seed.ts                # Database seeding script
├── src/
│   ├── app.ts                 # Express app configuration
│   ├── server.ts              # Server entry point
│   ├── config/
│   │   ├── env.ts             # Environment validation (Zod)
│   │   ├── index.ts            # Config object
│   │   ├── logger.ts           # Pino logger setup
│   │   └── database.ts         # Prisma client + connection
│   ├── middlewares/
│   │   ├── error.middleware.ts # Centralized error handling
│   │   ├── notFound.middleware.ts
│   │   └── rbac.middleware.ts  # Role-based access control
│   ├── modules/
│   │   ├── auth/              # Authentication module
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.repository.ts
│   │   │   ├── auth.routes.ts
│   │   │   ├── auth.middleware.ts
│   │   │   └── auth.validation.ts
│   │   ├── users/              # User management
│   │   ├── tickets/            # Ticket domain
│   │   │   ├── ticket.controller.ts
│   │   │   ├── ticket.service.ts
│   │   │   ├── ticket.routes.ts
│   │   │   ├── ticket.schemas.ts
│   │   │   └── ticket.types.ts
│   │   ├── comment/            # Comments (if implemented)
│   │   └── health/             # Health check endpoint
│   ├── db/
│   │   └── repositories/       # Repository layer
│   │       ├── user.repository.ts
│   │       └── ticket.repository.ts
│   └── utils/
│       └── httpErrors.ts       # Custom error classes
├── tests/                      # Integration tests
│   ├── setup-env.ts           # Test environment setup
│   ├── auth.test.ts
│   └── rbac-and-tickets.test.ts
├── .env                        # Environment variables (not committed)
├── .gitignore
├── jest.config.ts              # Jest configuration
├── tsconfig.json               # TypeScript configuration
├── package.json
└── README.md                   # This file
```

### Architecture Layers

1. **Routes** (`*.routes.ts`) - Define endpoints and middleware
2. **Controllers** (`*.controller.ts`) - Handle HTTP requests/responses, validate input
3. **Services** (`*.service.ts`) - Business logic, enforce rules
4. **Repositories** (`*.repository.ts`) - Database access only
5. **Models** (Prisma) - Database schema

---

## 🚀 Production Deployment

### Build for Production

```bash
# Compile TypeScript
npm run build

# Start production server
npm start
```

### Environment Variables

Ensure all required environment variables are set in your production environment:

```env
NODE_ENV=production
PORT=3000
DATABASE_URL=postgresql://...
JWT_ACCESS_SECRET=...
JWT_ACCESS_EXPIRES_IN=15m
```

### Security Checklist

- [ ] Use strong, randomly generated `JWT_ACCESS_SECRET` (min 32 characters)
- [ ] Use HTTPS (reverse proxy: nginx, Traefik, or cloud load balancer)
- [ ] Set `NODE_ENV=production` for optimized logging
- [ ] Configure CORS origins appropriately
- [ ] Use connection pooling for database
- [ ] Set up database backups
- [ ] Monitor logs (ELK stack, CloudWatch, etc.)
- [ ] Set up health check monitoring
- [ ] Use environment variable management (AWS Secrets Manager, etc.)

### Logging in Production

In production (`NODE_ENV=production`), logs are output as **pure JSON** (no pretty printing), ready for ingestion by:
- ELK Stack (Elasticsearch, Logstash, Kibana)
- AWS CloudWatch
- Google Cloud Logging
- Datadog
- Any JSON log aggregator

### Health Checks

The `/health` endpoint can be used for:
- Load balancer health checks
- Kubernetes liveness/readiness probes
- Monitoring systems

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow TypeScript strict mode
- Write tests for new features
- Follow existing code structure (Clean Architecture)
- Update documentation for API changes
- Ensure `npm run build` passes
- Ensure `npm test` passes

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## 📞 Support

For issues, questions, or contributions, please open an issue on the repository.

---

**Built with ❤️ using TypeScript, Express, Prisma, and PostgreSQL**
