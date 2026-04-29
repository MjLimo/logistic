# K&J Logistics API Documentation

## Overview
Production-ready logistics API built with Laravel 11 + Sanctum authentication. All responses follow a consistent JSON format.

---

## Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { /* response data */ }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error message (optional)"
}
```

### Paginated Response
```json
{
  "success": true,
  "message": "Orders retrieved successfully",
  "data": [ /* array of orders */ ],
  "pagination": {
    "current_page": 1,
    "per_page": 15,
    "total": 100,
    "last_page": 7
  }
}
```

---

## Authentication

### Login
- **URL:** `POST /api/login`
- **Auth:** None
- **Description:** Authenticate user and receive Sanctum token

**Request Body:**
```json
{
  "email": "admin@example.com",
  "password": "password"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": 1,
      "name": "Admin User",
      "email": "admin@example.com",
      "role": "admin"
    },
    "token": "1|abc123xyz..."
  }
}
```

### Logout
- **URL:** `POST /api/logout`
- **Auth:** Bearer Token (Sanctum)
- **Description:** Logout user and revoke token

**Response (200):**
```json
{
  "success": true,
  "message": "Logout successful"
}
```

---

## Orders Management (Admin Only)

### Create Order
- **URL:** `POST /api/orders`
- **Auth:** Bearer Token (Admin only)
- **Status Code:** 201 (Created)
- **Description:** Create a new shipment order

**Request Body:**
```json
{
  "sender": "John Smith",
  "receiver": "Jane Doe",
  "origin": "New York, NY",
  "destination": "Los Angeles, CA",
  "current_location": "New York, NY" (optional)
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Order created successfully",
  "data": {
    "id": 1,
    "tracking_number": "KJ-A1B2C3D4E5F6",
    "sender": "John Smith",
    "receiver": "Jane Doe",
    "origin": "New York, NY",
    "destination": "Los Angeles, CA",
    "status": "pending",
    "current_location": "New York, NY",
    "created_by": 1,
    "created_at": "2026-04-26T10:30:00Z",
    "updated_at": "2026-04-26T10:30:00Z"
  }
}
```

**Validation Errors (422):**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "sender": ["Sender name is required"],
    "receiver": ["Receiver name is required"]
  }
}
```

### List All Orders
- **URL:** `GET /api/orders`
- **Auth:** Bearer Token (Admin only)
- **Status Code:** 200
- **Description:** Get all orders with pagination and search

**Query Parameters:**
- `per_page` (int, default: 15) - Orders per page
- `search` (string) - Search by tracking_number

**Examples:**
```
GET /api/orders
GET /api/orders?per_page=20
GET /api/orders?search=KJ-A1B2C3
GET /api/orders?page=2&per_page=10&search=KJ
```

**Response (200):**
```json
{
  "success": true,
  "message": "Orders retrieved successfully",
  "data": [
    {
      "id": 1,
      "tracking_number": "KJ-A1B2C3D4E5F6",
      "sender": "John Smith",
      "receiver": "Jane Doe",
      "origin": "New York, NY",
      "destination": "Los Angeles, CA",
      "status": "pending",
      "current_location": "New York, NY",
      "created_by": 1,
      "created_at": "2026-04-26T10:30:00Z",
      "updated_at": "2026-04-26T10:30:00Z"
    }
  ],
  "pagination": {
    "current_page": 1,
    "per_page": 15,
    "total": 50,
    "last_page": 4
  }
}
```

### Get Single Order
- **URL:** `GET /api/orders/{id}`
- **Auth:** Bearer Token (Admin only)
- **Status Code:** 200 (Found) or 404 (Not Found)
- **Description:** Get a single order by ID

**Response (200):**
```json
{
  "success": true,
  "message": "Order retrieved successfully",
  "data": {
    "id": 1,
    "tracking_number": "KJ-A1B2C3D4E5F6",
    "sender": "John Smith",
    "receiver": "Jane Doe",
    "origin": "New York, NY",
    "destination": "Los Angeles, CA",
    "status": "pending",
    "current_location": "New York, NY",
    "created_by": 1,
    "created_at": "2026-04-26T10:30:00Z",
    "updated_at": "2026-04-26T10:30:00Z"
  }
}
```

**Response (404):**
```json
{
  "success": false,
  "message": "Order not found"
}
```

### Update Order Status
- **URL:** `PATCH /api/orders/{id}/status`
- **Auth:** Bearer Token (Admin only)
- **Status Code:** 200 (Updated) or 404 (Not Found)
- **Description:** Update order status and location

**Request Body:**
```json
{
  "status": "in_transit",
  "current_location": "Chicago, IL" (optional)
}
```

**Valid Statuses:** `pending`, `in_transit`, `delivered`

**Response (200):**
```json
{
  "success": true,
  "message": "Order status updated successfully",
  "data": {
    "id": 1,
    "tracking_number": "KJ-A1B2C3D4E5F6",
    "sender": "John Smith",
    "receiver": "Jane Doe",
    "origin": "New York, NY",
    "destination": "Los Angeles, CA",
    "status": "in_transit",
    "current_location": "Chicago, IL",
    "created_by": 1,
    "created_at": "2026-04-26T10:30:00Z",
    "updated_at": "2026-04-26T10:35:00Z"
  }
}
```

**Response (404):**
```json
{
  "success": false,
  "message": "Order not found"
}
```

---

## Public Tracking (No Authentication Required)

### Track Shipment
- **URL:** `GET /api/track/{tracking_number}`
- **Auth:** None (Public)
- **Status Code:** 200 (Found) or 404 (Not Found)
- **Description:** Track shipment by tracking number (for clients)

