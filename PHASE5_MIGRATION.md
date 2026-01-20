# Phase 5: Ticket Domain Migration Instructions

## Prerequisites

1. PostgreSQL must be running
2. Database `support_tickets` must exist
3. User table must exist (from Phase 2)

## Migration Steps

### Step 1: Run Prisma Migration

```bash
npm run prisma:migrate
```

When prompted for migration name, enter: `add_ticket_model`

This will:
- Create the `tickets` table
- Create the `TicketStatus` enum
- Add foreign key relationships to `users` table
- Create indexes on:
  - `status`
  - `created_by`
  - `assigned_to`
  - `created_at`

### Step 2: Verify Migration

```bash
# Option 1: Using Prisma Studio
npm run prisma:studio

# Option 2: Using psql
psql -U $(whoami) -d support_tickets
\dt
\d tickets
SELECT * FROM tickets;
\q
```

### Step 3: Verify Schema

The migration should create:

**Enum:**
- `TicketStatus` with values: OPEN, IN_PROGRESS, RESOLVED, CLOSED

**Table: tickets**
- `id` (UUID, primary key)
- `title` (VARCHAR 200)
- `description` (TEXT)
- `status` (TicketStatus enum, default: OPEN)
- `created_by` (FK to users.id)
- `assigned_to` (FK to users.id, nullable)
- `created_at` (timestamp)
- `updated_at` (timestamp)

**Indexes:**
- Primary key on `id`
- Index on `status`
- Index on `created_by`
- Index on `assigned_to`
- Index on `created_at`

**Foreign Keys:**
- `created_by` → `users.id` (CASCADE on delete)
- `assigned_to` → `users.id` (SET NULL on delete)

## Troubleshooting

### Error: Foreign key constraint fails
- Ensure User table exists and has data
- Check that user IDs in test data are valid UUIDs

### Error: Enum already exists
- The enum might have been created in a previous migration
- Check existing migrations: `ls prisma/migrations/`

### Error: Table already exists
- Run `npx prisma migrate reset` to start fresh (WARNING: deletes all data)
- Or manually drop: `DROP TABLE tickets CASCADE;`

## Rollback (if needed)

```bash
npx prisma migrate reset
```

**Warning:** This will delete all data in the database!

## Verification Query

After migration, run this to verify structure:

```sql
SELECT 
  column_name, 
  data_type, 
  is_nullable,
  column_default
FROM information_schema.columns
WHERE table_name = 'tickets'
ORDER BY ordinal_position;
```

