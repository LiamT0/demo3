# BidWise API Documentation

## Overview
This document outlines the REST API endpoints for BidWise. These can be implemented using Netlify Functions, Supabase Edge Functions, or Express.js.

## Base URL
```
Development: http://localhost:8888/.netlify/functions
Production: https://bidwise.netlify.app/.netlify/functions
```

## Authentication
All endpoints require authentication using JWT tokens (implement with Clerk, Supabase Auth, or Firebase Auth).

```javascript
headers: {
  'Authorization': 'Bearer <token>',
  'Content-Type': 'application/json'
}
```

---

## Vendors Endpoints

### GET /vendors
Retrieve all vendors with optional filtering.

**Query Parameters:**
- `location` (optional): Filter by location (A, B, or C)
- `category` (optional): Filter by category
- `preferred` (optional): Filter by preferred status (true/false)
- `search` (optional): Search by name or category

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Precision Landscaping Co.",
      "category": "Landscaping",
      "location": "A",
      "phone": "(555) 123-4567",
      "email": "info@precisionland.com",
      "preferred": true,
      "rating": 4.8,
      "completedProjects": 23
    }
  ]
}
```

### GET /vendors/:id
Retrieve a specific vendor by ID.

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Precision Landscaping Co.",
    "category": "Landscaping",
    "location": "A",
    "phone": "(555) 123-4567",
    "email": "info@precisionland.com",
    "address": "123 Garden Ave, City, ST 12345",
    "preferred": true,
    "rating": 4.8,
    "completedProjects": 23,
    "notes": "Fast response time, excellent quality",
    "createdAt": "2024-01-01T00:00:00Z"
  }
}
```

### POST /vendors
Create a new vendor.

**Request Body:**
```json
{
  "name": "New Vendor Co.",
  "category": "Electrical",
  "location": "B",
  "phone": "(555) 999-0000",
  "email": "contact@newvendor.com",
  "address": "456 Service Road",
  "preferred": false
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 6,
    "name": "New Vendor Co.",
    ...
  }
}
```

### PUT /vendors/:id
Update an existing vendor.

**Request Body:**
```json
{
  "preferred": true,
  "rating": 4.5
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 6,
    "name": "New Vendor Co.",
    "preferred": true,
    "rating": 4.5,
    ...
  }
}
```

### DELETE /vendors/:id
Delete a vendor.

**Response:**
```json
{
  "success": true,
  "message": "Vendor deleted successfully"
}
```

---

## Projects Endpoints

### GET /projects
Retrieve all projects with optional filtering.

**Query Parameters:**
- `location` (optional): Filter by location
- `status` (optional): Filter by status (open, in_progress, completed)
- `assignedVendor` (optional): Filter by assigned vendor ID

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "title": "Pool Deck Renovation",
      "location": "A",
      "status": "in_progress",
      "assignedVendor": {
        "id": 1,
        "name": "Precision Landscaping Co."
      },
      "timeline": "2 weeks",
      "budget": "$8,500",
      "updates": [
        {
          "id": 1,
          "text": "Materials ordered",
          "createdAt": "2024-01-15T10:30:00Z"
        }
      ],
      "createdAt": "2024-01-15T00:00:00Z"
    }
  ]
}
```

### GET /projects/:id
Retrieve a specific project with all details.

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Pool Deck Renovation",
    "description": "Complete renovation of pool deck area",
    "location": "A",
    "status": "in_progress",
    "assignedVendor": {
      "id": 1,
      "name": "Precision Landscaping Co.",
      "phone": "(555) 123-4567"
    },
    "timeline": "2 weeks",
    "budget": "$8,500",
    "updates": [...],
    "attachments": [],
    "createdBy": {
      "id": 1,
      "name": "John Admin"
    },
    "createdAt": "2024-01-15T00:00:00Z"
  }
}
```

### POST /projects
Create a new project.

**Request Body:**
```json
{
  "title": "Roof Repair",
  "description": "Fix leaking roof sections",
  "location": "C",
  "status": "open",
  "timeline": "1 week",
  "budget": "$5,000"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 4,
    "title": "Roof Repair",
    ...
  }
}
```

### PUT /projects/:id
Update a project.

**Request Body:**
```json
{
  "status": "in_progress",
  "assignedVendorId": 2
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 4,
    "status": "in_progress",
    ...
  }
}
```

### POST /projects/:id/updates
Add an update to a project.

**Request Body:**
```json
{
  "updateText": "Started foundation work"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 10,
    "projectId": 4,
    "updateText": "Started foundation work",
    "createdAt": "2024-01-30T14:20:00Z"
  }
}
```

---

## Bidding Endpoints

### POST /bids/send-requests
Send bid requests to multiple vendors for a project.

**Request Body:**
```json
{
  "projectId": 3,
  "vendorIds": [1, 2, 5],
  "message": "We need quotes for building exterior painting",
  "dueDate": "2024-02-15"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "requestsSent": 3,
    "bidRequestIds": [1, 2, 3]
  }
}
```

