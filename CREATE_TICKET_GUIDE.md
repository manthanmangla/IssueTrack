# How to Create a Ticket

## Prerequisites

1. **Server is running** ✅
2. **Database migration applied** ✅ (tickets table exists)
3. **JWT Authentication Token** (required)

## Step 1: Get Authentication Token

You need a JWT token with USER role. If authentication (Phase 3) is not implemented yet, you have two options:

### Option A: Use Existing User (if auth exists)
```bash
# Login to get token
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "your_password"
  }'
```

### Option B: Create Ticket Directly in Database (for testing)
```bash
# Get a user ID first
psql -U $(whoami) -d support_tickets -c "SELECT id FROM users LIMIT 1;"

# Insert ticket directly
psql -U $(whoami) -d support_tickets -c "
INSERT INTO tickets (id, title, description, status, created_by, created_at, updated_at)
VALUES (
  gen_random_uuid()::text,
  'Test Ticket',
  'This is a test ticket description',
  'OPEN',
  'd101a573-0897-4a7d-821f-2acd8d22c450',
  NOW(),
  NOW()
);
"
```

## Step 2: Create Ticket via API

Once you have a JWT token:

```bash
curl -X POST http://localhost:3000/tickets \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Unable to access dashboard",
    "description": "I am unable to log in to the dashboard. Getting a 403 error."
  }'
```

**Expected Response (201):**
```json
{
  "success": true,
  "data": {
    "ticket": {
      "id": "uuid-here",
      "title": "Unable to access dashboard",
      "description": "I am unable to log in to the dashboard. Getting a 403 error.",
      "status": "OPEN",
      "createdById": "user-uuid",
      "assignedToId": null,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  }
}
```

## Quick Test (Direct Database Insert)

If you want to quickly add a ticket for testing without authentication:

```bash
/opt/homebrew/opt/postgresql@14/bin/psql -U $(whoami) -d support_tickets << 'EOF'
INSERT INTO tickets (id, title, description, status, created_by, created_at, updated_at)
VALUES (
  gen_random_uuid()::text,
  'Test Ticket - API Issue',
  'Testing ticket creation functionality',
  'OPEN',
  'd101a573-0897-4a7d-821f-2acd8d22c450',
  NOW(),
  NOW()
) RETURNING id, title, status;
EOF
```