**Example:**
```
GET /api/track/KJ-A1B2C3D4E5F6
```

**Response (200):**
```json
{
  "success": true,
  "message": "Shipment tracked successfully",
  "data": {
    "tracking_number": "KJ-A1B2C3D4E5F6",
    "status": "in_transit",
    "sender": "John Smith",
    "receiver": "Jane Doe",
    "origin": "New York, NY",
    "destination": "Los Angeles, CA",
    "current_location": "Chicago, IL",
    "created_at": "2026-04-26T10:30:00Z",
    "updated_at": "2026-04-26T10:35:00Z"
  }
}
```

**Response (404):**
```json
{
  "success": false,
  "message": "Tracking number not found"
}
```

---

## HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200  | OK - Request successful |
| 201  | Created - Resource created successfully |
| 400  | Bad Request - Invalid request |
| 403  | Forbidden - Insufficient permissions |
| 404  | Not Found - Resource not found |
| 422  | Unprocessable Entity - Validation failed |
| 500  | Internal Server Error - Server error |

---

## Authorization

### Role-Based Access Control

**Admin Users (role = "admin"):**
- ✅ Create orders
- ✅ View all orders
- ✅ Update order status
- ✅ Track shipments

**Client Users (role = "client"):**
- ❌ Cannot create orders
- ❌ Cannot view all orders
- ❌ Cannot update order status
- ✅ Can track shipments (public endpoint)

---

## Headers

### Required
```
Authorization: Bearer {token}
Content-Type: application/json
Accept: application/json
```

---

## React Frontend Integration

### Example: Login
```javascript
const login = async (email, password) => {
  const response = await fetch('http://localhost:8000/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const result = await response.json();
  
  if (result.success) {
    localStorage.setItem('token', result.data.token);
    localStorage.setItem('user', JSON.stringify(result.data.user));
  }
  return result;
};
```

### Example: Create Order
```javascript
const createOrder = async (orderData) => {
  const token = localStorage.getItem('token');
  const response = await fetch('http://localhost:8000/api/orders', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(orderData)
  });
  return await response.json();
};
```

### Example: Track Shipment
```javascript
const trackShipment = async (trackingNumber) => {
  const response = await fetch(`http://localhost:8000/api/track/${trackingNumber}`);
  return await response.json();
};
```

---

## Error Handling

All endpoints return errors in the following format:

```json
{
  "success": false,
  "message": "User-friendly error message",
  "error": "Detailed technical error (if applicable)"
}
```

### Common Error Scenarios

**Unauthorized Access (403):**
```json
{
  "success": false,
  "message": "Unauthorized. Only administrators can access this resource."
}
```

**Invalid Token:**
```json
{
  "success": false,
  "message": "Unauthenticated."
}
```

**Validation Failed (422):**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "field_name": ["Error message"]
  }
}
```

---

## File Structure

```
backend/
├── app/
│   ├── Http/
│   │   ├── Controllers/Api/
│   │   │   └── OrderController.php       (Main controller)
│   │   ├── Requests/
│   │   │   ├── StoreOrderRequest.php     (Create validation)
│   │   │   └── UpdateOrderStatusRequest.php (Update validation)
│   │   └── Middleware/
│   │       └── AdminMiddleware.php       (Role protection)
│   └── Models/
│       ├── Order.php                     (Order model)
│       └── User.php                      (User model)
├── bootstrap/
│   └── app.php                           (Middleware registration)
└── routes/
    └── api.php                           (API routes)
```

---

## Database Schema

### Orders Table
```
id              - integer (primary key)
tracking_number - string (unique)
sender          - string
receiver        - string
origin          - string
destination     - string
status          - string (pending/in_transit/delivered)
current_location- string
created_by      - integer (foreign key to users)
created_at      - timestamp
updated_at      - timestamp
```

### Users Table
```
id              - integer (primary key)
name            - string
email           - string (unique)
password        - string (hashed)
role            - string (admin/client)
email_verified_at - timestamp (nullable)
created_at      - timestamp
updated_at      - timestamp
```

---

## Testing

### Using cURL

**Login:**
```bash
curl -X POST http://localhost:8000/api/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"password"}'
```

**Create Order:**
```bash
curl -X POST http://localhost:8000/api/orders \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "sender": "John Smith",
    "receiver": "Jane Doe",
    "origin": "New York, NY",
    "destination": "Los Angeles, CA"
  }'
```

**Track Shipment:**
```bash
curl http://localhost:8000/api/track/KJ-A1B2C3D4E5F6
```

---

## Best Practices

1. **Always include required headers** - Content-Type and Authorization
2. **Store token securely** - Use localStorage/sessionStorage (or HTTP-only cookies)
3. **Handle errors gracefully** - Check `success` field before processing data
4. **Respect pagination** - Use `per_page` and pagination info
5. **Validate input** - Server validates, but client should too
6. **Use proper HTTP methods** - GET, POST, PATCH as documented
7. **Cache tokens** - Reduce login requests

---

## Environment Variables

Set these in `.env`:
```
APP_NAME="K&J Logistics"
APP_ENV=production
APP_DEBUG=false
APP_KEY=base64:...

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=logistics
DB_USERNAME=root
DB_PASSWORD=

SANCTUM_STATEFUL_DOMAINS=localhost:3000,localhost:5173
SESSION_DOMAIN=localhost
```

---

**Last Updated:** April 26, 2026
**API Version:** 1.0
