# Phase 4: RBAC Testing Guide

## RBAC Implementation Complete ✅

### What Was Implemented

1. **RBAC Middleware** (`src/middlewares/rbac.middleware.ts`)
   - `requireRole(...allowedRoles)` function
   - Checks `req.user.role` against allowed roles
   - Returns 401 if not authenticated
   - Returns 403 if role not allowed

2. **User Routes** (`src/modules/users/user.routes.ts`)
   - `GET /users` → ADMIN only
   - `GET /users/:id` → ADMIN only
   - `POST /users` → Open (temporarily)

3. **Ticket Routes** (`src/modules/ticket/ticket.routes.ts`)
   - `POST /tickets` → USER
   - `GET /tickets` → USER + ADMIN
   - `GET /tickets/:id` → USER + ADMIN
   - `POST /tickets/:id/assign` → ADMIN
   - `POST /tickets/:id/close` → ADMIN

## Testing RBAC

### Prerequisites

1. **Get Access Token** (from Phase 3 authentication)
   - Register/Login to get JWT token
   - Token contains user role in payload

2. **Test with Different Roles**
   - USER token: Can access user-level routes
   - ADMIN token: Can access all routes

### Test Commands

#### 1. Test User Routes (ADMIN Only)

**With ADMIN Token:**
```bash
# List users (should work)
curl -X GET http://localhost:3000/users \
  -H "Authorization: Bearer {ADMIN_TOKEN}"

# Get user by ID (should work)
curl -X GET http://localhost:3000/users/{user-id} \
  -H "Authorization: Bearer {ADMIN_TOKEN}"
```

**With USER Token:**
```bash
# List users (should return 403)
curl -X GET http://localhost:3000/users \
  -H "Authorization: Bearer {USER_TOKEN}"

# Expected response:
# {
#   "success": false,
#   "error": {
#     "code": "AUTHORIZATION_ERROR",
#     "message": "Insufficient permissions"
#   }
# }
```

#### 2. Test Ticket Routes

**With USER Token:**
```bash
# Create ticket (should work)
curl -X POST http://localhost:3000/tickets \
  -H "Authorization: Bearer {USER_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Ticket",
    "description": "Test description",
    "priority": "MEDIUM"
  }'

# List tickets (should work)
curl -X GET http://localhost:3000/tickets \
  -H "Authorization: Bearer {USER_TOKEN}"

# Get ticket by ID (should work)
curl -X GET http://localhost:3000/tickets/{ticket-id} \
  -H "Authorization: Bearer {USER_TOKEN}"

# Assign ticket (should return 403)
curl -X POST http://localhost:3000/tickets/{ticket-id}/assign \
  -H "Authorization: Bearer {USER_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{"assignedToId": "user-id"}'

# Close ticket (should return 403)
curl -X POST http://localhost:3000/tickets/{ticket-id}/close \
  -H "Authorization: Bearer {USER_TOKEN}"
```

**With ADMIN Token:**
```bash
# All ticket routes should work
curl -X GET http://localhost:3000/tickets \
  -H "Authorization: Bearer {ADMIN_TOKEN}"

# Assign ticket (should work)
curl -X POST http://localhost:3000/tickets/{ticket-id}/assign \
  -H "Authorization: Bearer {ADMIN_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{"assignedToId": "user-id"}'

# Close ticket (should work)
curl -X POST http://localhost:3000/tickets/{ticket-id}/close \
  -H "Authorization: Bearer {ADMIN_TOKEN}"
```

#### 3. Test Without Authentication

```bash
# Should return 401
curl -X GET http://localhost:3000/users

# Expected response:
# {
#   "success": false,
#   "error": {
#     "code": "AUTHENTICATION_ERROR",
#     "message": "Authorization header missing or invalid"
#   }
# }
```

## Expected Error Responses

### 401 Unauthorized (No Token)
```json
{
  "success": false,
  "error": {
    "code": "AUTHENTICATION_ERROR",
    "message": "Authorization header missing or invalid"
  }
}
```

### 401 Unauthorized (Invalid Token)
```json
{
  "success": false,
  "error": {
    "code": "AUTHENTICATION_ERROR",
    "message": "Invalid access token"
  }
}
```

### 403 Forbidden (Wrong Role)
```json
{
  "success": false,
  "error": {
    "code": "AUTHORIZATION_ERROR",
    "message": "Insufficient permissions"
  }
}
```

## Verification Checklist

- [ ] USER token cannot access `/users` (403)
- [ ] USER token cannot access `/users/:id` (403)
- [ ] ADMIN token can access `/users` (200)
- [ ] ADMIN token can access `/users/:id` (200)
- [ ] USER token can create tickets (201)
- [ ] USER token can list tickets (200)
- [ ] USER token cannot assign tickets (403)
- [ ] USER token cannot close tickets (403)
- [ ] ADMIN token can assign tickets (200)
- [ ] ADMIN token can close tickets (200)
- [ ] Missing token returns 401
- [ ] Invalid token returns 401

## Notes

- **RBAC is enforced at route level** - no role checks in controllers
- **Controllers assume authorization passed** - clean separation
- **Error messages are generic** - no information leakage
- **All routes require authentication first** - then RBAC applies

