# Database Migration Setup Guide

## Issue: PostgreSQL Not Running

The migration failed because PostgreSQL is not running on your system.

## Solutions

### Option 1: Start PostgreSQL (if installed via Homebrew)

```bash
# Start PostgreSQL service
brew services start postgresql@14
# OR
brew services start postgresql@15
# OR
brew services start postgresql@16

# Check if it's running
brew services list | grep postgresql
```

### Option 2: Install PostgreSQL (if not installed)

**Using Homebrew:**
```bash
# Install PostgreSQL
brew install postgresql@14
# OR
brew install postgresql@15

# Start the service
brew services start postgresql@14
```

### Option 3: Use Docker (Alternative)

If you have Docker installed:

```bash
# Run PostgreSQL in Docker
docker run --name postgres-support \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=support_tickets \
  -p 5432:5432 \
  -d postgres:14

# Wait a few seconds for it to start, then run migration
sleep 5
npm run prisma:migrate
```

### Option 4: Use Cloud Database (Alternative)

You can use a cloud PostgreSQL service like:
- Supabase (free tier)
- Neon (free tier)
- Railway (free tier)

Update your `.env` file with the cloud database URL.

---

## After PostgreSQL is Running

### Step 1: Create Database (if needed)

```bash
# Using psql (if available)
psql -U postgres
CREATE DATABASE support_tickets;
\q

# OR using createdb (if available)
createdb support_tickets
```

### Step 2: Update .env File

Make sure your `.env` file has the correct DATABASE_URL:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/support_tickets?schema=public
```

Adjust username, password, and database name as needed.

### Step 3: Run Migration

```bash
npm run prisma:migrate
```

---

## Verify Migration Success

After migration, you should see:
- A new folder: `prisma/migrations/`
- Migration files created
- Success message from Prisma

Then test the endpoints:
```bash
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","passwordHash":"test123"}'
```

---

## Quick Check Commands

```bash
# Check if PostgreSQL is running
pg_isready -h localhost -p 5432

# Check PostgreSQL version
psql --version

# List running services (Homebrew)
brew services list
```

