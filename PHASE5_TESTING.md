# Phase 5: Ticket Domain Testing Guide

## Prerequisites

1. **Run Migration:**
   ```bash
   npm run prisma:migrate
   ```

2. **Get Authentication Tokens:**
   - USER token: From login/register endpoint
   - ADMIN token: From login/register with ADMIN role

3. **Server Running:**
   ```bash
   npm run dev
   ```

## API Endpoints

### 1. Create Ticket

**POST** `/tickets` (USER only)

```bash
curl -X POST http://localhost:3000/tickets \
  -H "Authorization: Bearer {USER_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Unable to access dashboard",
    "description": "I am unable to log in to the dashboard. Getting a 403 error."
  }'
```

**Response (201):**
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
      "updatedAt": "2024-01-01T00:00:00.000Z",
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

**Validation Errors:**
- Title too long (>200 chars): 400
- Missing title: 400
- Missing description: 400

---

### 2. List Tickets

**GET** `/tickets` (USER + ADMIN)

**USER Behavior:** Only sees own tickets  
**ADMIN Behavior:** Sees all tickets

```bash
# USER - sees only own tickets
curl -X GET "http://localhost:3000/tickets?page=1&limit=20" \
  -H "Authorization: Bearer {USER_TOKEN}"

# ADMIN - sees all tickets
curl -X GET "http://localhost:3000/tickets?page=1&limit=20" \
  -H "Authorization: Bearer {ADMIN_TOKEN}"

# With filters
curl -X GET "http://localhost:3000/tickets?status=OPEN&assignedToId=null&page=1&limit=10" \
  -H "Authorization: Bearer {ADMIN_TOKEN}"
```

**Query Parameters:**
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 20, max: 100)
- `status` - Filter by status (OPEN, IN_PROGRESS, RESOLVED, CLOSED)
- `assignedToId` - Filter by assignee (UUID or "null" for unassigned)

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid-here",
      "title": "Ticket title",
      "description": "Description",
      "status": "OPEN",
      "createdById": "user-uuid",
      "assignedToId": null,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z",
      "createdBy": { "id": "...", "email": "...", "role": "USER" },
      "assignedTo": null
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 1,
    "totalPages": 1
  }
}
```

---

### 3. Get Ticket by ID

**GET** `/tickets/:id` (USER + ADMIN)

**USER Behavior:** Can only view own tickets  
**ADMIN Behavior:** Can view all tickets

```bash
curl -X GET http://localhost:3000/tickets/{ticket-id} \
  -H "Authorization: Bearer {USER_TOKEN}"
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "ticket": {
      "id": "uuid-here",
      "title": "Ticket title",
      "description": "Description",
      "status": "OPEN",
      "createdById": "user-uuid",
      "assignedToId": null,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z",
      "createdBy": { "id": "...", "email": "...", "role": "USER" },
      "assignedTo": null
    }
  }
}
```

**Error Cases:**
- Invalid UUID: 400 Validation Error
- Ticket not found: 404 Not Found
- USER trying to view other's ticket: 403 Forbidden

---

### 4. Assign Ticket (ADMIN only)

**POST** `/tickets/:id/assign`

Assigns ticket to a user and sets status to IN_PROGRESS.

```bash
curl -X POST http://localhost:3000/tickets/{ticket-id}/assign \
  -H "Authorization: Bearer {ADMIN_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "assignedToId": "user-uuid"
  }'
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "ticket": {
      "id": "uuid-here",
      "status": "IN_PROGRESS",
      "assignedToId": "user-uuid",
      "assignedTo": {
        "id": "user-uuid",
        "email": "assignee@example.com",
        "role": "USER"
      }
    }
  },
  "message": "Ticket assigned successfully"
}
```

**Error Cases:**
- USER token: 403 Forbidden
- Invalid ticket ID: 404 Not Found
- Invalid assignee ID: 404 Not Found (user)

---

### 5. Resolve Ticket (ADMIN only)

**POST** `/tickets/:id/resolve`

Sets ticket status to RESOLVED.

```bash
curl -X POST http://localhost:3000/tickets/{ticket-id}/resolve \
  -H "Authorization: Bearer {ADMIN_TOKEN}"
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "ticket": {
      "id": "uuid-here",
      "status": "RESOLVED"
    }
  },
  "message": "Ticket resolved successfully"
}
```

**Error Cases:**
- USER token: 403 Forbidden
- Invalid ticket ID: 404 Not Found

---

### 6. Close Ticket (ADMIN only)

**POST** `/tickets/:id/close`

Sets ticket status to CLOSED.

```bash
curl -X POST http://localhost:3000/tickets/{ticket-id}/close \
  -H "Authorization: Bearer {ADMIN_TOKEN}"
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "ticket": {
      "id": "uuid-here",
      "status": "CLOSED"
    }
  },
  "message": "Ticket closed successfully"
}
```

**Error Cases:**
- USER token: 403 Forbidden
- Invalid ticket ID: 404 Not Found

---

## Complete Test Flow

### Step 1: Create Tickets as USER
```bash
# Create ticket 1
curl -X POST http://localhost:3000/tickets \
  -H "Authorization: Bearer {USER_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{"title":"Ticket 1","description":"Description 1"}'