### GET /bids/project/:projectId
Get all bid requests and responses for a project.

**Response:**
```json
{
  "success": true,
  "data": {
    "projectId": 3,
    "projectTitle": "Building Exterior Painting",
    "bids": [
      {
        "id": 1,
        "vendor": {
          "id": 5,
          "name": "ProPaint Masters"
        },
        "status": "received",
        "bidAmount": 14500.00,
        "bidDetails": "Includes premium exterior paint",
        "responseDate": "2024-01-25T00:00:00Z"
      },
      {
        "id": 2,
        "vendor": {
          "id": 7,
          "name": "ColorCraft Painters"
        },
        "status": "sent",
        "bidAmount": null,
        "bidDetails": null,
        "responseDate": null
      }
    ]
  }
}
```

### POST /bids/:bidId/respond
Vendor responds to a bid request (webhook endpoint).

**Request Body:**
```json
{
  "bidAmount": 13800.00,
  "bidDetails": "Premium paint, 2-week timeline, includes prep work",
  "attachments": ["quote.pdf"]
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "bidId": 2,
    "status": "received",
    "bidAmount": 13800.00
  }
}
```

### GET /bids/comparison/:projectId
Get bid comparison data.

**Response:**
```json
{
  "success": true,
  "data": {
    "projectId": 3,
    "totalBids": 3,
    "responsesReceived": 2,
    "lowestBid": {
      "vendorName": "ProPaint Masters",
      "amount": 13800.00
    },
    "highestBid": {
      "vendorName": "ColorCraft Painters",
      "amount": 16500.00
    },
    "averageBid": 15150.00,
    "recommendations": [
      {
        "vendorId": 5,
        "vendorName": "ProPaint Masters",
        "score": 9.2,
        "reason": "Best price with excellent rating"
      }
    ]
  }
}
```

---

## AI Chat Endpoints

### POST /ai/chat
Send a message to the AI assistant.

**Request Body:**
```json
{
  "message": "We need to build a patio by the pool",
  "location": "A"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "response": "I found 2 preferred landscaping vendors in Location A:\n\n**Precision Landscaping Co.**\nRating: 4.8★\nPhone: (555) 123-4567\nEmail: info@precisionland.com\n23 completed projects",
    "suggestedVendors": [1],
    "suggestedActions": [
      {
        "type": "create_project",
        "title": "Patio Construction"
      },
      {
        "type": "send_bid_request",
        "vendorIds": [1]
      }
    ]
  }
}
```

### GET /ai/chat/history
Get chat history for the current user.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "role": "user",
      "content": "Find plumbing vendors",
      "createdAt": "2024-01-30T10:00:00Z"
    },
    {
      "id": 2,
      "role": "assistant",
      "content": "I found 1 plumbing vendor...",
      "createdAt": "2024-01-30T10:00:05Z"
    }
  ]
}
```

---

## Users Endpoints (Admin Only)

### GET /users
Get all users.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "John Admin",
      "email": "john@company.com",
      "role": "Admin",
      "locations": ["A", "B", "C"],
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ]
}
```

### POST /users
Create a new user.

**Request Body:**
```json
{
  "name": "New User",
  "email": "newuser@company.com",
  "role": "Supervisor",
  "locations": ["B"]
}
```

### PUT /users/:id
Update user permissions.

**Request Body:**
```json
{
  "role": "Manager",
  "locations": ["A", "B", "C"]
}
```

### DELETE /users/:id
Delete a user.

---

## Calendar Integration

### POST /calendar/sync
Sync project schedule with Google Calendar.

**Request Body:**
```json
{
  "projectId": 1,
  "calendarId": "primary"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "eventId": "google-calendar-event-id",
    "eventLink": "https://calendar.google.com/event?eid=..."
  }
}
```

---

## Import/Export Endpoints

### POST /import/vendors
Import vendors from CSV/Excel.

**Request Body:**
```multipart/form-data
file: vendors.csv
```

**Response:**
```json
{
  "success": true,
  "data": {
    "imported": 15,
    "failed": 2,
    "errors": [
      {
        "row": 5,
        "error": "Missing required field: email"
      }
    ]
  }
}
```

### GET /export/vendors
Export vendors to CSV.

**Query Parameters:**
- `location` (optional)
- `format` (csv or excel)

**Response:**
Returns CSV or Excel file download.

---

## Error Responses

All endpoints return consistent error responses:

```json
{
  "success": false,
  "error": {
    "code": "VENDOR_NOT_FOUND",
    "message": "Vendor with ID 999 does not exist"
  }
}
```

### Common Error Codes
- `UNAUTHORIZED`: Authentication required
- `FORBIDDEN`: Insufficient permissions
- `NOT_FOUND`: Resource not found
- `VALIDATION_ERROR`: Invalid input data
- `INTERNAL_ERROR`: Server error

---

## Rate Limiting
- 100 requests per minute per user
- 1000 requests per hour per user

## Webhooks
Configure webhooks for real-time notifications:
- `project.created`
- `project.updated`
- `bid.received`
- `vendor.added`
