# Phase 2: API Testing Guide

## Prerequisites

1. **Run the migration first:**
   ```bash
   npm run prisma:migrate
   ```

2. **Start the server:**
   ```bash
   npm run dev
   ```

3. **Server should be running on:** `http://localhost:3000`

## API Endpoints

### 1. Create User

**POST** `/users`

Creates a new user. Email is automatically lowercased.

```bash
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "passwordHash": "hashed_password_here",
    "role": "USER"
  }'
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid-here",
      "email": "user@example.com",
      "passwordHash": "hashed_password_here",
      "role": "USER",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  }
}
```

**Example with ADMIN role:**
```bash
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "passwordHash": "hashed_password_here",
    "role": "ADMIN"
  }'
```

**Error cases:**
- Duplicate email (409 Conflict)
- Invalid email format (400 Validation Error)
- Missing required fields (400 Validation Error)

---

### 2. List Users (Paginated)

**GET** `/users?page=1&limit=20`

Returns a paginated list of users.

```bash
# Default pagination (page=1, limit=20)
curl http://localhost:3000/users

# Custom pagination
curl "http://localhost:3000/users?page=1&limit=10"

# Second page
curl "http://localhost:3000/users?page=2&limit=20"
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid-here",
      "email": "user@example.com",
      "passwordHash": "hashed_password_here",
      "role": "USER",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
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

**Pagination rules:**
- `page`: Must be positive integer (default: 1)
- `limit`: Must be between 1-100 (default: 20)
- Invalid values return validation errors

---

### 3. Get User by ID

**GET** `/users/:id`

Returns a single user by UUID.

```bash
# Replace {user-id} with actual UUID from create response
curl http://localhost:3000/users/{user-id}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid-here",
      "email": "user@example.com",
      "passwordHash": "hashed_password_here",
      "role": "USER",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  }
}
```

**Error cases:**
- Invalid UUID format (400 Validation Error)
- User not found (404 Not Found)

---

## Complete Test Flow

### Step 1: Create a user
```bash
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "passwordHash": "test_hash_123",
    "role": "USER"
  }'
```

**Save the `id` from the response for next steps.**

### Step 2: List all users
```bash
curl http://localhost:3000/users
```

### Step 3: Get user by ID
```bash
# Replace {id} with the UUID from step 1
curl http://localhost:3000/users/{id}
```

### Step 4: Test pagination
```bash
# Create multiple users first, then test pagination
curl "http://localhost:3000/users?page=1&limit=5"
```

### Step 5: Test error cases

**Duplicate email:**
```bash
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "passwordHash": "another_hash",
    "role": "USER"
  }'
```

**Invalid email:**
```bash
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{
    "email": "not-an-email",
    "passwordHash": "test_hash",
    "role": "USER"
  }'
```

**Invalid UUID:**
```bash
curl http://localhost:3000/users/invalid-uuid
```

**Limit too high:**
```bash
curl "http://localhost:3000/users?limit=200"
```

---

## Validation Rules

### Email
- Must be valid email format
- Automatically lowercased
- Maximum 255 characters
- Must be unique

### Password Hash
- Required field
- Maximum 255 characters
- (Hashing logic comes in later phase)

### Role
- Optional (defaults to USER)
- Must be either "USER" or "ADMIN"
- Case-sensitive enum

### Pagination
- `page`: Positive integer, minimum 1
- `limit`: Positive integer, minimum 1, maximum 100
- Invalid values return validation errors

---

## Expected Error Responses

### Validation Error (400)
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": [
      {
        "field": "email",
        "message": "Invalid email format"
      }
    ]
  }
}
```

### Conflict Error (409)
```json
{
  "success": false,
  "error": {
    "code": "CONFLICT",
    "message": "User with this email already exists"
  }
}
```

### Not Found Error (404)
```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "User not found"
  }
}
```

---

## Notes

- **No authentication required** (Phase 2)
- **Email is automatically lowercased** in repository
- **Pagination defaults** to page=1, limit=20
- **All timestamps** are in ISO 8601 format (UTC)
- **UUIDs** are auto-generated by Prisma