# Create ticket 2
curl -X POST http://localhost:3000/tickets \
  -H "Authorization: Bearer {USER_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{"title":"Ticket 2","description":"Description 2"}'
```

### Step 2: List Tickets as USER
```bash
# Should only see own tickets
curl -X GET "http://localhost:3000/tickets" \
  -H "Authorization: Bearer {USER_TOKEN}"
```

### Step 3: List Tickets as ADMIN
```bash
# Should see all tickets
curl -X GET "http://localhost:3000/tickets" \
  -H "Authorization: Bearer {ADMIN_TOKEN}"
```

### Step 4: Assign Ticket as ADMIN
```bash
# Assign ticket to a user
curl -X POST http://localhost:3000/tickets/{ticket-id}/assign \
  -H "Authorization: Bearer {ADMIN_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{"assignedToId":"user-uuid"}'
```

### Step 5: Resolve Ticket as ADMIN
```bash
curl -X POST http://localhost:3000/tickets/{ticket-id}/resolve \
  -H "Authorization: Bearer {ADMIN_TOKEN}"
```

### Step 6: Close Ticket as ADMIN
```bash
curl -X POST http://localhost:3000/tickets/{ticket-id}/close \
  -H "Authorization: Bearer {ADMIN_TOKEN}"
```

---

## Ownership Rules Verification

### USER Cannot Access Other's Tickets

```bash
# USER tries to view ticket created by another user
curl -X GET http://localhost:3000/tickets/{other-user-ticket-id} \
  -H "Authorization: Bearer {USER_TOKEN}"

# Expected: 403 Forbidden
```

### ADMIN Can Access All Tickets

```bash
# ADMIN views any ticket
curl -X GET http://localhost:3000/tickets/{any-ticket-id} \
  -H "Authorization: Bearer {ADMIN_TOKEN}"

# Expected: 200 OK
```

---

## Filtering Examples

### Filter by Status
```bash
curl -X GET "http://localhost:3000/tickets?status=OPEN" \
  -H "Authorization: Bearer {ADMIN_TOKEN}"
```

### Filter by Assigned User
```bash
curl -X GET "http://localhost:3000/tickets?assignedToId=user-uuid" \
  -H "Authorization: Bearer {ADMIN_TOKEN}"
```

### Filter Unassigned Tickets
```bash
curl -X GET "http://localhost:3000/tickets?assignedToId=null" \
  -H "Authorization: Bearer {ADMIN_TOKEN}"
```

### Combined Filters
```bash
curl -X GET "http://localhost:3000/tickets?status=OPEN&assignedToId=null&page=1&limit=10" \
  -H "Authorization: Bearer {ADMIN_TOKEN}"
```

---

## Pagination Examples

### Default Pagination
```bash
curl -X GET "http://localhost:3000/tickets" \
  -H "Authorization: Bearer {USER_TOKEN}"
# Default: page=1, limit=20
```

### Custom Pagination
```bash
curl -X GET "http://localhost:3000/tickets?page=2&limit=10" \
  -H "Authorization: Bearer {USER_TOKEN}"
```

### Max Limit Enforcement
```bash
curl -X GET "http://localhost:3000/tickets?limit=200" \
  -H "Authorization: Bearer {USER_TOKEN}"
# Will be capped at 100
```

---

## Error Responses

### 400 Validation Error
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": [
      {
        "field": "title",
        "message": "Title cannot exceed 200 characters"
      }
    ]
  }
}
```

### 403 Forbidden (Ownership)
```json
{
  "success": false,
  "error": {
    "code": "AUTHORIZATION_ERROR",
    "message": "You do not have permission to view this ticket"
  }
}
```

### 404 Not Found
```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "Ticket not found"
  }
}
```

