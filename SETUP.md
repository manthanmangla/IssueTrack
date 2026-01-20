# Setup Instructions

## Quick Start

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Create `.env` file**:
   Copy the following into a `.env` file in the root directory:
   ```env
   NODE_ENV=development
   PORT=3000
   DATABASE_URL=postgresql://user:password@localhost:5432/support_tickets?schema=public
   JWT_ACCESS_SECRET=your-super-secret-access-token-key-change-in-production-min-32-chars
   JWT_REFRESH_SECRET=your-super-secret-refresh-token-key-change-in-production-min-32-chars
   JWT_ACCESS_EXPIRES_IN=15m
   JWT_REFRESH_EXPIRES_IN=7d
   BCRYPT_ROUNDS=12
   DEFAULT_PAGE_SIZE=20
   MAX_PAGE_SIZE=100
   ```

   **Important**: Replace the JWT secrets with strong, random strings (at least 32 characters each).

3. **Set up PostgreSQL database**:
   ```bash
   # Create database (if not exists)
   createdb support_tickets
   
   # Or using psql:
   # psql -U postgres
   # CREATE DATABASE support_tickets;
   ```

4. **Run Prisma migrations**:
   ```bash
   npm run prisma:generate
   npm run prisma:migrate
   ```

5. **Seed the database** (optional):
   ```bash
   npm run prisma:seed
   ```

6. **Start the server**:
   ```bash
   npm run dev
   ```

The server will start on `http://localhost:3000` (or the port specified in your `.env` file).

## Testing the API

Once the server is running, you can test it:

1. **Health check**:
   ```bash
   curl http://localhost:3000/health
   ```

2. **Register a user**:
   ```bash
   curl -X POST http://localhost:3000/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{
       "email": "test@example.com",
       "password": "Test123!",
       "firstName": "Test",
       "lastName": "User"
     }'
   ```

3. **Login**:
   ```bash
   curl -X POST http://localhost:3000/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{
       "email": "test@example.com",
       "password": "Test123!"
     }'
   ```

## Seeded Accounts

After running the seed script, you can use:

- **Admin**: `admin@example.com` / `Admin123!`
- **User 1**: `user1@example.com` / `User123!`
- **User 2**: `user2@example.com` / `User123!`

## Troubleshooting

### Database Connection Issues

- Ensure PostgreSQL is running
- Verify the `DATABASE_URL` in your `.env` file is correct
- Check that the database exists

### Port Already in Use

- Change the `PORT` in your `.env` file
- Or stop the process using the port

### Prisma Client Not Generated

- Run `npm run prisma:generate` manually

### TypeScript Errors

- Ensure all dependencies are installed: `npm install`
- Run `npm run build` to check for compilation errors

