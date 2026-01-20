# Phase 2: Database Migration Instructions

## Prerequisites

1. PostgreSQL must be running
2. Database must exist (create it if needed)
3. `.env` file must have correct `DATABASE_URL`

## Migration Steps

### Step 1: Create the database (if not exists)

```bash
# Using createdb command
createdb support_tickets

# Or using psql
psql -U postgres
CREATE DATABASE support_tickets;
\q
```

### Step 2: Run Prisma Migration

```bash
npm run prisma:migrate
```

This will:
- Create a new migration file in `prisma/migrations/`
- Apply the migration to your database
- Create the `users` table with:
  - `id` (UUID, primary key)
  - `email` (unique, indexed, lowercase)
  - `password_hash` (string)
  - `role` (enum: USER, ADMIN)
  - `created_at` (timestamp)
  - `updated_at` (timestamp)

### Step 3: Verify Migration

```bash
# Option 1: Using Prisma Studio
npm run prisma:studio

# Option 2: Using psql
psql -U postgres -d support_tickets
\dt
SELECT * FROM users;
\q
```

## Migration Rollback (if needed)

If you need to rollback the migration:

```bash
npx prisma migrate reset
```

**Warning:** This will delete all data in the database!

## Schema Overview

The `User` model includes:
- **id**: UUID primary key (auto-generated)
- **email**: Unique, indexed, automatically lowercased
- **password_hash**: String field (hashing logic comes in later phase)
- **role**: Enum (USER or ADMIN), defaults to USER
- **created_at**: Auto-managed by Prisma
- **updated_at**: Auto-managed by Prisma

## Troubleshooting

### Error: Database connection failed
- Check PostgreSQL is running: `pg_isready`
- Verify `DATABASE_URL` in `.env` is correct
- Ensure database exists

### Error: Migration already applied
- Check `prisma/migrations/` folder
- Use `npx prisma migrate status` to see migration state

### Error: Table already exists
- Run `npx prisma migrate reset` to start fresh (WARNING: deletes data)
- Or manually drop the table: `DROP TABLE users;`

