# Phase 1: Project Foundation - Complete ✅

## Project Structure

```
src/
├── app.ts                    # Express app configuration
├── server.ts                 # HTTP server startup
├── config/
│   ├── env.ts               # Environment validation with Zod
│   ├── logger.ts            # Pino logger configuration
│   └── database.ts          # Prisma database connection
├── middlewares/
│   ├── error.middleware.ts  # Centralized error handling
│   └── notFound.middleware.ts # 404 handler
├── modules/
│   └── health/
│       ├── health.routes.ts  # Health check routes
│       └── health.controller.ts # Health check controller
├── utils/
│   └── httpErrors.ts        # HTTP error classes
└── types/
    └── index.ts             # Type definitions
```

## What's Included

✅ Node.js + TypeScript project setup  
✅ All required dependencies installed  
✅ Express app with security middleware (helmet, cors)  
✅ Environment variable validation using Zod  
✅ Structured logging with Pino  
✅ Centralized error handling middleware  
✅ Health check endpoint  
✅ Database connection setup (Prisma)  
✅ Clean separation: app.ts (configuration) + server.ts (startup)  

## How to Run the Server Locally

### Step 1: Create `.env` file

Create a `.env` file in the root directory with the following variables:

```env
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://user:password@localhost:5432/support_tickets?schema=public
JWT_ACCESS_SECRET=your-super-secret-access-token-key-change-in-production-min-32-chars
JWT_REFRESH_SECRET=your-super-secret-refresh-token-key-change-in-production-min-32-chars
```

**Important Notes:**
- Replace `user` and `password` with your PostgreSQL credentials
- Replace `localhost:5432` with your PostgreSQL host and port if different
- Replace `support_tickets` with your database name
- JWT secrets must be at least 32 characters long
- For production, use strong, randomly generated secrets

### Step 2: Set up PostgreSQL Database

Make sure PostgreSQL is running and create the database:

```bash
# Option 1: Using createdb command
createdb support_tickets

# Option 2: Using psql
psql -U postgres
CREATE DATABASE support_tickets;
\q
```

**Note:** For Phase 1, the database connection is set up but no Prisma schema/migrations are required yet. The server will attempt to connect but won't fail if the database doesn't exist (Prisma will handle this gracefully).

### Step 3: Start the Development Server

```bash
npm run dev
```

The server will:
- Validate all environment variables on startup
- Connect to the database
- Start on `http://localhost:3000` (or your configured PORT)

### Step 4: Test the Health Endpoint

In another terminal, test the health check:

```bash
curl http://localhost:3000/health
```

Expected response:
```json
{
  "status": "ok"
}
```

## Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Compile TypeScript to JavaScript
- `npm start` - Start production server (requires `npm run build` first)

## Environment Variables

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `NODE_ENV` | Yes | Environment mode | `development`, `production`, `test` |
| `PORT` | Yes | Server port | `3000` |
| `DATABASE_URL` | Yes | PostgreSQL connection string | `postgresql://user:pass@localhost:5432/db` |
| `JWT_ACCESS_SECRET` | Yes | JWT access token secret (min 32 chars) | `your-secret-here` |
| `JWT_REFRESH_SECRET` | Yes | JWT refresh token secret (min 32 chars) | `your-secret-here` |

## Troubleshooting

### Error: Environment validation failed
- Check that all required environment variables are set in `.env`
- Ensure JWT secrets are at least 32 characters long
- Verify DATABASE_URL format is correct

### Error: Cannot connect to database
- Ensure PostgreSQL is running
- Verify DATABASE_URL credentials are correct
- Check that the database exists

### Error: Port already in use
- Change the `PORT` in your `.env` file
- Or stop the process using port 3000

### TypeScript compilation errors
- Run `npm run build` to see detailed errors
- Ensure all dependencies are installed: `npm install`

## Next Steps (Future Phases)

Phase 1 is complete! The foundation is ready for:
- Phase 2: Authentication module
- Phase 3: User management
- Phase 4: Ticket system
- Phase 5: Comments system

The old module files (auth, user, ticket, comment) are preserved in the codebase but excluded from Phase 1 compilation. They can be integrated in future phases.

